# Farmstand fulfillment architecture

Last updated: 2026-12-21  
Repository: `harbfambiz55/Twenty-One-Harvest-Storefront`

## Implemented planning logic

`src/lib/fulfillment-plan.mjs` is a small, side-effect-free domain module. It accepts recognized product lines and returns separate fulfillment tasks:

- **Eggs:** farm pickup or local delivery; ready to schedule after checkout.
- **Whole chicken:** farm pickup only; scheduling is deferred until after harvest and actual weight confirmation.
- **Mixed order:** produces two independent tasks. Egg pickup can be scheduled after checkout, while chicken pickup remains pending until harvest and weighing. Quantities for repeated product lines are aggregated.

The module only describes a plan. It does not create Shopify orders, collect customer information, reserve time slots, send messages, or change product or fulfillment settings.

## Intended customer journey

1. Customer checks out when a supported checkout flow is available.
2. Egg-only order: show the approved post-checkout pickup scheduling call to action; delivery orders must follow the farm's confirmed local-delivery process.
3. Chicken-only order: explain that the farm will contact the customer after harvest and weighing; do not show an immediate pickup calendar.
4. Mixed order: keep the egg scheduling action separate from the later chicken pickup arrangement.
5. Farm staff confirm the actual chicken weight and final balance before pickup.

## Integration boundary

The current storefront still uses email enquiries; it does not yet have checkout or order-line data. The planning module is ready for a future checkout integration but is not wired to a live Shopify order event.

A Shopify Thank You page scheduling extension and a secure backend remain a separate implementation. Do not assume a customer can book from this module alone. The exact extension, order webhook verification, customer/order association, booking creation, idempotency, and notification delivery must be implemented and tested before launch.

## Confirmed farm pickup hours

The farm has confirmed the following pickup windows:

| Day | Pickup hours |
|---|---|
| Monday–Friday | 11:00 a.m.–3:00 p.m. |
| Saturday–Sunday | 7:00 a.m.–6:00 p.m. |

These hours are stored in `FARM_PICKUP_HOURS` in `src/lib/fulfillment-plan.mjs`, using the farm's local Pacific time zone (`America/Los_Angeles`). The automated test asserts all seven day windows.

The hours are approved operating windows, not a live appointment calendar. Slot duration, capacity, blackout dates, lead time, and booking-provider synchronization still need implementation and validation before customers can reserve a specific time.

## Decisions still required

- Confirm how local delivery orders should request/receive a delivery window; current ZIP eligibility and $5/order charge remain the stated policy, but a verified checkout delivery-rate configuration is not established.
- Choose/approve the booking provider and dedicated app/backend workspace before any live booking integration.
- Confirm the customer/farm notification channels and operational owner for mixed-order follow-up.

## Verification

Run `npm run test:fulfillment`. The test covers egg-only, chicken-only, mixed orders, repeated-line aggregation, correct booking stages, allowed fulfillment methods, invalid inputs, and all seven confirmed pickup-hour windows.

No Shopify product status, price, inventory, delivery or pickup settings, calendar availability, theme publication, or customer notifications were changed.

## Pickup-slot validation foundation

`src/lib/pickup-slot-validation.mjs` adds a side-effect-free validator for a proposed appointment. It checks the requested local date/time against the confirmed weekday/weekend operating windows, requires an explicit slot duration and remaining capacity, and rejects blackout dates and fully booked slots.

No slot duration, per-slot capacity, lead time, or blackout dates are hard-coded. Those values are deliberately required from a future booking configuration. The validator is not a calendar, does not reserve capacity, and must not be used as a substitute for an atomic booking operation in a backend.

The test fixture exercises valid weekday/weekend appointments, opening/closing boundaries, blackout dates, zero capacity, malformed dates, missing duration, and invalid time strings.

## Automated CI checks

`.github/workflows/storefront-checks.yml` runs dependency installation, ESLint, asset verification, fulfillment-plan tests, and pickup-slot validation on pushes and pull requests targeting `main`.

The workflow is enabled in GitHub, but the GitHub Actions API returned no workflow run for the workflow-creation commit and no runs for the main branch at the time of this check. Therefore the code has been source-inspected, but the automated suite is not yet reported as passing. The Vercel commit status also currently reports a deployment rate-limit failure, which is separate from the GitHub Actions workflow.
