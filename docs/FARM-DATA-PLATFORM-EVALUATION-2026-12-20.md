# Farm data platform options — December 2026

## Purpose

Evaluate whether the existing Shopify or Zoho connections can provide a usable, separately accessible data store for Twenty One Harvest Co. without changing Gardence infrastructure or adding paid infrastructure.

## Findings verified in the connected environment

### Shopify

- The connected Shopify account is the Twenty One Harvest Co. store.
- Shopify Admin is already a usable login and operational data interface for store records such as products, variants, inventory, customers, orders, and fulfillment.
- Shopify's Admin API is available through the connected integration for supported read operations. This is an application-managed commerce data store, not a general-purpose SQL database that the farm can independently administer.
- Shopify metafields and metaobjects can hold structured custom data associated with Shopify resources, but should not be treated as a replacement for a relational operational database or a full farm-management backend.
- The store currently has draft products and should remain unpublished until explicitly approved.

### Zoho

- The connected Zoho integration is **Zoho CRM**, not Zoho Creator or Zoho's standalone database products.
- The available CRM tools expose standard and custom modules, record CRUD, search/query, and CRM workflows. This makes Zoho CRM useful for customer, lead, account, and sales-pipeline records.
- Zoho CRM is not evidence that Zoho Creator or Zoho DataPrep/Analytics/other database products are provisioned or included in the user's account.
- No Zoho Creator app, Creator database, or independent Zoho database login has been verified from the connected environment.

## Recommendation

Use Shopify as the source of truth for storefront commerce records. Consider Zoho CRM only for customer relationship management and follow-up if the existing account and plan support the needed modules. Do not store booking capacity, pickup reservations, animal/harvest records, production batches, or farm operations as improvised Shopify metafields or CRM records without a deliberate schema and access-control design.

A dedicated farm operations database remains the cleaner architecture for booking capacity and operational records. The prior Supabase attempt was blocked by the Gardence organization's two-active-project free-tier limit; Gardence projects must remain untouched. Before choosing Zoho Creator or another provider, verify its plan, account access, API access, export/backup options, permissions, and total cost.

## Security and integration requirements

- Keep Shopify order/payment data authoritative in Shopify.
- Do not copy payment details or unnecessary customer personal data into another system.
- Use server-to-server credentials only; never expose Admin API tokens in browser code.
- Verify Shopify webhook HMAC against the exact raw request body before parsing.
- Enforce idempotency for webhook processing and booking creation.
- Separate customer-visible booking actions from staff-only operational records.
- Define retention, backup/export, role access, and audit history before storing sensitive customer or farm records.

## Scope and status

This is an architecture evaluation only. No Zoho records, Shopify records, plans, billing, database projects, themes, products, or publication states were changed. No new database has been provisioned. The connected Zoho product was verified as CRM; Zoho Creator access remains unverified.
