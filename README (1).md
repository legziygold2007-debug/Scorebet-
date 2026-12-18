# SCOREBET — Foundation Starter

This is the first engineering foundation for the SCOREBET sportsbook project.

## What this package contains
- Product and system architecture
- Initial PostgreSQL schema
- Node.js/TypeScript API starter
- Secure password hashing and basic registration/login endpoints
- Jurisdiction-aware access design
- Audit log and double-entry wallet-ledger foundations
- Implementation and launch checklist

## Important limitations
This is a development starter, not a production sportsbook. It does not connect to real sports data, accept deposits, process withdrawals, place real bets, settle real wagers, or establish regulatory approval. Do not use real customer information or real money with this starter.

Before any real-money launch, obtain written advice on the current legal framework and all required authorisations in every jurisdiction served. Complete independent security review, penetration testing, operational resilience testing, provider due diligence, and regulatory technical approval where required.

## Suggested stack
- Android: React Native + Expo
- Website: Next.js
- API: Node.js + TypeScript + Express
- Database: PostgreSQL
- Cache/queues: Redis (later stage)
- Hosting: managed cloud infrastructure with private networking, secrets manager, backups and monitoring
- Authentication: secure password hashing, verified email/phone, MFA/OTP, refresh-token rotation and session revocation
- Financial records: append-only double-entry ledger; never edit balances directly

## Run the API locally
Requires Node.js 20+ and PostgreSQL 15+.

1. Copy `.env.example` to `.env`, set `DATABASE_URL`, a strong `JWT_SECRET`, and the exact `CORS_ORIGINS` allow-list.
2. Create a PostgreSQL database and run `database/schema.sql`.
3. From `api/`, run `npm install` (includes the `pg` PostgreSQL driver).
4. Run `npm run dev`.
5. Check `GET /health`.

The API now uses PostgreSQL for account registration and login lookup. Registration creates a `PENDING_VERIFICATION` account; no usable session is issued until a separately implemented and approved contact-verification workflow activates the account. This remains a development build, not a production sportsbook.

## Repository layout
- `api/` — API starter
- `database/` — initial relational schema
- `docs/` — architecture, compliance gates and delivery plan
- `contracts/` — API outline

## Immediate next engineering tasks
1. Replace the in-memory repository with PostgreSQL/Prisma or parameterised SQL.
2. Add phone/email verification with a contracted OTP provider.
3. Add refresh-token rotation, device/session management and MFA.
4. Add a jurisdiction rules service populated only from legal/compliance-approved rules.
5. Add a provider adapter for licensed sports data; keep provider credentials server-side.
6. Build admin RBAC, immutable audit trails and dual-control approvals.
7. Build a regulated wallet/payment integration only after legal, banking and payment-provider approvals.


## Stage 4 implementation notes
- API registration and login remain database-backed; new users are deliberately `PENDING_VERIFICATION` and cannot sign in until an approved verification process activates them.
- `GET /v1/auth/me` validates a short-lived bearer token and returns only the safe account profile.
- Auth routes have a dedicated rate limit in addition to the global API limit.
- Apply `database/migrations/001_integrity_and_indexes.sql` after `database/schema.sql`. This adds useful indexes, an `updated_at` trigger, and append-only audit-log protections.
- Website registration/sign-in UI calls the API. A production browser session is not yet implemented; do not treat the sign-in form as production account access.

## Local database setup
1. Create a PostgreSQL database and a least-privilege application role.
2. Apply `database/schema.sql`, then `database/migrations/001_integrity_and_indexes.sql` using a schema-owner account.
3. Copy `.env.example` to `.env`, set a private database URL and a random JWT secret of at least 32 characters. Never commit `.env`.
4. Set the website `NEXT_PUBLIC_SCOREBET_API_URL` to the API origin and set `CORS_ORIGINS` to the exact website origin.
5. Run API and website in separate terminals with `npm install` and their documented dev scripts.

Build/deployment has not been certified in this workspace: dependency installation timed out and no live PostgreSQL instance, secrets, domain, cloud host or provider credentials were supplied.
