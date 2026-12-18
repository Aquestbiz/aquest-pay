# AQUEST PAY

White-label, multi-merchant payment platform foundation by AQUEST TECH.

## Current stage
- Stage 1: Hybrid UI foundation.
- Stage 2: Supabase Auth client integration, merchant onboarding, merchant-scoped dashboard and transaction reads.
- Database: Supabase PostgreSQL in Singapore.
- Payment processing: not connected.
- Deployment: intentionally not performed.

## Supabase client configuration
The browser client configuration is in `assets/js/config.js` and contains only:
- Supabase project URL.
- Supabase publishable key.

Publishable keys are intended for browser use. Never add a Supabase `service_role` or secret key to this repository or any frontend bundle.

## Authentication setup
In Supabase Dashboard, open **Authentication → URL Configuration** and configure:
- Site URL to the app's actual canonical URL.
- Redirect URLs for each environment you will use, such as the local development URL and the exact GitHub Pages URL.

Email confirmation settings are controlled by Supabase Auth. When confirmation is enabled, a new user must confirm their email and then sign in. The first successful sign-in will prompt the user to create a merchant workspace.

## Database tables
- `profiles`
- `merchants`
- `merchant_memberships`
- `payment_transactions`
- `merchant_api_keys`

Row Level Security is enabled on all five public tables. Merchant access is scoped through membership policies. Merchant creation currently uses a restricted authenticated RPC that creates the merchant and its initial owner membership atomically. Supabase's security linter flags the public `SECURITY DEFINER` RPC for review; this is an intentional, narrowly scoped onboarding function with an `auth.uid()` check, fixed empty search path, and execution revoked from PUBLIC/anon. Reassess it before production and preferably move privileged onboarding behind a trusted server/Edge Function.

## Run locally
Open `index.html` through a local static server. A modern browser and network access to the Supabase SDK CDN are required.

## Current functionality
- Email/password registration and login through Supabase Auth.
- Session persistence and logout.
- Automatic merchant workspace creation after registration (or after first login when email confirmation is enabled).
- Merchant membership lookup and tenant-scoped transaction reads.
- Dashboard statistics derived from database transaction rows.

## Not yet available
- Payment provider integration or real QRIS/VA/e-wallet processing.
- Invoice creation API, signed webhooks, idempotent payment processing, immutable double-entry ledger.
- Merchant API key issuance/rotation and server-side secret storage.
- Customer module, production white-label persistence, domain verification.
- Admin operations, audit log, fraud/risk controls, compliance review and production deployment.

**Do not use this project to collect real payments yet.** All payment flows remain disabled until a licensed payment service provider and secure server-side processing are integrated.
