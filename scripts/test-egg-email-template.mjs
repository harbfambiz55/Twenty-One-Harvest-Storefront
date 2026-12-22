import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderEggOrderConfirmation } from '../src/lib/egg-order-email.mjs';

const template = readFileSync(new URL('../emails/egg-order-confirmation.html', import.meta.url), 'utf8');
const required = [
  '#F4EBDD', '#A0AE89', '#4B593E', '#B85F43',
  '{{ customer_first_name }}', '{{ order_number }}', '{{ order_items }}',
  '{{ order_total }}', '{{ calendly_pickup_link }}',
  'Schedule your farm pickup', '89048 and 89060',
  'Monday–Friday: 11:00 AM–3:00 PM',
  'Saturday–Sunday: 7:00 AM–6:00 PM',
  'hello@twentyoneharvestco.com',
  'role="presentation"', 'lang="en"', 'viewport'
];
for (const value of required) assert.ok(template.includes(value), `Missing email template requirement: ${value}`);
assert.ok(!/https?:\/\/(?!calendly\.com)/i.test(template.replace('{{ calendly_pickup_link }}', '')), 'Unexpected hard-coded external link');
assert.ok(!/background-image|<script\b/i.test(template), 'Email must not contain scripts or remote background images');

const baseOrder = {
  customer_first_name: '<Alex & Co>',
  order_number: '#1042',
  order_items: '18-pack',
  order_total: '$10.00',
  fulfillment_method: 'farm_pickup',
  calendly_pickup_link: 'https://calendly.com/hello-twentyoneharvestco/farm-pickup-egg-orders'
};
const pickupEmail = renderEggOrderConfirmation(template, baseOrder);
assert.ok(pickupEmail.includes('&lt;Alex &amp; Co&gt;'), 'Customer values must be HTML-escaped');
assert.ok(pickupEmail.includes('Schedule your farm pickup'), 'Pickup email must include scheduling CTA');
assert.ok(pickupEmail.includes(baseOrder.calendly_pickup_link), 'Pickup email must include Calendly URL');
assert.ok(!pickupEmail.includes('If you selected local delivery'), 'Pickup email must omit delivery-only copy');

const deliveryEmail = renderEggOrderConfirmation(template, {
  ...baseOrder, fulfillment_method: 'local_delivery', calendly_pickup_link: undefined
});
assert.ok(deliveryEmail.includes('89048 and 89060'), 'Delivery email must retain ZIP restrictions');
assert.ok(!deliveryEmail.includes('Schedule your farm pickup'), 'Delivery email must omit pickup CTA');
assert.ok(!deliveryEmail.includes('calendly.com'), 'Delivery email must not contain Calendly link');
assert.ok(!deliveryEmail.includes('If you selected farm pickup'), 'Delivery email must omit pickup-only copy');
assert.throws(() => renderEggOrderConfirmation(template, {
  ...baseOrder, calendly_pickup_link: 'https://evil.example/fake'
}), /official Calendly/);
assert.throws(() => renderEggOrderConfirmation(template, {
  ...baseOrder, fulfillment_method: 'unknown'
}), /Unsupported egg order/);

console.log('Branded egg confirmation template and fulfillment rendering checks passed.');
