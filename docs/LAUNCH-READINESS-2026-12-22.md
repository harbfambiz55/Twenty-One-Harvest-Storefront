# January 1 Storefront Launch Readiness — 2026-12-22

## Verified technical status

- The storefront asset verification workflow now passes on commit `8d24d125984c4ea4aca082d839eb0ee60c9d6652`.
- The prior failures were caused by two test-maintenance defects: assertions that described superseded visual choices and over-escaped regular expressions. The regexes now correctly detect CSS `url(...)` references and selectors.
- Lint passed in the latest successful workflow. The remaining workflow steps completed in the same successful run.
- Vercel deployment of the earlier commit `df4fd23a62887a6371976aed9862c84b7adbf420` was READY; deployment for the latest passing commit must be confirmed separately.

## Shopify product audit

Connected store: `my8q-mk61zz-2e.myshopify.com` (Twenty One Harvest Co.).

### Farm Fresh Eggs
- Product ID: `gid://shopify/Product/16059615412384`
- Handle: `farm-fresh-eggs`
- Status: DRAFT — not purchasable by customers.
- Variants: Dozen $6.00 (inventory 10); 18-Pack $10.00 (inventory 10).
- Total inventory: 20.

### Whole Farm-Raised Chicken — Pre-Order
- Product ID: `gid://shopify/Product/16065346011296`
- Handle: `whole-farm-raised-chicken-pre-order`
- Status: DRAFT — not purchasable by customers.
- Deposit: $10.00; inventory 35.
- Product description states final price $6.99/lb, with final amount confirmed after harvest.

## Launch blockers and approvals

1. Both products remain drafts. Publishing/activating either product is a merchant-facing change and requires the owner's explicit approval.
2. End-to-end checkout cannot be validated while products are drafts. No live purchase or refund was attempted.
3. Egg pickup scheduling, post-checkout confirmation, chicken options capture, customer preference sheet, harvest reminders and final balance collection are not yet implemented as live automations. The documented workflow contract remains the specification.
4. Dedicated farm Supabase project has not been created. Gardence projects must remain separate and must not receive farm customer/order data.
5. Shipping/delivery profiles, payment methods, tax settings and customer checkout UX have not been certified by a real checkout test. Review them in Shopify Admin before launch.

## Safe next steps

- Confirm latest passing Vercel deployment and test its public/preview route.
- Review Shopify shipping/delivery and payment configuration without changing it.
- Prepare a manual order/pickup/harvest tracking fallback for launch day.
- Obtain approval to publish products only after pricing, inventory, pickup/delivery rules and checkout text are confirmed.
- Build dedicated farm Supabase and event-driven automation after storefront checkout is stable, unless the owner explicitly moves those workflows into launch scope.

## Safety boundary

No products were published, no theme was published, no customer data was moved into Gardence, no payment or refund was made, and no live email or booking was triggered during this audit.


## Product activation — 2026-12-22

Owner explicitly approved activation of the egg and chicken listings. Both products were set to `ACTIVE` and published to the Shopify Online Store publication (`gid://shopify/Publication/388413128864`). Shopify returned no user errors for either status update or publication. A fresh product search confirmed both records are `ACTIVE`.

- Eggs: https://my8q-mk61zz-2e.myshopify.com/products/farm-fresh-eggs — Dozen $6.00, 18-Pack $10.00, inventory 10 each.
- Chicken deposit: https://my8q-mk61zz-2e.myshopify.com/products/whole-farm-raised-chicken-pre-order — $10.00 deposit, inventory 35; final price remains $6.99/lb as stated in the description.

Activation is verified at the Shopify product status and publication mutation level. A live customer checkout has not been completed, so payment, pickup/delivery availability, tax calculation, and confirmation emails remain to be tested. No test order or payment was created.


## Checkout configuration preflight — 2026-12-22

### Temporary test product
- Created `TEMPORARY CHECKOUT TEST — DO NOT PURCHASE` as a DRAFT product (GID `gid://shopify/Product/16076639994016`, handle `temporary-checkout-test-do-not-purchase`).
- Initial variant is $0.00, taxable, shipping-required, and inventory is untracked. The product remains unpublished and cannot be purchased.
- Publishing as UNLISTED at a temporary $1 price was not performed; explicit owner approval is still required because this exposes a purchasable item and changes its price/publication state.

### Fulfillment configuration facts retrieved
- Active farm location: `Twenty One Harvest Co. Farm Pickup` (GID `gid://shopify/Location/123530543264`).
- One delivery profile exists: `General profile` (GID `gid://shopify/DeliveryProfile/146195284128`).
- Egg variants are taxable, inventory-tracked, and marked `requiresShipping: true`.
- Chicken deposit variant is non-taxable, inventory-tracked, and marked `requiresShipping: false`.
- Store payment settings query returned no supported digital wallets. This does not establish which card/payment gateways are enabled; those must be checked in Shopify Admin or with a real checkout.

### Findings / risks
- Egg variants being marked as shipping-required means Shopify may present shipping/delivery choices unless the delivery profile and local pickup configuration explicitly constrain checkout. The actual customer-facing choices have not yet been verified.
- Chicken deposit has shipping disabled, consistent with farm-pickup-only intent.
- The general delivery profile and ZIP-specific local delivery rates/areas are not fully verified; the profile query schema did not provide a safe, unambiguous read of every nested delivery zone in this audit. No delivery settings were changed.
- Product pages were not accessible to the web inspection client, so public rendering and checkout availability remain unconfirmed despite ACTIVE status and Online Store publication.

### Next verification steps
1. Owner to approve publishing the temporary test item as UNLISTED at $1.00, or choose to perform a controlled real test purchase themselves.
2. Review Shopify Admin Settings > Shipping and delivery and Settings > Payments for active methods, egg pickup, local delivery ZIP coverage, chicken shipping exclusion and tax behavior.
3. Complete a controlled checkout only after the test item is unlisted and the checkout configuration is confirmed. No order, charge, refund or email was created during this preflight.


## Deeper Shopify pickup and delivery audit — 2026-12-22

### Current location
- Active location: `Twenty One Harvest Co. Farm Pickup` (Pahrump, NV 89048).
- `fulfillsOnlineOrders: true`; `shipsInventory: true`.
- Local pickup settings exist, but the instructions field is empty and pickup time is `TWENTY_FOUR_HOURS`.

### General delivery profile
- `General profile` is the default profile and contains the eggs, chicken deposit and temporary test product.
- `originLocationCount: 0`.
- `locationsWithoutRatesCount: 1`.
- `activeMethodDefinitionsCount: 0`.
- `zoneCountryCount: 0`.
- No profile location groups or delivery zones are configured in the returned profile data.

### Launch risk
- The default delivery profile currently reports no origin location, no active delivery methods and one location without rates. The eggs require shipping at the variant level. This strongly suggests checkout fulfillment options are not yet configured for the intended pickup/local-delivery model, but the actual checkout must be confirmed in Shopify Admin.
- Local pickup settings currently say 24 hours and have no customer instructions. This does not reflect the farm's intended appointment-based pickup process (weekday 11am–3pm; weekends 7am–6pm) and could confuse customers if shown by Shopify.
- No configuration was changed because delivery profiles, pickup instructions and fulfillment settings directly affect customer checkout and need merchant confirmation.

### Required merchant decisions before configuration
1. Confirm whether eggs should offer both farm pickup and local delivery to ZIP codes 89048 and 89060 at $5/order, with no shipping outside those areas.
2. Confirm whether the custom appointment scheduler is the only pickup-time selector, or whether Shopify's built-in pickup availability should also be shown.
3. Confirm the pickup instructions shown to customers (for example, that the customer must schedule a pickup after checkout); do not expose a street address in public checkout instructions unless the owner explicitly approves.
4. Chicken remains farm pickup only after harvest; no shipping method should be offered for the chicken deposit.

### Validation status
- CI for commit `7873bd7f4a44a2baddb542ce97f1413a45f22019` completed successfully.
- Vercel production deployment for that commit is `READY`.
- No test checkout, order, charge, refund, delivery-profile change or customer email was performed.


## Merchant fulfillment decisions — 2026-12-22

Owner confirmed:
- Eggs: farm pickup or $5 local delivery to ZIP codes 89048 and 89060 only; no shipping outside those ZIPs.
- Calendly is the sole intended pickup scheduling system; do not use Shopify's built-in pickup appointment selector.
- Checkout instructions should tell farm-pickup customers to schedule after payment, with details sent afterward.
- Customer egg order confirmation email drafted for owner approval; it has not been installed or sent.

### Calendly availability check
- Connected Calendly user: `hello@twentyoneharvestco.com`.
- Only listed event type: `30 Minute Meeting`, inactive, URL `https://calendly.com/hello-twentyoneharvestco/30min`.
- No active pickup event type is available. The existing inactive general meeting was not reactivated, and no new event was created. A dedicated short pickup event must be explicitly approved before creation/configuration.

### Next safe implementation boundary
- Shopify delivery profile currently has no origin location, no active delivery methods, and no zones. Do not enable checkout for the eggs until local delivery/pickup configuration is corrected and tested.
- Need build or configure delivery profile with the farm origin and ZIP-limited local delivery rates, preserving chicken as pickup-only. Shopify mutation should be validated with schema and performed only once full intended settings are known.
- Do not set customer-facing pickup instructions to an unavailable Calendly URL. After an active pickup event exists, add the approved post-payment scheduling CTA and confirmation email.


## Calendly egg pickup event created and tested — 2026-12-22

- Created and activated `Farm Pickup — Egg Orders` for the connected host `hello@twentyoneharvestco.com`.
- Scheduling URL: `https://calendly.com/hello-twentyoneharvestco/farm-pickup-egg-orders`.
- Duration: 5 minutes; start-time increment: 5 minutes; no buffers; event is free and active.
- Description tells customers to book only after completing payment and that pickup details will be provided in confirmation.
- Event-specific availability copied from the existing host schedule, preserving Monday–Friday 11:00 AM–3:00 PM, and adding Saturday/Sunday 7:00 AM–6:00 PM, America/Los_Angeles.
- Re-read event availability after update and called Calendly availability lookup for Dec 28, 2026–Jan 4, 2027. Calendly returned bookable five-minute slots on the configured days/hours. This verifies schedule availability only; it does not test a completed booking or calendar event creation.
- No physical address/location was added to the event, so private farm address is not exposed on the public booking page.
- Existing inactive `30 Minute Meeting` event was left unchanged.

### Remaining integration work
- Add the scheduling URL to the egg farm-pickup post-checkout path and approved customer confirmation email. Do not show it to local-delivery customers.
- Verify Shopify order metadata can pass the order number/customer email into Calendly, ideally through a required order-number question or booking form integration.
- Complete a controlled booking and confirm invitee/host notifications before enabling automatic emails.
- Owner still needs to approve the drafted egg confirmation email; it has not been sent or installed.


## Branded egg order confirmation email — 2026-12-22

- Added `emails/egg-order-confirmation.html`, a provider-neutral, responsive HTML email template matching the storefront palette: sage `#A0AE89`, warm cream `#F4EBDD`, deep olive `#4B593E`, terracotta `#B85F43`, and harvest green `#303D2B`.
- Uses Georgia serif headings/wordmark and email-safe inline styles, table layout, text-first content and a high-contrast scheduling CTA. Includes order summary, Calendly link placeholder, approved pickup hours, local delivery ZIP restriction and farm contact address.
- Dynamic tokens (`customer_first_name`, `order_number`, `order_items`, `order_total`, `calendly_pickup_link`) must be HTML-escaped and populated server-side. The email provider must conditionally show the pickup block only for farm-pickup orders and omit the Calendly link for delivery orders; current static template contains both explanatory sections.
- Added `scripts/test-egg-email-template.mjs` and npm script `test:egg-email-template` to assert palette, required fields, scheduling link placeholder, pickup hours, delivery ZIPs, contact details, table-based structure, and absence of scripts/remote background imagery.
- Template is a source artifact only: it is not installed in Shopify notifications, not connected to a sending provider, and no customer emails have been sent. The email copy has not yet been previewed in Gmail/Apple Mail/Outlook. A real test send is still required after a sender/provider is configured.


## Fulfillment-aware email rendering and sender readiness — 2026-12-22

- Owner confirmed that automated farm emails should use `hello@twentyoneharvestco.com` as the sender.
- Added `src/lib/egg-order-email.mjs`, a provider-neutral renderer that validates required order fields and fulfillment method, HTML-escapes customer/order values, requires an HTTPS Calendly URL on the official Calendly domain for farm-pickup orders, and renders exactly one fulfillment section.
- Updated `emails/egg-order-confirmation.html` with explicit conditional sections. Farm pickup emails include the scheduling CTA and hours but omit delivery text. Local-delivery emails include ZIP restrictions but omit all Calendly content.
- Extended `scripts/test-egg-email-template.mjs` to verify both rendering paths, escaping, and rejection of invalid fulfillment types or non-Calendly links. Existing npm script `test:egg-email-template` runs these checks.
- Sender readiness: `hello@twentyoneharvestco.com` is the approved From address, but no transactional email provider/API credentials or verified sending domain are configured in the storefront. A Hostinger Mail connection has been suggested for mailbox access; connecting a mailbox alone does not establish a secure Shopify webhook-triggered transactional sending integration. No test email or customer email was sent.
- The template/renderer remain provider-neutral and are not wired to Shopify notifications or live order events. Next step is selecting and configuring a transactional sending channel, verifying sender/domain authentication, then adding an idempotent paid-order trigger and sending a controlled test to the owner before enabling customer sends.


## Zoho sender verification — 2026-12-23

Read-only checks through the connected Zoho CRM integration:

- `ZohoCRM_getFromAddresses` confirms the configured primary sender is `hello@twentyoneharvestco.com` (user: Lisa Harbauer).
- `ZohoCRM_getCompose` confirms the default From and Reply-To addresses are both `hello@twentyoneharvestco.com`.
- `ZohoCRM_getEmailConfiguration` returned HTTP 204 (no CRM mailbox configuration details exposed).
- `ZohoCRM_getEmailRelays` returned HTTP 204 (no Zoho CRM email relay configured).
- `ZohoCRM_getEmailRelayMetadata` returned account capability metadata: relay supports MASS_MAIL, AUTOMATED, and INDIVIDUAL email types, but `domains` is empty. No verified relay domain is configured through this CRM relay feature.
- The CPaaS connector itself is not exposed as a callable sending tool in this workspace, so its separate configuration cannot be confirmed or used from here.

### Interpretation and safety
- The `hello@twentyoneharvestco.com` address is configured as the default sender within Zoho CRM. This is not proof that Zoho Mail mailbox access or Zoho CPaaS domain authentication is configured.
- No relay, domain, credentials, or sending settings were created or modified. No test or customer email was sent.
- Next: confirm CPaaS sender/domain setup in its own console or expose its API connector; then securely configure a transactional sender and send a test only to the owner. Do not place Zoho CRM mailbox SMTP credentials in the storefront.


## Latest release health and active product recheck — 2026-12-23

- GitHub Actions run for commit `9687d5b0ac6bddcd44cc3abde86f8d746dc4c76e` completed with conclusion `success`.
- Vercel production deployment `dpl_BSBKLQ63L9Jq9MieBe6xtrHCXzJ8` for the same commit is `READY`.
- Re-queried Shopify: Farm Fresh Eggs and Whole Farm-Raised Chicken — Pre-Order remain `ACTIVE`. Egg variants remain $6/dozen and $10/18-pack, taxable, inventory-tracked, and `requiresShipping: true`. Chicken deposit remains $10, non-taxable, inventory-tracked, and `requiresShipping: false`.
- Temporary checkout test product remains `DRAFT` at $0.00; it is not purchasable.
- No paid checkout or test booking has been performed. Current delivery profile remains without an origin location, active delivery methods or delivery zones, so egg fulfillment checkout still needs configuration and end-to-end testing.


## Owner-provided checkout screenshot and pickup-hours correction — 2026-12-28

- Owner confirmed Shopify shipping and delivery settings have been reviewed and are correct: farm pickup and local delivery rules are as intended. No Shopify delivery settings were changed during this follow-up.
- The Shopify Markets screen shown by owner is the Nevada market configuration, not the shipping-rate editor. Its inherited Shipping row displays `Not shipping`; this is a market-level inherited setting and does not by itself contradict the owner's confirmed shipping/delivery setup.
- Owner's temporary product preview screenshot shows a Shopify `Transaction failed` dialog stating checkout is temporarily unavailable due to technical problems. The product preview page is visible in a password-protected theme preview (`New Theme`, password protected). This is not a successful checkout test and does not prove the product's price or publication is the cause. Need inspect Shopify Payments/payment test mode and store checkout restrictions in Admin before retrying. No test order or charge was created.
- Calendly event `Farm Pickup — Egg Orders` weekend availability corrected from 7:00 AM–6:00 PM to 7:00 AM–5:00 PM Pacific. Weekdays remain 11:00 AM–3:00 PM. Re-read saved rules and queried availability for Dec 29, 2026–Jan 4, 2027; Calendly returned five-minute slots within the corrected window. No booking was created.
- Owner confirms Zoho Mail and Zoho Calendars are connected and believes Zoho can send the test email without Zoho CPaaS. Available Zoho connector currently exposes Zoho CRM `sendMail`, which is record-scoped and requires a CRM record ID; direct Zoho Mail send action is not exposed. Default From/Reply-To are `hello@twentyoneharvestco.com`. No test email was sent in this step because direct mailbox sending could not be verified and creating a new CRM contact solely to enable sendMail would add an unnecessary record. Next safe step: discover/use direct Zoho Mail send tool if it becomes available, or use an existing CRM record only with owner's recipient confirmation.


## Dedicated farm Supabase project created — 2026-12-28

- Owner approved creating a separate project in the existing `Harbauer Family` Supabase organization. The project cost quote was `$0/month` at creation time.
- Created project `Twenty One Harvest Co.` in `us-west-2` (Oregon), ref `wpgscokuviolczergsiu`, URL `https://wpgscokuviolczergsiu.supabase.co`.
- Project status verified `ACTIVE_HEALTHY`. Gardence Project and Gardence Staging were not modified.
- Applied existing migration `202612210001_pickup_booking_persistence.sql` to this dedicated farm project.
- Verified `farmstand.pickup_bookings` and `farmstand.pickup_slot_capacity` exist, and RPCs `create_or_get_egg_pickup_booking` and `transition_pickup_booking` exist.
- Checked Supabase security advisors: no lints returned. Verified `anon` and `authenticated` have no `USAGE` on schema `farmstand` (closed by default); no browser-facing grants were added.
- Project URL and publishable key are available from Supabase project settings. No secret/service-role key has been copied into GitHub, chat, or client code. No Zoho credentials have been stored yet.
- This is a foundation only: no capacity slots are seeded, no RLS/customer tables, no webhook or email callback deployed, and no production order workflow is active. Next work: provision a server-only credential path, create secure Zoho OAuth callback/token storage using server-side secrets, then verify sender and perform owner-only test email. Do not expose service-role credentials to browser code.


## Zoho Mail OAuth foundation — 2026-12-28

- Created and deployed Supabase Edge Function `zoho-mail-oauth` in the dedicated farm project (function status ACTIVE, version 1). Callback URL: `https://wpgscokuviolczergsiu.supabase.co/functions/v1/zoho-mail-oauth`.
- The function supports a start request (no `code`) that creates a 10-minute, one-use cryptographically random state and redirects to Zoho authorization, and a callback request that validates/consumes the state, exchanges the authorization code server-side, and persists the refresh token without returning it to the browser.
- Requested least-privilege scopes: `ZohoMail.messages.CREATE,ZohoMail.accounts.READ`. Zoho accounts base URL defaults to `https://accounts.zoho.com` (US data center); a configurable `ZOHO_ACCOUNTS_URL` is supported for other Zoho data centers.
- Added `public.zoho_oauth_states` and `public.zoho_mail_credentials` tables. RLS is enabled; all privileges are revoked from PUBLIC/anon/authenticated and granted only to service_role. Verified both tables deny anon/authenticated SELECT and permit service_role SELECT. The two Supabase security findings are informational “RLS enabled, no policy” notices, intentional because only service_role should access these records.
- Function is deliberately fail-closed until server-side secrets are configured. Required Edge Function secrets: `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, `ZOHO_REDIRECT_URI`. Optional `ZOHO_ACCOUNTS_URL` for non-US Zoho accounts. Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions automatically.
- Required redirect URI to register in the Zoho API Console: `https://wpgscokuviolczergsiu.supabase.co/functions/v1/zoho-mail-oauth`.
- Start authorization only after secrets are set by visiting the same callback URL with no query string. The function will redirect to Zoho consent. On successful consent it stores the refresh token server-side and shows a success page; it never displays the token.
- Validation completed: deployment reports ACTIVE; schema checks confirm the two tables and least-privilege grants. Live OAuth exchange and email send have NOT been tested because the client secret and redirect URI are not yet configured. No email has been sent. Do not share the client secret in chat or commit it to GitHub.
- Next owner action: set the three required secrets in Supabase Dashboard → Edge Functions → Secrets, then start the authorization URL. Once connected, implement a separate server-only email-send function and test only to the owner-approved address before customer sends are enabled.


## Zoho Mail consent completed and test sender deployed — 2026-12-29

- Owner completed Zoho consent. Verified one credential row exists in the dedicated farm DB with scope `ZohoMail.messages.CREATE,ZohoMail.accounts.READ`; refresh-token value was never selected or exposed in tool output.
- The browser screenshot showed the success HTML source as text, but the response confirms: “Authorization succeeded. The refresh credential was stored in the farm's private database.” This is a presentation/content-type issue only; authorization succeeded. No repeat consent is needed.
- Deployed Supabase Edge Function `zoho-mail-test`, ACTIVE version 2. It uses the stored refresh token server-side, refreshes an access token, looks up the configured Zoho Mail sender account, and sends one fixed branded test message only to a recipient held in server-side secret `ZOHO_TEST_RECIPIENT`. The function accepts POST only and requires `x-farm-test-secret` matching server-side `ZOHO_TEST_SECRET`; recipient, sender, subject and body cannot be supplied/overridden by caller. Tokens and message content are not logged.
- Required additional Edge Function secrets before test: `ZOHO_TEST_RECIPIENT` (owner-controlled destination email), `ZOHO_TEST_SECRET` (long random value generated by owner), and optional `ZOHO_MAIL_API_BASE` if account is not US data center (default `https://mail.zoho.com`). Existing `ZOHO_CLIENT_ID` and `ZOHO_CLIENT_SECRET` are reused. Default sender is `hello@twentyoneharvestco.com`.
- Test email has NOT been sent. The function is deployed but fail-closed until test recipient and test secret are configured. Zoho docs confirm GET `/api/accounts` for account lookup and POST `/api/accounts/{accountId}/messages` for send, using `Zoho-oauthtoken` authorization.
- Sources: Zoho Mail API getting started (https://www.zoho.com/mail/help/api/getting-started-with-api.html); Zoho Mail OAuth guide (https://www.zoho.com/mail/help/api/using-oauth-2.html).
- Security note: authorization code appeared in browser address bar screenshot; it is a one-time code and was exchanged successfully. Do not reuse or share the URL. Close the callback tab after use.


## Zoho Mail test sender readiness — 2026-12-29

- Verified the dedicated farm database contains exactly one Zoho OAuth credential record; credential value was not read or exposed.
- Verified deployed Edge Functions: `zoho-mail-oauth` ACTIVE and `zoho-mail-test` ACTIVE (version 4).
- Inspected the test function source. It requires POST with `x-farm-test-secret`, refreshes the Zoho access token server-side, resolves the configured `hello@twentyoneharvestco.com` account, and sends one fixed branded HTML test message to `ZOHO_TEST_RECIPIENT`. It does not accept arbitrary recipient, subject, or body fields.
- The owner reports that `ZOHO_TEST_RECIPIENT` and `ZOHO_TEST_SECRET` have been added. Supabase does not expose secret values for verification, so presence and correctness have not yet been independently confirmed.
- A live send has NOT yet been executed from this session because no Supabase Edge Function invocation action is exposed in the connected tools. Do not mark email delivery verified until the owner invokes the function once and confirms receipt.
- Owner test procedure: Supabase Dashboard → Edge Functions → `zoho-mail-test` → Test/Invoke. Method POST; header `x-farm-test-secret: [the value saved as ZOHO_TEST_SECRET]`; JSON body `{}`. The response should be HTTP 200 with `sent: true` and the approved test recipient. If the response is an error, share only the status and error code/message, never the secret or tokens. Then check inbox and spam for subject `Twenty One Harvest Co. — email connection test`.


## Zoho Mail delivery confirmed and Shopify paid-order intake foundation — 2026-12-29

- Owner confirmed receipt of the branded Zoho Mail test message and successful HTTP response from the `zoho-mail-test` Supabase Edge Function. Zoho Mail sending is now verified for the configured owner test recipient. No customer email has been sent.
- Created table `public.shopify_webhook_events` with unique Shopify event ID, shop/topic, minimized order payload, received/processed status and timestamp. RLS is enabled; anon/authenticated have no SELECT, service_role has INSERT. Security grants verified.
- Deployed Supabase Edge Function `shopify-order-paid` (ACTIVE, version 1) to receive Shopify `orders/paid` webhooks. It reads exact raw bytes, verifies Shopify HMAC-SHA256 using server secret `SHOPIFY_WEBHOOK_SECRET`, enforces the exact shop domain `my8q-mk61zz-2e.myshopify.com`, requires Shopify event ID, caps payload size, minimizes persisted order data, and uses event ID conflict handling for retry idempotency.
- Function is fail-closed until `SHOPIFY_WEBHOOK_SECRET` is configured. No webhook has been registered in Shopify, and no paid-order payload or customer data has been received. No order emails are triggered yet.
- Next owner action: add `SHOPIFY_WEBHOOK_SECRET` in Supabase Edge Function secrets using the app's Shopify webhook signing secret (Shopify app client secret associated with webhook HMAC, not an Admin API access token). Then register an `orders/paid` webhook to `https://wpgscokuviolczergsiu.supabase.co/functions/v1/shopify-order-paid` for the farm shop. Confirm webhook delivery using a controlled test order; do not use the temporary product for payment testing until Shopify checkout gateway is fully configured.
- Important remaining work before customer emails: classify paid line items by known farm product/variant IDs, create order-specific confirmation templates, idempotent outbox, delivery status/retry handling, and customer consent/recipient checks. Chicken deposit follow-up and harvest balance emails are separate workflows and not yet active.
- Function deployment and DB permission checks passed. Direct live HMAC delivery test was not possible because the Shopify webhook secret has not been provisioned and the webhook is not yet registered.


## Shopify paid-order webhook registration attempt — 2026-12-29

- Owner reports that `SHOPIFY_WEBHOOK_SECRET` has been added to the dedicated farm Supabase Edge Function secrets.
- Attempted to create the `ORDERS_PAID` webhook through Shopify Admin GraphQL with callback `https://wpgscokuviolczergsiu.supabase.co/functions/v1/shopify-order-paid`, JSON format, and minimal fields (id, email, financial_status, currency, total_price, line_items).
- The connected Shopify tool's safety policy blocked webhook creation because it routes store data to an external server. No webhook was created by this attempt. Do not bypass this restriction.
- Owner must register the webhook in Shopify Admin manually: Settings → Notifications → Webhooks → Create webhook; event/order paid; format JSON; URL above; API version current stable; save. Shopify signs webhook payloads using the app's webhook signing secret configured as `SHOPIFY_WEBHOOK_SECRET` in Supabase.
- After manual registration, send a controlled test delivery from Shopify's webhook UI if available. Verify function logs and confirm one event row appears in `public.shopify_webhook_events`; retry same event to confirm unique event ID idempotency. No real customer data should be used for a synthetic test.
- No customer emails are sent by the webhook function at this stage. It only validates and persists a minimized event. Classification and email outbox remain subsequent tasks.


## Shopify webhook delivery verified — 2026-12-29

- Queried `public.shopify_webhook_events` after owner sent a Shopify test notification.
- One event was received and persisted: shop `my8q-mk61zz-2e.myshopify.com`, topic `orders/paid`, event ID `4e08148f-3862-41f6-89a5-3ff074b2663d`, received at `2026-12-29 00:35:18 UTC`.
- Payload is Shopify's sample fixture: order ID `820982911946154508`, sample email `jon@example.com`, financial status `voided`. This is not a real paid order.
- Successful persistence confirms endpoint reachability, Shopify signature acceptance, expected shop/topic validation and database insert. No email was sent and no customer order was changed.
- Keep event in `received` status as a test fixture; do not process it into customer fulfillment. Next implement explicit eligibility guard (financial_status must be `paid` and product IDs/variant IDs must match known farm products) before any email automation. A controlled real order will be required to validate real checkout and customer workflows.


## Paid-order eligibility guard — 2026-12-29

- Updated `shopify-order-paid` Edge Function to version 3.
- Added exact farm product allowlist: Shopify product IDs `16059615412384` (eggs) and `16065346011296` (chicken deposit). Orders containing neither are marked ignored.
- Added financial status gate: only `paid` orders can be eligible. Unpaid/authorized/voided/refunded statuses are ignored. Shopify test fixtures are always ignored. Cancelled orders are ignored.
- Persisted minimized eligibility classification and Shopify test/cancellation flags alongside line items, while retaining HMAC, shop/topic, event ID, size and duplicate protections.
- Confirmed deployment reports ACTIVE version 3. Queried stored Shopify fixture and confirmed it remains a test/voided record in received state from the previous function version; it was not modified or processed. No email is triggered by this function.
- Live signature acceptance and new eligibility branches require a new Shopify test delivery / controlled paid farm order. The connected tools expose no Edge Function invoke action; no synthetic HMAC test was performed. The previous sample event remains non-production and should not be treated as a customer order.
- Next: create a dedicated idempotent email outbox and order classification workflow; require owner-approved real test order before sending any customer confirmation.


## Farm email outbox and order routing — 2026-12-29

- Added `public.farm_email_outbox` with unique dedupe key, Shopify event/order linkage, recipient, workflow kind, template key, minimized payload, status, attempt count, error code and sent timestamp.
- RLS enabled. PUBLIC/anon/authenticated privileges revoked; service_role granted. Verified anon and authenticated cannot SELECT and service_role can INSERT.
- Updated `shopify-order-paid` Edge Function to version 5. For HMAC-verified, non-test, non-cancelled, paid farm orders, it classifies exact farm product IDs and inserts one deduplicated held outbox item per applicable flow: eggs confirmation and/or chicken deposit confirmation. Mixed orders receive separate flow records. Event ID and order+workflow dedupe keys prevent duplicate outbox records on webhook retries.
- All outbox rows default to `held_for_workflow_setup`; no customer email is sent. This deliberate hold remains until customer-facing templates, pickup scheduling link generation, chicken options form and customer preference persistence are ready and approved.
- Validation: transactional SQL test inserted the same outbox dedupe key twice and observed exactly one row; transaction rolled back. Confirmed no test rows remain (outbox count 0), RLS/grants correct, Edge Function reports ACTIVE v5.
- Not validated: live paid-order webhook into the new outbox (requires controlled genuine paid order); Zoho delivery for customer templates; order form and pickup links. No customer emails sent.


## Chicken customer preference secure foundation — 2026-12-29

- Created `public.chicken_preference_tokens` for hashed, expiring, one-use customer form tokens linked to Shopify order IDs and customer email.
- Created `public.chicken_customer_preferences` for one preference record per Shopify order, storing structured JSONB for the final owner-approved fields.
- Both tables have RLS enabled; PUBLIC/anon/authenticated privileges revoked; service_role granted. Verified browser roles cannot SELECT and service_role can INSERT.
- Security advisor reports informational RLS-enabled/no-policy findings for these service-only tables. This is intentional: no browser role is granted access; a future public form Edge Function will validate the opaque token and access rows using service_role only.
- No customer form page or public submission endpoint has been deployed yet. No tokens or real customer data have been created. Existing outbox records remain held. Product IDs reconfirmed from Shopify: eggs `16059615412384`, chicken deposit `16065346011296`; both products are ACTIVE. Temporary test product remains UNLISTED and is not part of the allowlist.
- Next: finalize customer-facing preference questions with owner, then implement token issuance, one-use submission validation, customer confirmation and farm notification. Keep form inactive until fields and consent wording are approved.


## Chicken preference submission endpoint — 2026-12-29

- Deployed Edge Function `chicken-preferences` (ACTIVE v1) to the dedicated farm Supabase project. It accepts opaque 64-character hex tokens only; hashes tokens with SHA-256 before lookup; rejects expired or already-used tokens; exposes only a shortened order reference and fixed whole-chicken/pricing context on GET.
- POST accepts only pickup preference (`farm_pickup` or `contact_me`), optional notes up to 1,500 characters, and a required pricing acknowledgement. Processing is fixed to `whole_chicken`; customers cannot select cuts or portions. Data is stored in `chicken_customer_preferences` against the Shopify order and token is marked used.
- Verified deployed function is ACTIVE v1. Database check confirms both token and preference tables have RLS enabled and currently contain zero rows. No customer links have been issued, no preferences submitted, and no customer emails sent.
- Important limitation: endpoint is a private foundation only. It does not issue tokens, generate/send links, render a public form, or notify the farm. Submission/token consumption is not yet a single database transaction; before enabling customer use, replace this with an atomic database RPC that consumes the token and upserts preferences together, and add rate limiting / abuse controls. No live token flow test was possible because no valid token exists.
- Next owner decision: confirm whether pickup preference should offer only farm pickup vs. contact me, or include an additional option. Confirm whether the form should ask for any other specific information beyond whole chicken, notes, pickup preference and pricing acknowledgement. Keep customer form inactive until owner approves wording and fields.


## Chicken preference form owner decisions and atomic submission — 2026-12-29

- Owner confirmed whole chickens only; no cuts/portion choices.
- Owner chose not to ask customers to select pickup times/options in the preference form. Customer-facing copy should state: “We will contact you to arrange farm pickup after harvest.”
- Owner approved an optional notes field.
- Added `public.submit_chicken_preferences(text,text,boolean)` SECURITY DEFINER RPC with fixed safe search_path. It validates token hash, checks expiry and unused state under row lock, validates notes length and mandatory pricing acknowledgement, writes fixed `whole_chicken` and post-harvest pickup arrangement values, then consumes the token in the same transaction. Execute is revoked from PUBLIC/anon/authenticated and granted only to service_role.
- Updated `chicken-preferences` Edge Function to v2: GET returns fixed whole-chicken and pricing details plus post-harvest pickup wording; POST accepts optional notes and required pricing acknowledgement only, and delegates atomic persistence/token consumption to the RPC. No pickup-choice field is accepted.
- Verified function ACTIVE v2 and database tables remain empty with RLS enabled. No customer tokens or preferences exist; no email sent. A live valid-token submission test is still pending because token issuance and public form rendering have not yet been implemented.
- Next implementation: create safe token issuance integrated with paid chicken order processing, render a branded public HTML form (no database direct access), then test expiry, replay and submission using synthetic records before activating customer emails.


## Chicken preference form visual mockup and public page — 2026-12-29

- Generated a visual mockup for owner review using the approved sage (#A0AE89), deep olive (#4B593E), and warm cream palette. It is a design reference only; its decorative poultry artwork and sample order/quantity are not production data and must not be copied into a live customer form as real farm photography or customer values.
- Deployed `chicken-preferences` Edge Function v3 with a branded HTML GET page and POST form. GET validates the private token and shows a shortened order reference, whole-chicken-only details, post-harvest pickup wording, deposit/per-pound pricing, optional notes and mandatory pricing acknowledgement. POST calls the atomic database RPC; no browser access to database tables.
- Page response sets no-store, nosniff, no-referrer and restrictive CSP headers. Form does not offer cut/portion or pickup time selections.
- Deployment ACTIVE v3. No live customer link/token exists; no public customer data or email was used in testing. End-to-end valid-token form submission remains unverified until secure token issuance is implemented. Keep customer form unadvertised and do not send links yet.
- Next: create idempotent token issuance for chicken-paid orders and link into outbox payload. Add farm email notification after successful submission, with retry/outbox handling. Then test using synthetic order/token and remove test fixtures before enabling customers.


## Chicken packaging and size preferences added — 2026-12-29

- Owner approved packaging preference for the entire order only: frozen, fresh/chilled, or no preference. No per-bird mixed packaging choices.
- Owner approved size names and ranges: Family Roasters (7–8 lb) and Classic Roasters (5–6 lb). Customers may allocate their entire ordered quantity between the two sizes and may mark flexible on exact sizes.
- Added nullable `chicken_quantity` to preference tokens; token issuer must populate it from the verified Shopify chicken line-item quantity before issuing customer link.
- Expanded atomic `submit_chicken_preferences` RPC to validate allowed packaging choice, integer size quantities, exact sum equal to order quantity, required pricing acknowledgment, token expiry/unused state and notes length. Stores both size counts, flexibility, whole-order packaging preference, pickup-after-harvest instruction and notes in one transaction while consuming token.
- Updated `chicken-preferences` Edge Function to ACTIVE v4. Form includes whole-order packaging radio choice, Family/Classic quantity fields, flexible checkbox, optional notes, fixed pickup text, pricing acknowledgement. Server validates all values and exact quantity sum before calling RPC.
- Verified deployed function ACTIVE v4. Verified RPC execution is denied to anon/authenticated and allowed to service_role. No live customer token exists; GET/POST valid-token flow not yet tested. Token issuance is still required before customer use. No email sent.
- Owner should review the form preview before the workflow is enabled. The flexible checkbox currently records flexibility while still requiring an allocation of the ordered quantity across Family/Classic counts; this is a preference split, not a guarantee of exact weights or availability.


## Paid chicken order preference-link issuance — 2026-12-29

- Updated `shopify-order-paid` Edge Function to ACTIVE v6. For verified Shopify orders/paid containing the exact chicken product ID, it calculates chicken quantity from matching line items, rejects invalid quantities, derives a deterministic per-order opaque token using HMAC-SHA256 with the Shopify webhook secret, stores only its SHA-256 hash, and adds the preference URL and quantity to the held chicken outbox payload.
- Added a unique index on `chicken_preference_tokens.shopify_order_id` so retries cannot create multiple active tokens for one order. Deterministic token derivation lets webhook retries recreate the same URL without storing plaintext token. Token expires after 30 days; already-used token remains used on retry because insert uses conflict-ignore.
- Chicken outbox payload now includes `chicken_quantity` and `preference_url`; customer email remains held, not sent. Existing outbox records are not rewritten by duplicate inserts, so historical held rows may need replay/reconciliation before any send workflow.
- Validation: function reports ACTIVE v6. Synthetic SQL test exercised atomic submission with a 3-chicken order, fresh/chilled packaging, 1 Family Roaster, 2 Classic Roasters and flexible flag; stored preferences matched expected values and token was consumed. Test transaction rolled back. No synthetic records retained. RPC still denied to anon/authenticated and allowed to service_role.
- Limitations: no genuine Shopify paid order was generated for end-to-end webhook/token/form test. Token link is not yet mailed because outbox is held. Farm notification email and owner spreadsheet sync are not implemented. Before customer activation, test the webhook with Shopify's signed test event or a controlled genuine order and verify generated link opens/submits exactly once.


## Chicken product photo replacement — 2026-12-29

- Uploaded the merchant-approved cleaned white-feathered chicken photo to Shopify Files: `White Chickens in a Sunlit Coop.webp`, file ID `gid://shopify/MediaImage/71789622362272`.
- Attached it to product `gid://shopify/Product/16065346011296` with alt text: “White-feathered farm-raised chickens in a sunlit coop”. Shopify returned file status READY and no user errors.
- Reordered the new image to position 0, then removed the previous product-image association (`gid://shopify/MediaImage/71535745204384`) from the chicken product. The previous file remains in Shopify Files; it was not deleted.
- Verified by reading the product back from Shopify: featuredMedia is the new white-chicken image and the product media gallery contains exactly that one image, READY. Product title/status/price unchanged.
- No theme publication or other product changes were made.


## Zoho customer outbox sender — 2026-12-29

- Deployed Supabase Edge Function `farm-email-outbox-sender` (version 1) to the dedicated Twenty One Harvest Co. project `wpgscokuviolczergsiu`.
- Sender authenticates its POST request with a dedicated `FARM_MAIL_WORKER_SECRET` header, refreshes the existing Zoho OAuth token, resolves the configured sender account, and processes up to 10 queued outbox records per invocation.
- Uses a conditional status update (`queued` → `processing`) to claim rows and avoid two workers sending the same row concurrently. Successful messages are marked `sent`; Zoho failures are marked `failed` with a bounded error code. Customer addresses and tokens are never logged.
- Templates currently cover chicken deposit confirmation with the secure preference link and egg order acknowledgement. Mixed orders produce the separate egg and chicken messages already queued by the paid-order webhook.
- The worker is deployed but intentionally not activated by a scheduler. It cannot send until the dedicated `FARM_MAIL_WORKER_SECRET` is configured in Supabase Edge Function secrets and a controlled invocation is tested. No customer messages were sent during deployment. The outbox had zero records at inspection.
- Remaining validation: configure the worker secret, test unauthorized and authorized empty-queue invocation, then submit a Shopify test order and confirm exactly one customer email and `sent` status. Add scheduled invocation only after that test succeeds.


## Follow-up verification — 2026-12-29

- Re-queried Shopify Admin GraphQL using current Product.featuredMedia field (not deprecated featuredImage). Chicken product `gid://shopify/Product/16065346011296` is ACTIVE; featuredMedia is `gid://shopify/MediaImage/71789622362272`, alt text “White-feathered farm-raised chickens in a sunlit coop”; media status READY; only one media item is attached. This confirms the approved edited image replacement is live on the product record. A cached product-search snapshot may still show the previous CDN thumbnail; the current Admin GraphQL record is authoritative.
- Email sender review: `farm_email_outbox` status defaults to `held_for_workflow_setup`; no queued or held records were present at inspection. Sender remains deployed but no invocation/scheduled trigger was performed. The worker secret was reported added by the owner, but tool access does not expose secret values or provide an Edge Function invoke action. Do not claim authenticated delivery test completed. Next safe test requires one controlled internal invocation (unauthorized request should return 401; authorized empty-queue request should return 200 with processed=0), then a synthetic outbox record addressed only to an owner-controlled test mailbox before enabling customer delivery.


## Chicken preference → farm notification handoff — 2026-12-29

- Applied Supabase migration `202612290001_queue_farm_notification_on_chicken_preferences.sql` to the dedicated farm project. The existing `submit_chicken_preferences` RPC now persists the validated preference record and atomically inserts one internal farm-notification outbox record on first submission.
- Notification recipient is `hello@twentyoneharvestco.com`; payload includes Shopify order ID, customer email, and submitted preferences. Dedupe key is `farm-preferences:<order_id>`. Re-submission/upsert of an existing order does not create a second notification.
- Notification is explicitly created as `held_for_workflow_setup`, not queued. No customer or farm email is sent by this migration. The current sender does not yet support the `chicken_preferences_received_v1` template; release is blocked until that template and an owner-mailbox test are implemented.
- Validation: migration applied successfully; function definition read back and confirms notification insert. A negative RPC test with an invalid/unused token correctly raised `link_expired_or_already_used`; no preference or outbox row was created. Existing preference, token and outbox tables remained empty at the last baseline inspection.
- Remaining: implement internal-notification template in sender, run controlled test with synthetic preference token/order to owner inbox, confirm deduplication and sent state, then only enable scheduled sender after explicit workflow review.
