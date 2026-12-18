# SCOREBET Architecture

## Product surfaces
- Android app: React Native/Expo customer app
- Website: Next.js responsive customer web app
- Admin portal: separate Next.js app with strict staff role-based access control
- API: Node.js/TypeScript service; all sensitive operations server-side

## Core services
1. Identity: registration, verified contacts, age/identity checks, sessions, MFA and account recovery.
2. Jurisdiction: location and eligibility rules; deny access by default until legal/compliance approval is recorded.
3. Sports catalogue: provider-normalised fixtures, competitions, markets and results.
4. Odds/trading: licensed feed ingestion, price versioning, trader controls, suspension and exposure limits.
5. Bet engine: validate user eligibility, market status, quote freshness, stake limits and wallet funds; record accepted quote and immutable bet history.
6. Wallet ledger: double-entry accounting, idempotency, reconciliation, reversals and approvals.
7. Payments: provider adapters; never store card PAN/CVV; use licensed payment partners and tokenisation.
8. Compliance: KYC/AML case management, sanctions/PEP screening as legally required, source-of-funds checks, suspicious activity workflow and record retention.
9. Responsible play: age gate, deposit/stake/loss limits, time reminders, cooling-off, self-exclusion and support.
10. Admin: role-based access, maker-checker approvals, immutable audit logs, reporting and incident tools.

## Security principles
- Fail closed on unknown jurisdiction, user eligibility, market state or payment status.
- No client-side trust for odds, balances, bet acceptance or settlement.
- Store money as integer minor units (kobo) and record currency on every ledger entry.
- Use idempotency keys for all money-moving requests.
- Separate customer, trading, finance, compliance and super-admin permissions.
- Require multi-factor authentication for staff and privileged actions.
- Keep secrets in a secrets manager; never bundle provider keys in mobile/web apps.
- Encrypt in transit and at rest; use managed key management.
- Centralise logs/metrics, alert on unusual activity, and maintain tested backups.
