import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { pool } from "../db.js";
import type { PoolClient } from "pg";

export const authRouter = Router();
const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform(v => v.toLowerCase()),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/),
  password: z.string().min(12).max(128)
});
function tokenFor(user: { id: string; status: string }) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must be configured with at least 32 characters");
  return jwt.sign({ sub: user.id, status: user.status }, secret, {
    expiresIn: "10m", issuer: process.env.JWT_ISSUER || "scorebet-api",
    audience: process.env.JWT_AUDIENCE || "scorebet-client"
  });
}

authRouter.post("/register", async (req, res, next) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT", details: parsed.error.flatten() });
  const { fullName, email, phone, password } = parsed.data;
  let client: PoolClient | undefined;
  try {
    client = await pool.connect();
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await client.query(
      `INSERT INTO users (full_name,email,phone,password_hash,status)
       VALUES ($1,$2,$3,$4,'PENDING_VERIFICATION')
       RETURNING id,full_name,email,phone,status,created_at`,
      [fullName, email, phone.replace(/[ ()-]/g, ""), passwordHash]
    );
    const u = result.rows[0];
    return res.status(201).json({ user: { id:u.id, fullName:u.full_name, email:u.email, phone:u.phone, status:u.status }, nextStep:"CONTACT_VERIFICATION_REQUIRED", note:"Contact verification is not yet configured; no sign-in session is issued." });
  } catch (e: any) {
    if (e?.code === "23505") return res.status(409).json({ error: "ACCOUNT_EXISTS" });
    return next(e);
  } finally { client?.release(); }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const schema = z.object({ email: z.string().email().transform(v => v.toLowerCase()), password: z.string().min(1).max(128) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "INVALID_INPUT" });
    const result = await pool.query("SELECT id,password_hash,status FROM users WHERE email=$1", [parsed.data.email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) return res.status(401).json({ error: "INVALID_CREDENTIALS" });
    if (user.status !== "ACTIVE") return res.status(403).json({ error: "ACCOUNT_NOT_VERIFIED", nextStep: "CONTACT_VERIFICATION_REQUIRED" });
    return res.json({ accessToken: tokenFor({ id:user.id, status:user.status }), tokenType: "Bearer", expiresIn: 600 });
  } catch (e) { return next(e); }
});


// Return the authenticated account's safe public profile.
authRouter.get("/me", async (req, res) => {
  const header = req.header("authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error: "AUTHENTICATION_REQUIRED" });
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return res.status(503).json({ error: "AUTH_NOT_CONFIGURED" });
  try {
    const decoded = jwt.verify(match[1], secret, {
      issuer: process.env.JWT_ISSUER || "scorebet-api",
      audience: process.env.JWT_AUDIENCE || "scorebet-client"
    }) as jwt.JwtPayload;
    if (typeof decoded.sub !== "string") return res.status(401).json({ error: "INVALID_SESSION" });
    const result = await pool.query(
      "SELECT id,full_name,email,phone,status,created_at FROM users WHERE id=$1",
      [decoded.sub]
    );
    const user = result.rows[0];
    if (!user || user.status !== "ACTIVE") return res.status(403).json({ error: "ACCOUNT_NOT_ACTIVE" });
    return res.json({ user: { id:user.id, fullName:user.full_name, email:user.email, phone:user.phone, status:user.status, createdAt:user.created_at } });
  } catch {
    return res.status(401).json({ error: "INVALID_SESSION" });
  }
});
