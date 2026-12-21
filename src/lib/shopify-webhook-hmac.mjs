import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Verify Shopify's base64-encoded HMAC-SHA256 webhook signature against the
 * exact, unparsed request body. Call before parsing JSON or trusting headers.
 *
 * This verifies message integrity/authenticity only; callers must still
 * validate topic, shop, resource identity, replay/idempotency, and business rules.
 */
export function verifyShopifyWebhookHmac({ rawBody, signature, secret }) {
  if (!(Buffer.isBuffer(rawBody) || rawBody instanceof Uint8Array)) return false;
  if (typeof signature !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(signature)) return false;
  if (typeof secret !== 'string' || secret.length === 0) return false;

  const supplied = Buffer.from(signature, 'base64');
  // Reject permissive/non-canonical base64 decodings and wrong digest lengths.
  if (supplied.length !== 32 || supplied.toString('base64') !== signature) return false;

  const expected = createHmac('sha256', secret).update(rawBody).digest();
  return timingSafeEqual(supplied, expected);
}
