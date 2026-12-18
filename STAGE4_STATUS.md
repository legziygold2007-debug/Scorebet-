# SCOREBET Stage 4 — Website-first backend integration

## Included in this package
- Existing SCOREBET website and Expo Android starter retained.
- Website registration and sign-in views wired to the existing API.
- PostgreSQL-backed registration/login routes retained; accounts stay pending verification.
- Authenticated `/v1/auth/me` profile endpoint added.
- Dedicated rate limiter applied to authentication routes.
- Versioned database migration adds operational indexes, `users.updated_at` maintenance, and append-only audit-log triggers.
- Updated environment examples and setup documentation.

## Verification status
- Source files and ZIP structure were inspected.
- Dependency installation was attempted but timed out in this environment.
- No successful Next.js or TypeScript production build can be claimed.
- No live PostgreSQL service or credentials were available, so database migrations and API endpoints were not integration-tested.
- No deployment, domain, email/SMS OTP, payment, or licensed sports-data provider has been connected.

## Not enabled
Real-money deposits, withdrawals, wagers, settlement, odds, cashout, and operator controls remain disabled. Do not use real customer data. The platform must remain demo-only until licensing, legal, provider, security, KYC/age verification, responsible-gambling, and payment approvals are complete.

## Immediate operator checklist
1. Provision managed PostgreSQL and a private API host.
2. Set secure environment variables and apply the schema plus migration.
3. Run `npm install`, `npm run typecheck`, and `npm run build` in the API and website directories.
4. Test `/health`, registration, duplicate-account handling, pending-account login rejection, and `/v1/auth/me` with a verified test account.
5. Implement verified email/phone OTP and secure httpOnly browser sessions.
6. Add owner/admin role model and protected admin UI before exposing controls.
7. Complete legal and compliance review before considering live-money features.
