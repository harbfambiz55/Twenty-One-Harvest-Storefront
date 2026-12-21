# Pickup booking lifecycle foundation

Last updated: 2026-12-21

## Scope

`src/lib/booking-lifecycle.mjs` defines provider-neutral booking domain rules for the future secure pickup backend. It does not connect to Shopify, a calendar provider, a database, or customer notifications.

## Booking identity and retry safety

Each pickup booking is tied to one Shopify order and one fulfillment task. `createBookingIdempotencyKey` creates a deterministic key from those two identifiers. The same order/task retry therefore produces the same logical key.

**Required persistence rule:** the future database must enforce a unique constraint on `idempotency_key`. The application must insert-or-return the existing booking within a transaction. The helper alone does not prevent duplicate rows or concurrent double booking.

Mixed orders must have separate fulfillment task identifiers: the egg pickup may create an immediate booking; chicken remains deferred until post-harvest weigh-in. Chicken cannot create an immediate pickup booking through this module.

## Lifecycle

Allowed transitions:

| Current | Allowed next state |
|---|---|
| pending | confirmed, cancelled |
| confirmed | completed, cancelled |
| completed | none |
| cancelled | none |

Every successful transition increments the version. The caller supplies the expected version; stale versions return a version-conflict result. The eventual database adapter must perform the version comparison and update atomically (compare-and-swap in a transaction). Cancellation requires a reason. Completed and cancelled bookings are terminal.

## Booking record

The record carries the order ID, fulfillment task ID, product, local pickup date and start time, idempotency key, status, version, and creation/update timestamps. The local time zone and slot-duration/hours validation remain the responsibility of the pickup-slot validator.

## Security and integration requirements still open

- Verify Shopify order webhooks and derive trusted order/task identifiers server-side; never trust browser-submitted order ownership.
- Authenticate the customer or use a short-lived, signed post-checkout booking token scoped to the correct order and egg task.
- In one database transaction, enforce idempotency, validate the date/time/holiday rules, lock or atomically claim slot capacity, and write the booking.
- Add unique idempotency and capacity constraints so simultaneous requests cannot overbook.
- Store only necessary customer/order data; do not put customer PII in idempotency keys.
- Add provider synchronization with retry/outbox handling only after a booking is committed.
- Add audit history for confirmations, cancellations, and operator changes.
- Chicken scheduling remains a separate post-harvest workflow and must not be surfaced as immediately bookable at checkout.

No provider, database schema, API credentials, live availability, calendar events, Shopify settings, or customer notifications were changed.

## Tests

Run `npm run test:booking-lifecycle`. Tests cover deterministic order/task keys, invalid inputs, egg-only eligibility, record validation, immutable state transitions, terminal states, cancellation reasons, and optimistic version conflicts. These tests validate domain behavior, not concurrent persistence or live booking.
