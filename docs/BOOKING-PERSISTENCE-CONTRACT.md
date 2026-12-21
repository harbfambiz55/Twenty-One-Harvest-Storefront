# Pickup booking persistence contract

Last updated: 2026-12-21

## Status and scope

The SQL migration in `supabase/migrations/202612210001_pickup_booking_persistence.sql` defines a PostgreSQL persistence contract for a future, dedicated Twenty One Harvest Co. storefront backend. It has **not** been applied to any database. In particular, it must not be applied to the existing Gardence Supabase project.

## Guarantees designed into the database

- `idempotency_key` is unique, and the order/task pair is also unique.
- Booking creation is egg-only. Chicken orders remain deferred until post-harvest weigh-in.
- A slot must have an explicit capacity row and be enabled; missing configuration fails closed.
- The capacity row is locked with `FOR UPDATE` before counting pending/confirmed bookings and inserting. Concurrent claims for the same configured slot serialize.
- Repeating the same idempotency key and same slot returns the existing booking. The function rechecks after acquiring the slot lock, so a concurrent retry that began before the first insert committed still returns the winner even if it filled the last place. Reusing the key for a different slot is rejected.
- Status transitions reject null expected-version or target-status inputs, lock the booking row, and compare the expected version before updating. Terminal states cannot transition.
- No customer name, email, phone or address is stored in this booking table.

## Required integration boundary

The caller must authenticate the customer or verify a short-lived, order-scoped signed token; derive order/task identity from trusted Shopify data; validate federal/custom blackout dates and local pickup hours; and invoke the booking function in a transaction. Do not accept browser-supplied order IDs as proof of ownership.

The migration intentionally does not define capacity values, service-role grants, RLS policies, customer identity mapping, webhook verification, calendar synchronization, or notifications. It explicitly revokes `PUBLIC` access from the schema, tables, and both RPC functions because PostgreSQL grants `EXECUTE` on newly created functions to `PUBLIC` by default. A future dedicated backend must grant only the minimum required privileges to its trusted server-side role; do not grant these functions to anonymous or browser-facing roles. Review grants and RLS before any production use.

Capacity rows must be provisioned by an authorized operator. No default capacity is assumed. Cancellation releases capacity because only pending/confirmed rows count. A production policy should decide whether pending bookings expire and how that expiry is processed.

## Tests

- `npm run test:booking-persistence-contract` checks critical SQL clauses statically.
- `npm run test:booking-persistence-postgres` applies the migration to an isolated PostgreSQL test database and exercises concurrent duplicate retries, simultaneous distinct-order claims against a one-capacity slot (exactly one must win), capacity enforcement, status/version transitions, cancellation/rebooking, null-input rejection, and closed-by-default ACLs.
- GitHub Actions provisions an ephemeral PostgreSQL 16 service for this integration test. It is discarded after the workflow and is not a hosted farm database.

For a local run, provide a disposable PostgreSQL database through `DATABASE_URL`, then run `npm run test:booking-persistence-postgres`. The test creates the `farmstand` schema and tables and should never be pointed at a production database or either Gardence project.

These integration tests validate PostgreSQL behavior in CI, but do not validate Supabase-specific roles, RLS policies, Shopify webhook authentication, customer/order authorization, calendar synchronization, or live notifications. Those remain mandatory before production.
