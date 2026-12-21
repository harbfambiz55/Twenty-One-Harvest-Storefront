import assert from 'node:assert/strict';
import { FARM_PICKUP_HOURS, buildFulfillmentPlan } from '../src/lib/fulfillment-plan.mjs';

assert.equal(FARM_PICKUP_HOURS.timeZone, 'America/Los_Angeles');
for (const day of ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']) {
  assert.deepEqual(FARM_PICKUP_HOURS[day], { open: '11:00', close: '15:00' });
}
for (const day of ['saturday', 'sunday']) {
  assert.deepEqual(FARM_PICKUP_HOURS[day], { open: '07:00', close: '18:00' });
}

const eggs = buildFulfillmentPlan([{ product: 'eggs', quantity: 2 }]);
assert.equal(eggs.orderType, 'eggs');
assert.equal(eggs.tasks[0].booking, 'schedule-after-checkout');
assert.deepEqual(eggs.tasks[0].methods, ['farm-pickup', 'local-delivery']);

const chicken = buildFulfillmentPlan([{ product: 'chicken', quantity: 3 }]);
assert.equal(chicken.orderType, 'chicken');
assert.equal(chicken.tasks[0].stage, 'post-harvest-weigh-in');
assert.deepEqual(chicken.tasks[0].methods, ['farm-pickup']);

const mixed = buildFulfillmentPlan([
  { product: 'eggs', quantity: 1 },
  { product: 'chicken', quantity: 2 },
  { product: 'eggs', quantity: 2 },
]);
assert.equal(mixed.orderType, 'mixed');
assert.equal(mixed.requiresSeparateFulfillment, true);
assert.equal(mixed.tasks.length, 2);
assert.equal(mixed.tasks[0].quantity, 3);
assert.equal(mixed.tasks[0].booking, 'schedule-after-checkout');
assert.equal(mixed.tasks[1].quantity, 2);
assert.equal(mixed.tasks[1].booking, 'schedule-after-harvest-and-weigh-in');
assert.match(mixed.customerMessage, /separate fulfillment steps/);

assert.throws(() => buildFulfillmentPlan([]), TypeError);
assert.throws(() => buildFulfillmentPlan([{ product: 'unknown', quantity: 1 }]), TypeError);
assert.throws(() => buildFulfillmentPlan([{ product: 'eggs', quantity: 0 }]), TypeError);
assert.throws(() => buildFulfillmentPlan([{ product: 'chicken', quantity: 1.5 }]), TypeError);

console.log('Fulfillment plan tests passed: eggs, chicken, mixed orders, aggregation, and invalid input.');
