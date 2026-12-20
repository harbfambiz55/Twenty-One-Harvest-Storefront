# Storefront homepage QA checkpoint

Date: 2026-12-20
Repository: `harbfambiz55/Twenty-One-Harvest-Storefront`
Branch: `main`

## Build verification

- Latest Vercel deployment for commit `e2907ac7f464e5477c9e5c3578b3667660069669`: READY.
- Next.js production compilation: passed.
- ESLint and TypeScript validation: passed.
- Static page generation: passed (4/4).
- Deployment output completed successfully.
- This confirms build health, not full visual or customer-flow acceptance. Deployment access remains protected and needs authenticated browser review.

## Homepage content and navigation audit

Reviewed `src/app/page.tsx` and `src/app/globals.css`.

- [x] Header navigation targets existing homepage anchors: `#top`, `#farmstand`, `#our-farm`, `#contact`.
- [x] Hero CTA targets the Farmstand section.
- [x] Offering inquiry links target Contact.
- [x] Contact CTA uses the known farm email address.
- [x] Egg price copy matches the current catalog: $6/dozen and $10/18-pack.
- [x] Chicken preorder copy reflects the $10 deposit and $6.99/lb final price, with final weight confirmed after harvest.
- [x] Fulfillment note distinguishes egg local delivery (ZIP 89048 and 89060, $5/order) from chicken farm pickup only.
- [x] No shipping offer is represented.
- [x] Responsive CSS switches the offering cards and farm story to a single-column mobile layout.
- [x] Reduced-motion preference is respected for smooth scrolling and transitions.

## Launch blockers / dependencies

1. **Approved original photography is missing from the repository.** The hero, egg, chicken, and harvest areas still use CSS placeholder backgrounds. Replace these only with the user's original approved photos. Do not use stock or generated substitutes. Keep any supplied family photo untouched.
2. **Headline approval is pending.** “From our farm to your table” and “Rooted in care. Made with intention.” are provisional implementation copy, not approved brand headlines. Do not treat them as final.
3. **Commerce links are not live checkout links.** The “Ask about this” links currently route to Contact. Shopify product checkout integration is not implemented.
4. **Pickup scheduling is not implemented.** The planned order-aware pickup scheduler still requires an approved scheduling window, a public booking flow, and the required integration work.
5. **Authenticated visual QA remains outstanding.** The Vercel deployment has SSO/deployment protection. Build success does not prove the page was reviewed in a real browser at desktop and mobile widths.

## Guardrails

- Keep the existing mockup composition and palette; do not redesign the page.
- Do not publish the Shopify theme, activate draft products, change prices or inventory, remove deployment protection, or change production domains without explicit approval.
- Before enabling commerce, re-check product status, inventory, delivery zones/rates, taxes, notification behavior, and checkout fulfillment wording against Shopify.
- Keep all copy and claims factual; do not invent availability, harvest dates, testimonials, or farm practices.

## Next implementation priority

After the approved original photography is supplied, complete authenticated visual QA and replace placeholders without changing layout. The approved hero headline is now in the homepage source. In parallel, prepare a safe Shopify product-data/checkout integration plan that keeps the existing Shopify catalog authoritative and does not expose private credentials in client code.


## Approved headline implementation update

- User-approved hero headline: “Rooted in the desert. Grown with purpose.”
- Added supporting copy describing the small desert herbal farm, herbs and seasonal produce, fresh eggs, and organically fed farm-raised chicken.
- Updated chicken offering description to reflect organically fed whole chickens.
- Replaced the previous unapproved Our Farm headline with “A small, intentional farm.”
- Added responsive-safe hero supporting-copy styling without changing the approved composition or palette.
- Original hero, egg, chicken, and harvest photos are still pending; CSS placeholder backgrounds remain and must be replaced with the user's approved originals.


## Metadata and preview-indexing update

- Added descriptive page metadata aligned with the approved headline and the farm's actual offering: a small desert herbal farm, herbs and seasonal produce, fresh eggs, and organically fed farm-raised chicken.
- Added Open Graph and Twitter summary metadata for consistent link previews.
- Set `robots.index=false` and `robots.follow=false` while this separate storefront is still a protected development preview and is not approved for public launch.
- Removed an initially considered canonical base URL rather than assume the public domain. Set canonical metadata only after the intended domain is confirmed.
- No Shopify product status, pricing, inventory, theme publication, or domain settings were changed.
