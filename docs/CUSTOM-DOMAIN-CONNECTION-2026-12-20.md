# Custom domain connection — twentyoneharvestco.com

Date: 2026-12-20

## Vercel project association

Both domains are attached to the Twenty One Harvest Co. Vercel project:

- Project: `twenty-one-harvest-storefront-git`
- Project ID: `prj_pF5x9QPPl0aAwsJclygV2vkEhLDP`
- Apex: `twentyoneharvestco.com`
- WWW: `www.twentyoneharvestco.com`

Vercel project-domain readback reports `verified: true` for both domains.

## DNS records verified by Vercel

Zoho Domains is the authoritative DNS provider. The user saved these website records in the existing Zoho DNS zone:

| Record | Host | Value |
|---|---|---|
| A | `@` | `216.198.79.1` |
| A | `@` | `64.29.17.1` |
| CNAME | `www` | `774320496d7af61d.vercel-dns-017.com` |

Read-only Vercel DNS configuration checks returned:

- Apex: `misconfigured: false`, `conflicts: []`, A values exactly match the recommended rank-1 pair.
- WWW: `misconfigured: false`, `conflicts: []`, CNAME exactly matches the recommended rank-1 target.
- Nameservers remain Zoho's existing nameservers: `ns11.zns-53.com`, `ns31.zns-53.com`, `ns21.zns-53.net`, `ns41.zns-53.net`.

## Email/DNS preservation

The Zoho DNS screenshot after saving the website records showed the existing email records still present:

- MX: `mx3.zoho.com`, `mx2.zoho.com`, `mx.zoho.com`.
- Root TXT entries include Zoho verification, SPF, and DMARC.
- Dedicated `_dmarc` TXT record.
- `zoho._domainkey` DKIM TXT record.

No email records or nameservers were changed. Do not replace the DNS zone or use a full-zone replacement operation.

## Public serving status and remaining verification

- Apex and WWW project association: complete and verified by Vercel.
- Apex and WWW DNS configuration: complete and Vercel reports correctly configured.
- Public HTTPS response and storefront rendering: not independently confirmed. Web open attempts for both custom domains and the deployment URL returned inaccessible/internal errors, which is not sufficient evidence of a successful browser response.
- Vercel project's latest production deployment remains READY but is built from commit `637ae9fe0ac1fc7ba17c66f38641e769f4e9cf35` ("Add confirmed farm pickup hours").
- Repository HEAD is newer: `3abed08dc8fa6743eb8b449a0a2bcfc840d61014` ("Document Zoho domain connection and DNS requirements"). Therefore, latest source is not yet represented in the current production deployment.
- Vercel project `live` was previously read as `false`. SSO remains enabled for deployment URLs except custom domains; no global SSO setting was changed.

## Next actions

1. Confirm HTTPS and page rendering for apex and WWW using a normal browser session.
2. Confirm canonical redirect behavior between apex and WWW; configure a single canonical host only after deciding which URL should be primary.
3. Resolve the deployment freshness gap. Do not change SSO, billing, or publication/access settings without authorization. A previous manual deployment attempt returned HTTP 402 due to the Vercel free-tier daily deployment limit; do not repeatedly retry while blocked.
4. After deployment, repeat public HTTPS, mobile layout, product, and checkout-path smoke tests. Do not place a real order or publish unapproved products.


## Visual update — hero and farm story photography

On 2026-12-20, the hero photograph was changed from the white-chicken coop image to the existing garden/harvest still-life image. The chicken photograph was moved to the Our Farm story section, so both existing images remain in use and no assets were replaced or generated. The hero's accessible image description was updated to describe the garden produce and harvest. Desktop and mobile hero background declarations were both updated. This is a presentation-only change; product imagery and product details remain unchanged.


## Follow-up — photo deployment diagnosis

A follow-up read on 2026-12-21 confirmed that the source changes are present on the repository's `main` branch, but Vercel production has not built them. The latest Vercel production deployment still points to commit `ab19209fc77a114c676d08b42a026401b9b34478`; no deployment record exists for the photo-change commit or the follow-up accessibility correction. This explains why the live photos did not change: the CSS and assets are committed in GitHub, but the live site is still serving an older build.

The Our Farm image's accessible description was also corrected to describe the chicken-coop photograph. The current source now consistently describes the produce still-life as the hero image and the chicken-coop photograph as the Our Farm image. Commit: `1945b98fb5e227514324c7dac87e1767c8758616`.

**Validation status:** source contents verified on `main`; Vercel production freshness failed (no deployment for current HEAD); live visual change therefore remains unverified. Do not report the photo swap as live until a READY production deployment is tied to the current commit and the public site is checked.


## Follow-up — CI regression corrected

The deployment investigation exposed a separate CI failure that was preventing the current main branch from reaching a clean validation state. The storefront asset test still asserted the former chicken-photo hero label after the hero image had been changed to the garden/harvest still-life. The implementation was correct; the regression was in the stale test expectation. Updated `scripts/verify-storefront-assets.mjs` to assert the new produce hero description and the corrected chicken-coop Our Farm description. Commit: `52a3e20a553a8c1195b0788085dea1c8d736783c`.

**Validation:** the prior failing run's logs pinpointed the stale assertion. The corrected commit has been pushed; its CI result and Vercel deployment are pending readback. No deployment or live photo change is claimed yet.


## Follow-up — approved homepage and Our Farm photography

On 2026-12-21 the owner uploaded the two approved image assets to `public/images`:

- `hero-garden-harvest.png` — revised sunset harvest still-life with apples, peaches, tomatillos, herbs, preserves and eggs. This replaces the prior hero image in both desktop and mobile CSS.
- `family-photo.webp` — owner-supplied original family photograph. This replaces the chicken-coop image in the Our Farm section. The uploaded original is referenced directly; no image retouching or transformation was applied.

The chicken-coop image remains in the repository for possible use elsewhere. The homepage hero and Our Farm accessibility descriptions were updated. The asset verification script now checks both named image files and their intended descriptive labels. Source commits: `b3bbaab521af2f651bbf979190eb0cba8359f0a6`, `e8f47c1bf24ae05e898971d130a1d8254ed463f0`, and `2dd4ced5f06b22ff973d3af1825e3f6d01b85b64`.

**Validation status:** uploaded assets confirmed in GitHub; CSS and component references updated; automated CI and Vercel preview/production deployment are pending verification. No live deployment is claimed until a successful deployment containing these commits is confirmed.


## Follow-up — hero readability and family portrait framing

On 2026-12-21, the hero heading and supporting copy were changed to a warm near-white (#FFFDF6) with a subtle text shadow and stronger supporting-copy weight/size so the words remain legible over the harvest photograph. The Our Farm family photo now uses `background-size: contain`, centered against the sage section background, so the complete portrait is visible instead of cropping heads. Mobile inherits the same no-crop image sizing. The asset verification script now asserts the light hero text treatment and contain framing. Commit: `3dcbf762e6439af8d7649fd3fcf35c37d331e8c7`.

**Validation status:** source and regression assertions committed; CI and Vercel preview deployment pending. Confirm visual result on desktop and mobile after deployment.


## Follow-up — hero scale and integrated family-photo layout

On 2026-12-21, the hero harvest photograph was reframed to show more of the full composition: desktop uses a slightly reduced image scale with a matching warm neutral backdrop, while mobile uses a height-fitted centered image. The Our Farm section was reshaped into a padded editorial split layout. The original family photograph is now contained within a cream frame with a restrained shadow, and the copy sits alongside it with more breathing room. On mobile the section stacks cleanly, keeping the full family image visible above the story copy. The source image remains untouched. The asset regression script now checks the revised desktop/mobile hero framing and the framed, no-crop family layout. Source commits: `40c3b6de1759ddc9b7b216b8c8b762a1adcaeca8` and `6f985a46b8e9ba274ff9146234a73de1673e028f`.

**Validation status:** source and regression assertions are committed. CI and Vercel deployment/visual verification are pending; no live visual result is claimed until the matching deployment is ready and checked.
