import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
console.log('Branded egg confirmation template checks passed.');
