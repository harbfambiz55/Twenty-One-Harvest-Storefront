# Public launch indexing

Last updated: 2026-12-21

## Change

The root layout metadata now sets `robots.index` and `robots.follow` to true. The prior no-index setting was appropriate while the storefront was private/in development, but would prevent search engines from indexing the public farmstand site after launch.

The site title, description, Open Graph title/description, and social summary metadata remain present.

## Verification

Run `npm run test:launch-metadata`. The check asserts that indexing and link following are enabled and that the core title, description, and Open Graph metadata exist.

## Launch gate

This source setting does not make a protected or unpublished deployment public. Before January 1, confirm the intended public domain resolves to the approved storefront, that deployment access protection is configured appropriately, and that the page is reachable without signing in. Do not expose preview or staging URLs as the public launch destination. Submit the final domain to search engines only after the public site is approved and live.
