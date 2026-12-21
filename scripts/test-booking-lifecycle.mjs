import assert from 'node:assert/strict';
import {
  createBookingIdempotencyKey,
  createPickupBooking,
  transitionPickupBooking,
} from '../src/lib/booking-lifecycle.mjs';

const identity = { orderId: 'gid://shopify/Order/123', fulfillmentTaskId: 'eggs-123' };
const key = createBookingIdempotencyKey(identity);
assert.equal(key, 'farm-pickup:gid%3A%2F%2Fshopify%2FOrder%2F123:eggs-123');
assert.equal(createBookingIdempotencyKey(identity), key);
assert.throws(() => createBookingIdempotencyKey({ orderId: '', fulfillmentTaskId: 'eggs-123' }), TypeError);

const booking = createPickupBooking({
  ...identity,
  product: 'eggs',
  date: '2026-12-22',
  startTime: '11:00',
  idempotencyKey: key,
  createdAt: '2026-12-20T18:00:00-08:00',
});
assert.equal(booking.status, 'pending');
assert.equal(booking.version, 1);
assert.equal(booking.createdAt, '2026-12-21T02:00:00.000Z');
assert.equal(booking.idempotencyKey, key);
assert.throws(() => createPickupBooking({
  ...identity, product: 'chicken', date: '2026-12-22', startTime: '11:00',
  idempotencyKey: key, createdAt: '2026-12-20T18:00:00-08:00',
}), TypeError);
assert.throws(() => createPickupBooking({
  ...identity, product: 'eggs', date: '2026-02-30', startTime: '11:00',
  idempotencyKey: key, createdAt: '2026-12-20T18:00:00-08:00',
}), TypeError);
assert.throws(() => createPickupBooking({
  ...identity, product: 'eggs', date: '2026-12-22', startTime: '25:00',
  idempotencyKey: key, createdAt: '2026-12-20T18:00:00-08:00',
}), TypeError);
assert.throws(() => createPickupBooking({
  ...identity, product: 'eggs', date: '2026-12-22', startTime: '11:00',
  idempotencyKey: 'wrong-key', createdAt: '2026-12-20T18:00:00-08:00',
}), TypeError);

const confirmed = transitionPickupBooking(booking, {
  toStatus: 'confirmed', expectedVersion: 1, updatedAt: '2026-12-21T02:05:00Z',
});
assert.equal(confirmed.ok, true);
assert.equal(confirmed.booking.status, 'confirmed');
assert.equal(confirmed.booking.version, 2);
assert.equal(booking.status, 'pending'); // immutable original

const conflict = transitionPickupBooking(confirmed.booking, {
  toStatus: 'completed', expectedVersion: 1, updatedAt: '2026-12-21T02:06:00Z',
});
assert.deepEqual({ ok: conflict.ok, reason: conflict.reason }, { ok: false, reason: 'version-conflict' });

const completed = transitionPickupBooking(confirmed.booking, {
  toStatus: 'completed', expectedVersion: 2, updatedAt: '2026-12-21T02:07:00Z',
});
assert.equal(completed.booking.status, 'completed');
assert.equal(transitionPickupBooking(completed.booking, {
  toStatus: 'cancelled', expectedVersion: 3, updatedAt: '2026-12-21T02:08:00Z', cancellationReason: 'too late',
}).reason, 'invalid-transition');

const cancelled = transitionPickupBooking(booking, {
  toStatus: 'cancelled', expectedVersion: 1, updatedAt: '2026-12-21T02:05:00Z',
  cancellationReason: 'Customer requested cancellation',
});
assert.equal(cancelled.booking.status, 'cancelled');
assert.equal(cancelled.booking.cancellationReason, 'Customer requested cancellation');
assert.throws(() => transitionPickupBooking(booking, {
  toStatus: 'cancelled', expectedVersion: 1, updatedAt: '2026-12-21T02:05:00Z',
}), TypeError);

console.log('Booking lifecycle tests passed: stable order/task identity, egg-only eligibility, validated booking records, immutable transitions, terminal states, and optimistic version conflicts.');
