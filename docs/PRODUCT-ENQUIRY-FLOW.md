# Farmstand product enquiry flow

Last updated: 2026-12-21  
Repository: `harbfambiz55/Twenty-One-Harvest-Storefront`

## Purpose

Give visitors a clear, product-specific way to ask the farm about availability and ordering without implying that draft Shopify products are available for checkout.

## Implemented behavior

- Each farmstand product card now has an **Enquire** link.
- The link opens the visitor's email application addressed to `hello@twentyoneharvestco.com`.
- The subject is prefilled with the product name (for example, `Farmstand enquiry: Farm Fresh Eggs`).
- The message is prefilled with the selected product and prompts the visitor for quantity/pack size, preferred pickup or delivery, and additional details.
- User-entered values are not collected or transmitted by the storefront; the visitor reviews and sends the email from their own email client.
- The link is product-specific and does not add items to a cart or imply a confirmed order.

## Fulfillment information remains unchanged

- Eggs: farm pickup or local delivery to ZIP codes 89048 and 89060 for $5 per order.
- Whole chicken: farm pickup only; $10 deposit and $6.99/lb final price at harvest.
- Visitors are asked to confirm current availability and ordering steps with the farm.

## Safety boundaries

- Shopify products remain drafts. No product status, price, inventory, delivery setting, pickup setting, or theme publication was changed.
- This is an enquiry path, not checkout or a pickup booking system.
- No pickup time is promised or reserved by sending an enquiry.

## Verification

- Source inspection confirms both product cards use the shared product-specific email helper.
- Source inspection confirms the email subject includes the product name and the body contains quantity/pack-size and fulfillment prompts.
- `scripts/verify-storefront-assets.mjs` now checks for the enquiry helper, the farm email recipient, and both detail prompts as part of `npm run test:assets`.
- The automated script has not been executed in a repository shell in this session. Vercel deployment and browser-level testing are also pending because the deployment API quota previously blocked new builds. Do not mark the hosted experience as verified until the quota clears and desktop/mobile interaction is checked.
