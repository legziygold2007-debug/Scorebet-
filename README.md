# SCOREBET Stage 2 — Website + Android app source

This package provides coordinated Next.js website and Expo React Native Android app starter projects for SCOREBET.

## Included
- Responsive website with home dashboard, football match cards, demo odds and bet slip.
- Website account-registration and sign-in screens wired to the API; new accounts remain pending until contact verification is implemented.
- API endpoint for authenticated profile lookup (`GET /v1/auth/me`).
- Authentication-specific rate limiting and a versioned database integrity migration.
- Android app starter with matching dark-green/lime identity, match list and selectable odds.
- Shared brand tokens and project setup notes.
- Demo-only content; no real odds, payments, accounts or bet placement.

## Requirements
- Node.js 20+
- npm
- For Android testing: Expo Go on an Android phone, or Android Studio/emulator for a full native build.
- A computer or cloud development environment is needed to install dependencies and build the projects. The source can be stored and reviewed from a phone, but a phone alone is not a practical full build environment.

## Website
```bash
cd website
npm install
npm run dev
```
Open http://localhost:3000.

## Android
```bash
cd android
npm install
npx expo start
```
Scan the QR code with Expo Go on Android. If running from a remote/cloud environment, configure the Expo development tunnel/network as appropriate.

## Next integration steps
1. Connect the Android client to the SCOREBET API.
2. Set `NEXT_PUBLIC_SCOREBET_API_URL` to the deployed API origin for the website.
3. Complete secure browser sessions (httpOnly cookies), OTP delivery, account recovery and session revocation.
4. Add owner/admin RBAC and audit-backed management screens before exposing any administration functions.
5. Replace demo match data with a server-side sports data adapter after provider rights and contract are confirmed.
6. Add server-authoritative odds quotes and bet validation only after all regulatory gates.
7. Integrate payment sandbox only after written approval from the payment provider for the gaming use case.
8. Complete security, privacy, accessibility, device and regulatory testing.

## Important
This is source code for a development prototype, not a production gambling platform. Do not use real customer data or real money. The prototype does not place or settle wagers. Any real-money operation must remain disabled until the relevant legal, licensing, technical and payment approvals are obtained for each jurisdiction served.

## Admin demonstration
Run the website and open `/admin` for the SCOREBET administrative demonstration workspace. It contains sample overview metrics, fixture controls, readiness notes and safety checklist. It is frontend-only and not a secured production admin console; see `website/ADMIN_DEMO.md`.
