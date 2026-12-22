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


## Expanded customer order lifecycle — requirements

The requested storefront workflow extends beyond the current booking persistence contract. The following is the intended sequence; it is not yet implemented or connected to live Shopify events.

### Eggs

1. Customer purchases eggs in Shopify and selects farm pickup as the delivery method.
2. After paid checkout, an order-scoped, short-lived link opens the farm pickup scheduler. The scheduler must derive the order identity from a verified token or trusted Shopify order context, never from an untrusted browser-supplied order ID.
3. After a successful booking, send a customer confirmation containing pickup date/time, farm pickup instructions and the Shopify receipt/order reference. A booking must be persisted before sending the confirmation; retries must be idempotent.
4. Customers selecting local delivery do not enter the pickup scheduler.

### Chicken pre-orders

1. Customer purchases the $10 deposit in Shopify.
2. The order confirmation/receipt includes a secure link to an order-specific options form.
3. On submission, validate the signed order token, persist the response against the Shopify order, notify the farm inbox, and append/update the corresponding customer row in a farm-controlled spreadsheet. Never trust a client-supplied order number as authorization.
4. Send a configurable harvest-approaching reminder to customers with a paid deposit.
5. After the farm records actual weight, final price, deposit and remaining balance, send a final statement with a Shopify-hosted balance payment link and a separate pickup scheduling link.
6. Pickup is offered only after harvest and final weight confirmation. Payment and pickup states must be tracked independently; a paid balance should not be inferred from a scheduled pickup.

### Required integrations and safety controls

- Shopify paid-order and fulfillment event webhooks, HMAC verification over the exact raw request body, shop/topic allowlists, replay/idempotency protection and trusted order lookup.
- Dedicated farm backend/database, not Gardence's Supabase project. Store order references, customer form answers, harvest reminder state, weight/price snapshots, balance payment state and pickup state with access controls and retention rules.
- Secure, expiring, order-scoped form/scheduler tokens; validation and rate limiting; no personal customer data in public URLs or logs.
- Email provider and templates for order confirmation, form submission receipt to the farm, harvest reminder and final balance statement. Track send attempts and delivery failures; do not send duplicate customer messages on webhook retries.
- A farm-controlled spreadsheet integration with a stable order ID as the deduplication key. The spreadsheet is an operational view, not the system of record.
- Shopify-supported balance payment flow. Do not invent a direct payment URL or expose a general-purpose payment endpoint; generate the balance invoice/checkout using supported Shopify payment functionality and verify payment through Shopify events.
- Scheduling policy must include configured slot capacity, holidays/blackouts, pickup hours and cancellation rules. The existing SQL migration only supplies a closed-by-default booking persistence foundation and does not implement these integrations.

### Current implementation boundary

The storefront CTA update now points egg and chicken cards to their existing Shopify product handles. The two products remain drafts in Shopify, so their public purchase pages are not yet available to customers. The hero and Our Farm layout changes are presentation updates only. The database migration remains unapplied; no live scheduler, options form, spreadsheet sync, email automation, harvest reminder, balance invoice or payment webhook is active. These pieces must be implemented and tested in a dedicated farm backend before the customer lifecycle can be called operational.


## Storefront palette refinement — 2026-12-21

- Set the hero image's exposed left and right banner areas to the site's sage variable (`--sage`) rather than a gray-beige fallback. The image remains centered and reduced in scale so the arrangement is more visible.
- Added a soft sage-to-cream treatment behind the farmstand section, restrained green card borders and shadows, and a subtle sage divider beneath product photography.
- Gave the pickup/contact section a muted sage background and finished the footer in deep harvest green with cream/sage text and a terracotta top accent.
- Preserved the existing family photo, hero asset, product images, copy, and direct Shopify product links. No products or theme settings were published or activated.
- Updated automated asset verification to assert the sage hero background. The GitHub workflow is the validation gate; visual balance still requires a browser review at desktop and mobile sizes.


## Approved mockup palette pass — 2026-12-21

- Re-established the approved warm cream, sage, harvest-green and muted terracotta palette with more visible contrast rather than near-neutral background washes.
- Updated the primary sage to `#DCE2D2`, deep harvest green to `#26382D`, and muted terracotta to `#B86B4E`; warm cream is `#F7F2E7`.
- Made section accents, product-card borders and photo dividers more apparent; used terracotta for the contact action and the footer's top accent; retained a deep-green footer.
- Kept the editorial serif/sans typography, authentic farm photography and restrained decoration. No additional floral ornamentation was introduced.
- Updated automated checks to enforce the palette and the new family-photo frame token. Build validation and desktop/mobile visual review remain necessary before launch.


## Stronger color correction — 2026-12-21

The prior palette pass remained too pale compared with the approved mockup. The stronger treatment now uses:

- Deep olive hero surround: `#4B593E`, with warm cream hero typography.
- Warm cream foundation: `#F4EBDD`.
- More saturated sage: `#AAB694`, with a deeper sage divider `#7E8F69`.
- Muted terracotta: `#B85F43`, with a dusty rose contact section `#D7A99B`.
- Deep harvest green: `#303D2B`, used for footer and structural contrast.
- The farmstand is now a clear sage field (`#DDE2D1`) rather than a near-cream wash; product cards remain warm cream with stronger borders and terracotta image dividers.

This restores the approved hierarchy: deep green hero, cream typography, terracotta/rose accents, and alternating cream and sage sections. Automated checks were updated to enforce the stronger color values. Final visual review is still required.


## Sage foundation revision — 2026-12-21

- Switched the global warm-cream and sage roles as requested: sage `#AAB694` is now the primary page foundation and warm cream `#F4EBDD` is used for cards, photo framing and contrasting surfaces.
- The farmstand section now uses the sage foundation; the product cards and image backplates use warm cream. The family photograph is framed with sage so it sits within the new foundation.
- Deep olive hero, harvest-green footer, terracotta accents and dusty-rose contact section are retained.
- Updated automated checks to expect the sage foundation. Desktop/mobile visual review remains outstanding.


## Terracotta story and contact sections — 2026-12-21

- Changed both the Our Farm story section and the Contact section background to the approved terracotta `#B85F43`.
- Set the Contact heading and supporting paragraph to warm cream `#F4EBDD` for contrast. The Our Farm story retains its existing text hierarchy and warm-cream photo mat.
- Updated automated checks to require terracotta and warm-cream contrast. Desktop/mobile visual review remains required.


## Wordmark and deep-olive section correction — 2026-12-21

- Removed the decorative star/asterisk beside the Twenty One Harvest Co. wordmark.
- Changed both Our Farm and Contact section backgrounds from terracotta to deep olive `#303D2B`; warm cream is used for supporting copy and headings to preserve contrast.
- Kept the terracotta as a restrained accent rather than a large section background.
- Confirmed the mobile stylesheet inherits the same design tokens and deep-olive section colors as desktop; only layout and spacing change at the mobile breakpoint. The hero's exposed side fill remains deep olive on mobile as on desktop.
- Updated automated checks for the wordmark, deep-olive backgrounds and mobile palette consistency.


## Our Farm link contrast — 2026-12-21

- Changed the “Connect with the farm” link to warm-cream text with a matching underline against the deep-olive Our Farm section.
- Added a muted dusty-rose hover state for clear interaction feedback.
- Added an automated assertion for the link's contrast styling.


## Family photo framing adjustment — 2026-12-21

- Changed the Our Farm family photograph from `background-size: contain` to `cover` so it fills the warm-cream frame rather than leaving unused bands around the image.
- Applied the same cover treatment on mobile. This intentionally crops the outer edges as needed to fill the 5:4 frame; the source family photo file itself remains unchanged.
- Updated the asset verification assertion to require the fill treatment.


## Darker sage and family photo crop revision — 2026-12-21

- Set the sage token to a deeper, more grounded sage `#A0AE89` with a deeper divider `#71835E`.
- Applied the darker sage to the Farmstand, Our Farm and Contact section backgrounds and product image backplates, preserving warm cream cards and typography.
- Changed Our Farm and Contact from deep olive back to sage as requested; the hero and footer retain deep olive/harvest green for contrast.
- Kept the family photo at `cover` to reduce empty frame space, but moved the crop focal point to `center 38%` on desktop and mobile so the crop is less likely to cut off the important upper portion. Original photo remains unchanged.
- Updated automated assertions for the darker sage and crop position.


## Header and section color mapping — 2026-12-21

- Changed the header strip behind the Twenty One Harvest Co. wordmark and navigation to sage `#A0AE89`, matching the user's screenshot reference.
- Set both Our Farm and Contact sections to deep olive `#4B593E` with warm cream text and link contrast.
- Kept mobile and desktop on the same color rules; responsive differences remain limited to layout and spacing.
- Updated automated assertions for the exact header, Our Farm and Contact color values.


## Mobile Our Farm and hero adjustment — 2026-12-21

- On mobile only, the Our Farm section background is sage `#A0AE89`; desktop Our Farm remains deep olive `#4B593E` as previously requested. The mobile Our Farm text and link colors switch to dark green/terracotta for contrast on sage.
- Increased mobile hero image scale from `72%` to `100%` so more of the hero area is occupied by the harvest photograph.
- Added automated assertions for the mobile hero image scale and sage Our Farm background.


## Desktop/mobile visual parity — 2026-12-21

- Matched desktop Our Farm section to mobile sage `#A0AE89`, with dark green typography and terracotta link accents.
- Increased desktop hero image scale from 78% to 100%, matching the mobile image scale. Desktop/mobile retain their distinct text-overlay direction and layout behavior, but share the same image scale and hero surround.
- Updated automated checks to require the desktop sage background and 100% hero image scale.


## Launch verification repair — 2026-12-22

- Replaced stale asset/design assertions that still expected an earlier 78% desktop and 72% mobile hero, as well as obsolete deep-olive Our Farm styling.
- The asset check now validates the current approved design: sage `#A0AE89` for header, Farmstand and Our Farm on desktop; deep olive `#4B593E` for Contact; 100% hero image scale on desktop and mobile; current family-photo framing; accessible image labels; and Shopify product links.
- This change repairs the test specification rather than reverting the approved visual design. CI must pass on the new commit before this task is considered complete.
