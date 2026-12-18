# Initial API outline

All endpoints are versioned under `/v1`. All requests use TLS in hosted environments.

## Implemented in starter
- `GET /health`
- `POST /v1/auth/register` — development in-memory example; pending verification only
- `POST /v1/auth/login` — development example; active accounts only

## Planned customer endpoints
- `POST /v1/auth/verify-phone`
- `POST /v1/auth/verify-email`
- `POST /v1/auth/refresh`
- `POST /v1/auth/logout`
- `GET /v1/me`
- `GET /v1/jurisdictions/eligibility`
- `GET /v1/sports/events`
- `GET /v1/sports/events/:id/markets`
- `POST /v1/bets/quote` — preview only until approvals
- `POST /v1/bets` — disabled until all legal and technical gates pass
- `GET /v1/bets`
- `GET /v1/wallet/statement`

## Planned admin endpoints
- `GET /v1/admin/users`
- `GET /v1/admin/audit`
- `POST /v1/admin/markets/:id/suspend`
- `POST /v1/admin/jurisdictions/:id/approval`
- `POST /v1/admin/compliance/cases`

Sensitive endpoints require authentication, role-based authorisation, step-up MFA, audit logging, rate limits, input validation and idempotency controls.
