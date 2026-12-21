# Public hosting verification — December 20, 2026

## Verified Vercel project state

Project: `twenty-one-harvest-storefront-git`
Project ID: `prj_pF5x9QPPl0aAwsJclygV2vkEhLDP`
Team: `team_8s9KZRoKSeYFeEEQ9G4MZxpC`

Read-only project inspection returned:

- Latest deployment state: `READY`, target `production`.
- Latest deployment ID: `dpl_EK2pCTv3Y7zZiJ61g99auo6gBowr`.
- Latest deployment commit: `637ae9fe0ac1fc7ba17c66f38641e769f4e9cf35`.
- Project `live`: `false`.
- SSO protection: enabled for `all_except_custom_domains`.
- Password protection: disabled.
- Project domain list: only `twenty-one-harvest-storefront-git.vercel.app`, verified.
- No custom domain is attached.

The deployment history contains multiple READY production-target deployments, but READY does not mean publicly accessible. The project-level SSO setting protects the default Vercel deployment domains. Since no custom domain is attached, there is no verified public-domain bypass.

## Repository freshness

The latest Vercel deployment inspected was built from commit `637ae9fe0ac1fc7ba17c66f38641e769f4e9cf35`. Later repository commits, including the public launch metadata and farm data platform evaluation documentation, are not represented in that deployment. The GitHub Actions run `50710477800` completed successfully, including lint, asset, fulfillment, booking lifecycle, webhook HMAC, launch metadata, and PostgreSQL persistence tests.

## Decision required before public exposure

Do not disable SSO protection or change project access automatically. Either:

1. Attach a domain the business already owns and verify it, then confirm that custom-domain access is public and the deployed site behaves as intended; or
2. Explicitly authorize changing the Vercel SSO protection policy for the default Vercel domain.

No domain was purchased, DNS was not changed, SSO protection was not disabled, and no deployment was triggered during this inspection.

## Launch implication

A READY deployment behind SSO is not a public storefront. Public hosting remains a launch blocker until the business selects and verifies a public domain/access path and the current repository revision is deployed and tested through that path.
