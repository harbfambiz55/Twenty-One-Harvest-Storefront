# Storefront accessibility and mobile QA checkpoint

Date: 2026-12-20

## Accessibility and responsive changes

- Added a keyboard-visible skip link to move directly to the Farmstand section.
- Added a consistent high-visibility keyboard focus indicator for links and other focusable controls.
- Allowed the mobile navigation to wrap instead of relying on a single unbroken row.
- Added explicit accessible names to the Farmstand, Our Farm, and Contact section headings.
- Preserved the approved brand palette, typography, section order, copy, and layout direction.

## Verification

- Source changes are committed to the connected GitHub main branch.
- Vercel deployment `dpl_DC9sp3yvWXgSVmboCZYQzTwxXeF1` for commit `bea53332342ffbd9a74b9e5c35c07f58a3bbc63a` was confirmed READY.
- Later documentation-only commits are tracked separately; the latest deployment must be checked before considering that revision verified.
- Automated browser-based viewport and keyboard interaction testing has not yet been performed.

## Farm photo upload and destination

The four optimized WebP photographs were confirmed in the repository root by upload commit `fd659c1c6dd3556d42f34146984b59dd94295ae2`:

- `/eggs.webp`
- `/farm-chicks.webp`
- `/hero-flock.webp`
- `/whole-chicken.webp`

A destination directory has now been created and committed at `public/images/` (commit `1c6e33429a997451d31a7e658629c5fab37f9853`). The existing photos remain in the root; they have not yet been moved or copied into the destination. Until then, the homepage image areas remain placeholders.

## Remaining limitations

- The four original photos are uploaded but not yet available at the Next.js public asset paths.
- Keyboard focus and mobile navigation behavior have not yet been manually exercised in a browser at multiple viewport sizes.
- Checkout and pickup scheduling are not connected to this preview.
- The preview remains protected by Vercel authentication and is not a public storefront.

## Next priority

Place the four existing WebP files into `public/images/` without changing their contents, then wire them into the approved homepage sections and test image loading, crop behavior, contrast, and mobile layout. Do not publish the Shopify theme, activate draft products, or remove preview protection without explicit approval.
