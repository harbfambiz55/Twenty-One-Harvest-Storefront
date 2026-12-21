/**
 * Farmstand fulfillment rules.
 * This module plans fulfillment only; it never creates orders or bookings.
 */

export const FARM_PICKUP_HOURS = Object.freeze({
  timeZone: 'America/Los_Angeles',
  monday: Object.freeze({ open: '11:00', close: '15:00' }),
  tuesday: Object.freeze({ open: '11:00', close: '15:00' }),
  wednesday: Object.freeze({ open: '11:00', close: '15:00' }),
  thursday: Object.freeze({ open: '11:00', close: '15:00' }),
  friday: Object.freeze({ open: '11:00', close: '15:00' }),
  saturday: Object.freeze({ open: '07:00', close: '18:00' }),
  sunday: Object.freeze({ open: '07:00', close: '18:00' }),
});

export const PRODUCT_FULFILLMENT = Object.freeze({
  eggs: Object.freeze({ method: 'farm-pickup-or-local-delivery', stage: 'ready-to-schedule' }),
  chicken: Object.freeze({ method: 'farm-pickup-only', stage: 'post-harvest-weigh-in' }),
});

export function buildFulfillmentPlan(lines) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new TypeError('At least one recognized order line is required.');
  }

  const quantities = { eggs: 0, chicken: 0 };
  for (const line of lines) {
    if (!line || !Object.hasOwn(PRODUCT_FULFILLMENT, line.product) ||
        !Number.isInteger(line.quantity) || line.quantity < 1) {
      throw new TypeError('Each line must have a recognized product and a positive whole-number quantity.');
    }
    quantities[line.product] += line.quantity;
  }

  const tasks = [];
  if (quantities.eggs > 0) {
    tasks.push({
      product: 'eggs',
      quantity: quantities.eggs,
      stage: 'ready-to-schedule',
      booking: 'schedule-after-checkout',
      methods: ['farm-pickup', 'local-delivery'],
    });
  }
  if (quantities.chicken > 0) {
    tasks.push({
      product: 'chicken',
      quantity: quantities.chicken,
      stage: 'post-harvest-weigh-in',
      booking: 'schedule-after-harvest-and-weigh-in',
      methods: ['farm-pickup'],
    });
  }

  return Object.freeze({
    orderType: tasks.length === 2 ? 'mixed' : tasks[0].product,
    tasks: Object.freeze(tasks.map((task) => Object.freeze(task))),
    requiresSeparateFulfillment: tasks.length === 2,
    customerMessage: tasks.length === 2
      ? 'Your eggs and chicken have separate fulfillment steps. Schedule eggs after checkout; the farm will contact you to arrange chicken pickup after harvest and weighing.'
      : tasks[0].product === 'eggs'
        ? 'Schedule egg pickup after checkout, or confirm local delivery arrangements with the farm.'
        : 'The farm will contact you to arrange chicken pickup after harvest and weighing.',
  });
}
