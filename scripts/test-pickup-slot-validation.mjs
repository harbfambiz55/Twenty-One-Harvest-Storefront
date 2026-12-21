import assert from 'node:assert/strict';
import { validatePickupSlot } from '../src/lib/pickup-slot-validation.mjs';

assert.deepEqual(
  validatePickupSlot({ date: '2026-12-21', startTime: '11:00', durationMinutes: 4, remainingCapacity: 1 }),
  { valid: true, reason: null, date: '2026-12-21', startTime: '11:00', endTime: '11:04', timeZone: 'America/Los_Angeles' },
);
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '17:56', durationMinutes: 4, remainingCapacity: 1 }).valid, true);
assert.equal(validatePickupSlot({ date: '2026-12-21', startTime: '10:59', durationMinutes: 4, remainingCapacity: 1 }).reason, 'outside-pickup-hours');
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '17:57', durationMinutes: 4, remainingCapacity: 1 }).reason, 'outside-pickup-hours');
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '09:00', durationMinutes: 4, remainingCapacity: 0 }).reason, 'fully-booked');
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '09:00', durationMinutes: 4, remainingCapacity: 1, blackoutDates: ['2026-12-26'] }).reason, 'blackout-date');
assert.throws(() => validatePickupSlot({ date: '2026-02-30', startTime: '11:00', durationMinutes: 4, remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '11:00', remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '25:00', durationMinutes: 4, remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '11:00', durationMinutes: 5, remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '11:00', durationMinutes: 0, remainingCapacity: 1 }), TypeError);

console.log('Pickup slot validation tests passed: sub-five-minute duration, weekday/weekend boundaries, blackout, capacity, and invalid input.');
