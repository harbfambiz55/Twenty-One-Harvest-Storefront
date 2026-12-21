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

These hours are approved operating windows, not a live appointment calendar. The farm has confirmed that each pickup appointment takes less than five minutes. The validator accepts whole-minute durations from 1 through 4 and rejects 5 minutes or more. This is a validation ceiling, not a claim that appointments are exactly four minutes. Per-slot capacity, lead time, and booking-provider synchronization still need implementation and validation before customers can reserve a specific time.

## U.S. federal holiday blackouts

The pickup validator automatically blocks the eleven U.S. federal holidays, including the federally observed weekday when a fixed-date holiday falls on a weekend. The rules are calculated for each calendar year, so future years do not require manually entering the recurring dates. The covered holidays are:

- New Year's Day
- Birthday of Martin Luther King, Jr.
- Washington's Birthday (Presidents Day)
- Memorial Day
- Juneteenth National Independence Day
- Independence Day
- Labor Day
- Columbus Day
- Veterans Day
- Thanksgiving Day
- Christmas Day

Weekend observance follows the federal rule: a Saturday holiday is observed on the preceding Friday, and a Sunday holiday on the following Monday. Year-boundary observed dates are included in the year in which the observed closure falls. This is a federal-holiday baseline, not a list of every state/local holiday or one-off government closure. Additional farm-specific blackout dates can still be supplied separately.

The validator returns `blackout-date` for a federal holiday or a manually configured blackout. The slot generator returns no appointment starts on those dates.

## Decisions still required

- Confirm how local delivery orders should request/receive a delivery window; current ZIP eligibility and $5/order charge remain the stated policy, but a verified checkout delivery-rate configuration is not established.
- Choose/approve the booking provider and dedicated app/backend workspace before any live booking integration.
- Confirm the customer/farm notification channels and operational owner for mixed-order follow-up.

## Verification

Run `npm run test:fulfillment` and `npm run test:pickup-slots`. Pickup-slot tests cover all eleven federal holidays, weekend-observed dates including a year boundary, custom blackout dates, 1–4-minute visits, rejection of 5-minute and zero-minute durations, valid weekday/weekend appointments, opening/closing boundaries, zero capacity, malformed dates, missing duration, and invalid time strings.

No Shopify product status, price, inventory, delivery or pickup settings, calendar availability, theme publication, or customer notifications were changed.

## Pickup-slot validation foundation

`src/lib/pickup-slot-validation.mjs` adds a side-effect-free validator for a proposed appointment. It checks the requested local date/time against the confirmed weekday/weekend operating windows, requires an explicit slot duration and remaining capacity, and rejects federal holidays, manually supplied blackout dates, and fully booked slots.

A proposed appointment duration must be explicitly supplied and must be 1–4 whole minutes, reflecting the confirmed under-five-minute visit length. Per-slot capacity, lead time, and blackout dates are deliberately required from a future booking configuration. The validator is not a calendar, does not reserve capacity, and must not be used as a substitute for an atomic booking operation in a backend.

## Five-minute appointment start intervals

The farm has selected five-minute start-time intervals. The slot generator creates start times aligned to the farm's opening time in five-minute steps, retaining only starts where the supplied 1–4-minute visit duration fits before closing.

For a four-minute visit, the first weekday start is 11:00 a.m. and the last is 2:55 p.m.; on weekends the first start is 7:00 a.m. and the last is 5:55 p.m. The generated times are candidate starts only. A real booking service must still remove occupied/capacity-exhausted slots atomically and apply any configured lead time or additional blackout dates. The generator returns no starts for a federal holiday or a supplied custom blackout date.

The validator rejects start times that are not aligned to a five-minute interval from opening. Automated tests check weekday/weekend start counts and endpoints, alignment, federal and custom blackout handling, and invalid duration.

## CI correction

The first workflow attempt failed before running tests because `actions/setup-node` was configured to cache npm dependencies while the repository has no lockfile. The workflow was corrected to remove lockfile-dependent caching and use `npm install --no-audit --no-fund`.

The first completed corrected CI run passed dependency installation, lint, asset verification, and fulfillment planning, but exposed an existing pickup test fixture error: a weekend start at 17:56 did not align with the five-minute interval. The fixture is corrected to 17:55, and federal-holiday coverage is added. The updated workflow must pass before this work is considered fully verified.
