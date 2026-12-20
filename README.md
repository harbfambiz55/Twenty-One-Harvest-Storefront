# Twenty One Harvest Co. Storefront

A Next.js storefront foundation for Twenty One Harvest Co.

## Project status

This repository is the source of truth for the independent storefront application. The existing Shopify storefront remains unchanged and continues to be the commerce system of record while this application is developed and tested.

## Design contract

- Field cream: `#F6F3EA`
- Deep harvest green: `#26352B`
- Soft sage: `#E9E8DD`
- Muted terracotta: `#A85F43`
- Farm green: `#3F5A45`
- Editorial serif display typography with clear, readable sans-serif body text.
- Authentic farm photography only; do not substitute generic stock imagery.
- Preserve the approved homepage structure: centered wordmark, simple navigation, chicken-and-flowers hero, egg and chicken offering panels, and the sage Our Farm story section.
- Do not invent product availability, harvest dates, chicken totals, testimonials, or approved headline copy.

## Commerce constraints

Shopify remains the product and checkout system. Eggs are $6/dozen or $10/18-pack. Whole chicken is preorder only: $10 deposit, final price $6.99/lb, final weight and balance confirmed after harvest. Farm pickup only for chicken. Eggs may use farm pickup or local delivery to ZIP codes 89048 and 89060 for $5 per order; no egg shipping. These facts must be re-verified against Shopify before the storefront is enabled for live ordering.

## Development

Node.js 22 or 24 is supported by the project configuration. Run `npm install` then `npm run dev`.

The app is not approved for public launch. Do not activate Shopify draft products, publish the Shopify theme, or switch production domains without explicit approval.
