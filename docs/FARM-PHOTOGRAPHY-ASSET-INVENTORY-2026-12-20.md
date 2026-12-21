# Farm photography asset inventory and implementation record

Last verified: 2026-12-21  
Repository: `harbfambiz55/Twenty-One-Harvest-Storefront`

## Asset handling rules

- Use authentic farm photographs supplied by the user; do not substitute stock or generated farm imagery.
- Preserve originals. Web derivatives are separate files and must never overwrite originals.
- The family portrait `HarbauerFam-27_Original.webp` is personal photography. It must remain untouched and excluded from the storefront unless the user explicitly requests otherwise.
- Do not fabricate a chicken-among-flowers or harvest-basket scene to imitate the approved mockup.

## Current storefront image assignments

| Placement | Repository asset | Source implementation |
|---|---|---|
| Hero, desktop and mobile | `Sunlit White Chickens in the Coop.png` | `.hero-photo` |
| Farm Fresh Eggs product tile | `twenty-one-harvest-fresh-farm-eggs-neutral-background.webp` | `.offering-image-01` |
| Whole Farm-Raised Chicken product tile | `twenty-one-harvest-whole-chicken-neutral-studio.webp` | `.offering-image-02` |
| Our Farm story panel | `a_richly_detailed_sunlit_rustic_still_life_scene.png` | `.farm-story-image` |

The file `a_crisp_natural_light_high_resolution_farmyard_c.png` is a duplicate alias of the hero image (same Git blob SHA) and is not referenced separately.

## Accessibility and source checks

- Hero image has an accessible description identifying white farm chickens in their coop.
- Egg tile description identifies fresh farm eggs in natural shell colors.
- Chicken tile description identifies whole farm-raised chicken prepared and packaged for farm pickup.
- Our Farm image description identifies the visible harvest still life.
- All four exact asset filenames were confirmed in the repository's `public/images` directory and all four CSS references were confirmed in `src/app/globals.css`.
- No family portrait is included in the storefront image assignments.

## Historical source-photo inventory

Earlier supplied originals included:

- `IMG_9474_Original.jpeg` — mixed-color eggs arranged overhead.
- `IMG_2333_Original.jpeg` — eggs arranged in rows on a towel.
- `IMG_0416_Original.jpeg` — single white broiler chicken.
- `IMG_0995_Original.jpeg` — white chickens in the coop.
- `IMG_0998_Original.jpeg` — two white chickens in a wooden coop.
- `IMG_1002_Original.jpeg` — single white chicken at coop entrance.
- `IMG_0027_Original.jpeg` — chicks under brooder lighting.
- `IMG_0026_Original.jpeg` — group of broiler chickens in the coop.
- `IMG_0164_Original.jpeg` — processed whole chickens, individually bagged.
- `IMG_1039_Original.jpeg` — close-up of three processed, bagged whole chickens.
- `IMG_5753_Original.jpeg` — egg carton with eggs and branded label.
- `HarbauerFam-27_Original.webp` — family portrait; protected personal asset, excluded.

Previously prepared web derivatives were documented as separate optimized copies, not replacements for originals.

## Deployment and visual QA status

The latest existing Vercel READY deployment inspected during this checkpoint was built from commit `c67fa69397b470bb64c13be13df63469e73822ec`, which predates the current image/accessibility updates.

A manual deployment was attempted for commit `fb75a3efec433666609f11573d4189f94ccbc6b4`. Vercel returned HTTP 402 because the daily deployment API quota had been exceeded (retry indicated after 24 hours). No billing, protection, project, or Shopify settings were changed.

**Status:** source integration and repository asset-reference checks are complete. Hosted build verification and rendered desktop/mobile visual QA remain blocked until Vercel accepts a new deployment. Do not describe hosted visual QA as passed until the current commit is deployed and the rendered page is inspected.


## Automated asset regression check — 2026-12-21

Added `scripts/verify-storefront-assets.mjs` and the package command `npm run test:assets`. The check validates that every local image URL referenced by the global stylesheet resolves to a filename in `public/images`, checks the key hero/chicken accessible descriptions, and fails if the protected family portrait is placed in the public image directory.

The script and package command are committed. The current connected GitHub/Vercel tools do not provide a repository shell, and Vercel's deployment API quota is currently blocking builds; therefore the new npm test has **not yet been executed in the project runtime**. Its expected checks were cross-checked against the current GitHub source and image directory listing. Run `npm run test:assets` in the project environment when available, then complete the hosted build and responsive visual QA.
