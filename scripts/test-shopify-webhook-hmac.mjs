import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyShopifyWebhookHmac } from '../src/lib/shopify-webhook-hmac.mjs';

const secret = 'test-only-webhook-secret';
const rawBody = Buffer.from('{"id":123,"topic":"orders/create"}', 'utf8');
const signature = createHmac('sha256', secret).update(rawBody).digest('base64');

assert.equal(verifyShopifyWebhookHmac({ rawBody, signature, secret }), true,
  'valid HMAC over exact raw bytes is accepted');
assert.equal(verifyShopifyWebhookHmac({ rawBody: Buffer.from(rawBody), signature, secret }), true,
  'equivalent raw bytes are accepted');
assert.equal(verifyShopifyWebhookHmac({ rawBody: Buffer.from('{"id":123, "topic":"orders/create"}'), signature, secret }), false,
  'body changes, including whitespace, invalidate the signature');
assert.equal(verifyShopifyWebhookHmac({ rawBody, signature, secret: 'wrong-secret' }), false,
  'wrong shared secret is rejected');
assert.equal(verifyShopifyWebhookHmac({ rawBody, signature: 'not-base64!', secret }), false,
  'malformed signature is rejected');
assert.equal(verifyShopifyWebhookHmac({ rawBody, signature: Buffer.alloc(31).toString('base64'), secret }), false,
  'wrong digest length is rejected');
assert.equal(verifyShopifyWebhookHmac({ rawBody: '{"id":123}', signature, secret }), false,
  'string bodies are rejected so callers must preserve raw request bytes');
assert.equal(verifyShopifyWebhookHmac({ rawBody, signature, secret: '' }), false,
  'missing secret is rejected');

console.log('Shopify webhook HMAC tests passed.');
