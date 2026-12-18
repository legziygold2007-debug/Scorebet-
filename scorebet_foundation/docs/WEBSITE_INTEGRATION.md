# SCOREBET website integration — development stage

The Next.js website has a development registration form that calls `POST /v1/auth/register` on the API. Configure `NEXT_PUBLIC_SCOREBET_API_URL` in the website environment and add the exact website origin to the API's `CORS_ORIGINS` setting.

## Local setup

1. Start PostgreSQL and create the SCOREBET database.
2. Apply `database/schema.sql` to that database.
3. Copy `.env.example` to `.env` in the foundation root (or load those values into the API process). Set `DATABASE_URL`, `JWT_SECRET` (32+ random characters), and `CORS_ORIGINS=http://localhost:3000`.
4. In `api/`, run `npm install`, then `npm run dev`.
5. In `website/`, copy `.env.example` to `.env.local`, run `npm install`, then `npm run dev`.
6. Visit `http://localhost:3000` and use Create account. Check `GET http://localhost:4000/health` for database connectivity.

## Current behavior and limits

- Registration persists a hashed-password user row in PostgreSQL with `PENDING_VERIFICATION` status.
- Duplicate email/phone values return a conflict response.
- Login checks the password hash but refuses to issue a token until the account is `ACTIVE`.
- OTP delivery, identity/age verification, activation workflow, password reset, refresh tokens, admin tools and production session controls are not implemented.
- Match cards and odds remain illustrative. Bet submission, deposits, withdrawals, and real-money wallet activity are deliberately unavailable.

This stage is for local development with test data only. Do not collect real customer data or enable wagering. A real-money service requires jurisdiction-specific legal approval, licensed provider contracts, payment-provider written approval, security review and operational controls.
