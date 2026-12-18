# AQUEST PAY — Stage 1 Foundation

Standalone local UI prototype for the AQUEST PAY white-label, multi-merchant payment platform.

## Status
- Stage: 1 — Foundation & UI
- Design: Hybrid (premium dark navigation, light workspace, clean checkout)
- Merchant registration target: automatic sandbox onboarding
- Payment processing: not connected
- Authentication: UI mock only
- Database/API: not connected
- Deployment: intentionally not performed

## Run locally
No build tools or package installation are required. Open `index.html` in a browser, or serve this directory with any static file server.

## Prototype pages
- `#dashboard` — merchant overview
- `#transactions` — simulated transaction list
- `#customers` — customer placeholder
- `#checkout` — non-functional checkout preview
- `#integration` — draft API developer view
- `#branding` — local white-label preview
- `#settings` — workspace configuration status
- `#login` — authentication UI mock

## Important safety notes
All amounts, charts, transaction records, API credentials, and payment interactions are demo data. The QR placeholder is not payable. No funds are accepted or moved. Do not use this prototype for real payment collection.

## Planned next stages
1. Authentication and merchant onboarding backend.
2. PostgreSQL schema and tenant isolation.
3. Invoice/payment core, immutable double-entry ledger, idempotency, signed webhook verification, audit log.
4. Integration with appropriately licensed payment service providers, initially in provider sandbox.
5. White-label domain verification and merchant branding persistence.
6. Security, compliance, operational readiness, and production review.

## Repository
`aquest-pay`
