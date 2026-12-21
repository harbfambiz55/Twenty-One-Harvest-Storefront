# Shopify webhook signature verification boundary

Last updated: 2026-12-21

## Implemented helper

`src/lib/shopify-webhook-hmac.mjs` exports `verifyShopifyWebhookHmac`. It validates the base64 signature shape and 32-byte digest length, computes HMAC-SHA256 over the exact raw request bytes using the configured shared secret, and compares the digests with Node's constant-time `timingSafeEqual`.

The helper returns only a boolean. It does not parse the body, read environment variables, log secrets, or accept a parsed/re-serialized JSON object.

## Required route integration

A future server-only Shopify webhook route must:

1. Read and retain the exact raw request body bytes before JSON parsing.
2. Read Shopify's webhook HMAC header and obtain the shared secret from server-side secret storage.
3. Reject the request before parsing or acting if this helper returns false.
4. After signature verification, validate the expected webhook topic and shop identity against configured allowlists.
5. Validate the payload shape and derive order/task identifiers only from the verified payload.
6. Apply idempotency in persistent storage so webhook retries cannot create duplicate fulfillment tasks or bookings.
7. Return an appropriate response and avoid logging customer personal data or secret material.

Do not trust browser-submitted order IDs, customer IDs, pickup details, or claims that checkout completed. HMAC verification does not by itself prove that an order is eligible for booking, prevent replay, validate the shop/topic, or authorize a customer-facing booking request.

## Tests

Run `npm run test:shopify-webhook-hmac`. Tests cover valid signatures, exact raw-body sensitivity, wrong secrets, malformed signatures, incorrect digest length, non-byte body rejection, and missing secrets. The test uses a local test-only secret and does not access Shopify or production credentials.

## Production status and blockers

This is a tested cryptographic primitive only. It is not a deployed webhook endpoint and does not connect Shopify to the booking database. Production integration still requires a dedicated farm backend/database, secure secret provisioning, a server-only route, topic/shop allowlists, payload validation, order/customer authorization, replay/idempotency handling, and end-to-end tests against Shopify's actual webhook delivery. Do not store the secret in client-side code or commit it to the repository.
