import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { pool } from "./db.js";
import { authRouter } from "./routes/auth.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGINS || "").split(",").map(v => v.trim()).filter(Boolean);
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(null, false);
}}));
app.use(express.json({ limit: "32kb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: true, legacyHeaders: false }));
app.get("/health", async (_req, res) => {
  try { await pool.query("SELECT 1"); res.json({ status:"ok", service:"scorebet-api", database:"connected", mode:"development" }); }
  catch { res.status(503).json({ status:"degraded", service:"scorebet-api", database:"unavailable" }); }
});
const authLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: "TOO_MANY_AUTH_ATTEMPTS" } });
app.use("/v1/auth", authLimiter, authRouter);
app.use((_req, res) => res.status(404).json({ error: "NOT_FOUND" }));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled API error", err);
  res.status(500).json({ error: "INTERNAL_ERROR" });
});
const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`SCOREBET API listening on ${port}`));
