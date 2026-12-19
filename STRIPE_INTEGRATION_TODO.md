# Stripe sandbox integration

Scenario B: isolated test checkout, no existing session creation found in inspected files. No existing checkout parameters removed. Native REST fetch is used instead of adding an SDK dependency.

## Values to replace
- [Session endpoint](app/api/create-checkout-session/route.ts)
- [Client](app/stripe-test/page.tsx)

| Field | Current value | Set to |
|---|---|---|
| mode | payment | One-time payment |
| return_url | STRIPE_TEST_DOMAIN/stripe-test/return | Isolated preview origin |
| line_items price | STRIPE_TEST_PRICE_ID | Sandbox Price ID for a generic test product |

## Configured parameters
In the session endpoint: ui_mode=form, billing_address_collection=auto, phone_number_collection.enabled=false, automatic_tax.enabled=false, submit_type=auto, integration_identifier=custom_embedded_web_0001. payment_method_collection omitted because mode is payment. API version 2026-03-25.dahlia.

## Setup
Use a separate preview deployment and database. Configure STRIPE_SECRET_KEY (sk_test_), NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY (pk_test_), STRIPE_TEST_PRICE_ID and STRIPE_TEST_DOMAIN. Never commit secrets. No new dependencies. Run pnpm install and pnpm build. Visit /stripe-test, use Stripe test card 4242 4242 4242 4242 with future expiration and any valid-format CVC. Verify session in sandbox dashboard. Test declined cards and network errors. Client loads Stripe.js directly through Next Script after hydration rather than a literal head tag.

## Remaining before production
Build and browser tests have not run. Verify API and SDK compatibility. Add authenticated order association, server-side pricing and signed webhook verification with idempotent paid-state updates before any fulfillment. Keep manual checkout unchanged. Confirm resale authorization and guardian-managed live account approval before enabling real payments. Do not use live keys with this test endpoint.

Resources: https://support.stripe.com and https://docs.stripe.com/mcp
