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
