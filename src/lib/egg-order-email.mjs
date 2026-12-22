import { readFile } from 'node:fs/promises';

const REQUIRED_FIELDS = ['customer_first_name', 'order_number', 'order_items', 'order_total', 'fulfillment_method'];

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function renderConditionalBlocks(source, values) {
  return source.replace(/\{\{#if (farm_pickup|local_delivery)\}\}([\s\S]*?)\{\{\/if\}\}/g,
    (_match, key, body) => values[key] ? body : '');
}

export function renderEggOrderConfirmation(source, order) {
  for (const field of REQUIRED_FIELDS) {
    if (order[field] === undefined || order[field] === null || String(order[field]).trim() === '') {
      throw new TypeError(`Missing required email field: ${field}`);
    }
  }
  if (!['farm_pickup', 'local_delivery'].includes(order.fulfillment_method)) {
    throw new TypeError('Unsupported egg order fulfillment_method');
  }
  if (order.fulfillment_method === 'farm_pickup') {
    let link;
    try { link = new URL(order.calendly_pickup_link); } catch { throw new TypeError('A valid Calendly pickup link is required'); }
    if (link.protocol !== 'https:' || !['calendly.com', 'www.calendly.com'].includes(link.hostname)) {
      throw new TypeError('Pickup link must use the official Calendly HTTPS domain');
    }
  }

  const html = renderConditionalBlocks(source, {
    farm_pickup: order.fulfillment_method === 'farm_pickup',
    local_delivery: order.fulfillment_method === 'local_delivery',
  });
  const values = {
    customer_first_name: order.customer_first_name,
    order_number: order.order_number,
    order_items: order.order_items,
    order_total: order.order_total,
  };
  let rendered = html;
  for (const [key, value] of Object.entries(values)) {
    rendered = rendered.replaceAll(`{{ ${key} }}`, escapeHtml(value));
  }
  if (order.fulfillment_method === 'farm_pickup') {
    rendered = rendered.replaceAll('{{ calendly_pickup_link }}', escapeHtml(order.calendly_pickup_link));
  } else {
    rendered = rendered.replaceAll('{{ calendly_pickup_link }}', '');
  }
  if (/\{\{[^}]+\}\}/.test(rendered)) throw new Error('Unresolved email template placeholder');
  return rendered;
}

export async function renderEggOrderConfirmationFromFile(order) {
  const source = await readFile(new URL('../emails/egg-order-confirmation.html', import.meta.url), 'utf8');
  return renderEggOrderConfirmation(source, order);
}
