# Custom domain connection — twentyoneharvestco.com

Date: 2026-12-20

## Vercel project association

The domain `twentyoneharvestco.com` was added to the Twenty One Harvest Co. Vercel project:

- Project: `twenty-one-harvest-storefront-git`
- Project ID: `prj_pF5x9QPPl0aAwsJclygV2vkEhLDP`
- Team: `team_8s9KZRoKSeYFeEEQ9G4MZxpC`

Vercel's project-domain readback returned `verified: true`. This verifies the domain association/ownership challenge state reported by Vercel; it does not prove that public DNS currently routes correctly.

## Current DNS configuration returned by Vercel

DNS service type: external.
Nameservers returned:
- `ns11.zns-53.com`
- `ns31.zns-53.com`
- `ns21.zns-53.net`
- `ns41.zns-53.net`

Vercel returned `misconfigured: true`, no conflicts, and these recommended values:

| Record | Host | Value |
|---|---|---|
| A | `@` | `216.198.79.1` |
| A | `@` | `64.29.17.1` |
| CNAME | `www` | `774320496d7af61d.vercel-dns-017.com.` |

Vercel also returned legacy/alternate recommendations at lower priority:
- A: `76.76.21.21`
- CNAME: `cname.vercel-dns.com.`

Use the current rank-1 recommendations unless Vercel later returns different instructions. Do not add the alternate records as duplicates without checking the live DNS state.

## DNS safety requirements

Before editing records in Zoho Domains:
1. Inspect the existing zone and preserve all email-related records, including MX, SPF, DKIM and DMARC.
2. Inspect existing A/AAAA/CNAME records for the apex and `www`. Remove or replace only conflicting web-host records when the intended change is confirmed.
3. Do not change nameservers. The domain is using external DNS and the Vercel response lists Zoho-style nameservers; changing nameservers would require recreating the full zone, including email records.
4. Do not use Vercel's replace-domain-DNS-records operation: it can overwrite the zone and disrupt mail.
5. After updating DNS in Zoho, recheck Vercel domain configuration and test both apex and `www` over public HTTPS.

## Current status

- Domain added to Vercel project: complete.
- Vercel project-domain association reports verified: complete.
- DNS routing: not yet verified; Vercel reports misconfigured.
- Zoho DNS zone: not inspected or changed in this session.
- Email records: untouched.
- Public site behavior over the custom domain: not yet tested.
- Latest deployment: READY, but the project still reports `live: false`; latest source commit needs confirmation before public launch.
- SSO protection remains enabled for deployment URLs except custom domains. The custom domain should be tested after DNS is corrected; do not disable SSO globally as a workaround.

## Next action

Review the Zoho DNS zone and make only the required web-host record changes while preserving email records. Then revalidate the domain in Vercel and test the current deployment through the custom domain.
