# Farm photography asset inventory

Date: 2026-12-20
Repository: `harbfambiz55/Twenty-One-Harvest-Storefront`

## Original photographs received

The following original user photographs were supplied in the current conversation. Preserve the originals; do not replace them with stock or generated imagery.

| Original file | Subject | Storefront assessment |
|---|---|---|
| `IMG_9474_Original.jpeg` | Mixed-color eggs arranged overhead | Strong egg product image; clean composition and clear egg color variety. |
| `IMG_2333_Original.jpeg` | Eggs arranged in rows on a towel | Useful secondary egg / farm process image; visible surrounding countertop items make it less suitable for the primary product tile. |
| `IMG_0416_Original.jpeg` | Single white broiler chicken | Good authentic livestock / farm-story image. |
| `IMG_0995_Original.jpeg` | Several white chickens in the coop | Good farm-story image; less controlled composition and brighter highlights. |
| `IMG_0998_Original.jpeg` | Two white chickens in a wooden coop | Strongest current candidate for an authentic chicken/farm hero crop among the supplied images. |
| `IMG_1002_Original.jpeg` | Single white chicken at coop entrance | Useful supporting farm-story image. |
| `IMG_0027_Original.jpeg` | Chicks under warm brooder lighting | Useful chick-rearing / farm process story image; orange cast is authentic to the brooder lighting. |
| `IMG_0026_Original.jpeg` | Group of broiler chickens in the coop | Strong farm-story image showing the flock. |
| `IMG_0164_Original.jpeg` | Processed whole chickens, individually bagged | Authentic product evidence for the whole-chicken offer. |
| `IMG_1039_Original.jpeg` | Close-up of three processed, bagged whole chickens | New close-up candidate for the chicken product tile; compare crop and clarity against IMG_0164 before choosing the primary. |
| `HarbauerFam-27_Original.webp` | Family portrait | Personal family photograph. Preserve completely untouched; do not crop, retouch, color-correct, or place on the storefront unless the user explicitly asks. |
| `IMG_5753_Original.jpeg` | Egg carton with eggs and branded label | Useful packaging / brand-detail image; preserve label details and avoid making claims not legible in the image. |

## Current recommended placements

- Egg product tile: `IMG_9474_Original.jpeg`.
- Whole chicken product tile: `IMG_0164_Original.jpeg`.
- Hero / farm section: evaluate `IMG_0998_Original.jpeg` and `IMG_0026_Original.jpeg` against the approved mockup crop; use the image that best preserves subject visibility at desktop and mobile breakpoints.
- Supporting farm process: `IMG_0416_Original.jpeg`, `IMG_0995_Original.jpeg`, `IMG_1002_Original.jpeg`, and `IMG_0027_Original.jpeg`.
- Egg packaging detail: `IMG_5753_Original.jpeg`.

## Still not supplied as a separate original

The approved mockup shows a chicken among flowers for the hero and a harvest basket with fruit and flowers for the Our Farm panel. Neither exact photograph is present in this current set. Do not fabricate either scene. Until those exact original photographs are available, choose the best authentic supplied farm photo for the hero and leave the harvest panel using an available real farm image or an intentionally neutral visual treatment.

## Asset handling

- The three initial web derivatives prepared for evaluation were resized to a maximum 1500px edge and saved as optimized progressive JPEGs (quality 82): `eggs.web.jpg`, `flock.web.jpg`, `chicken.web.jpg`.
- These are derivatives, not replacements for the originals. Keep original uploads intact.
- The family portrait `HarbauerFam-27_Original.webp` is now present in the current upload set. Preserve the original completely untouched and keep it out of the storefront unless explicitly requested.
- Image integration into the deployed source is not yet complete. The optimized WebP derivatives have been prepared in the working files package, but they are not yet committed to the storefront repository. Do not mark photo replacement complete until the binary assets are in the repository, rendered at desktop/mobile sizes, and checked for correct crops and alt text.


## Additional uploads received

- `IMG_1039_Original.jpeg`: close-up of three processed, bagged whole chickens. This is a strong alternative chicken product image. Keep the original intact; compare it with `IMG_0164_Original.jpeg` before selecting the final tile image.
- `HarbauerFam-27_Original.webp`: family portrait. This is personal family photography, not a farm product asset. It must remain completely untouched and should not be used in the storefront without explicit direction.


## Current implementation checkpoint

- Optimized WebP derivatives prepared for egg product, whole-chicken product, farm flock, and farm chicks.
- A contact sheet and asset README are included in the downloadable working package for review.
- Verified local derivative dimensions: eggs 1152×1536; whole chicken close-up 1536×1152; farm flock 1152×1536; farm chicks 909×1600.
- The optimized derivatives are separate from and do not overwrite the original uploaded photos.
- The current Next.js page still has CSS placeholder backgrounds. The next technical step is to add the WebP binaries to the Git repository and update the image elements/CSS to use them, then verify the Vercel build and desktop/mobile presentation.
- Do not include the family portrait in the public asset bundle or storefront. It remains a protected personal asset and is excluded from the photo package.


## Duplicate upload confirmation

- The newly uploaded `IMG_0026_Original(1).jpeg` is byte-for-byte identical to the previously catalogued `IMG_0026_Original.jpeg` (SHA-256: `c6e6bdd4e8efe644a6ce38310caa3e4bcdf64416ea8af62b32095fcd27e0eccd`). It is the same authentic flock photograph, not a new distinct image.
- The existing cleaned website photo set includes `twenty-one-harvest-co-farm-chickens-coop.webp` and `twenty-one-harvest-co-farm-flock.webp`, so the earlier cleaned/optimized work should be reused rather than repeated.


## GitHub integration checkpoint — 2026-12-20

Inspected the live `public/images` directory on the repository's `main` branch. The following unique image assets are present:

- `Sunlit White Chickens in the Coop.png` — hero image; integrated.
- `twenty-one-harvest-fresh-farm-eggs-neutral-background.webp` — egg product panel; integrated.
- `a_richly_detailed_sunlit_rustic_still_life_scene.png` — desert harvest image for Our Farm; integrated.
- `a_crisp_natural_light_high_resolution_farmyard_c.png` — duplicate alias of the hero file (same Git blob SHA); not referenced separately.

The CSS now points the desktop and mobile hero to the uploaded coop photo, the egg card to the uploaded egg photo, and the Our Farm image to the uploaded desert harvest image. Hero text was changed to the cream palette for contrast against the photograph.

**Image dependency resolved:** `twenty-one-harvest-whole-chicken-neutral-studio.webp` is now present in `public/images` and wired to `.offering-image-02`.

No family photo was added to the storefront.

- Updated homepage image accessibility descriptions to identify the actual coop chickens, eggs, and desert harvest; the missing chicken product image is explicitly identified as pending rather than described as present.
- Source verification passed for all three CSS image references and updated accessibility descriptions. A Vercel deployment for the current source commit has not yet appeared in deployment history, so hosted visual QA/build status remains pending.


### Follow-up integration

- Whole chicken product image detected in `public/images` and wired into the chicken product panel.
- All four distinct visual slots (hero, eggs, chicken, Our Farm) now have uploaded image assets assigned.
- Final build and rendered visual QA remain pending until Vercel reports the current commit as deployed.


## Final source audit and deployment gate — 2026-12-21

- Confirmed the four distinct asset paths exist in `public/images` and the CSS references each exact filename:
  - Hero: `Sunlit White Chickens in the Coop.png`
  - Eggs: `twenty-one-harvest-fresh-farm-eggs-neutral-background.webp`
  - Whole chicken: `twenty-one-harvest-whole-chicken-neutral-studio.webp`
  - Our Farm: `a_richly_detailed_sunlit_rustic_still_life_scene.png`
- Updated the chicken product image's accessible description to describe the prepared and packaged product, removing the stale “pending upload” text.
- Verified the hero uses the approved headline “Rooted in the desert. Grown with purpose.”
- Confirmed preview metadata remains non-indexable and no family photo is used.
- Source-level checks passed: all four CSS asset references exist in repository; page content and alt descriptions align with the image assignments.
- The latest existing Vercel READY deployment is for commit `c67fa69397b470bb64c13be13df63469e73822ec`, which predates the latest source updates. A manual build was attempted for current commit `fb75a3efec433666609f11573d4189f94ccbc6b4`, but Vercel returned HTTP 402: deployment API free-tier daily limit exceeded (over 100 deployments; retry after 24 hours). No Vercel settings or billing were changed.
- Therefore the four-photo integration is complete in GitHub source, but hosted build and rendered visual QA are blocked pending Vercel quota reset or user-side plan/quota resolution.
