import assert from 'node:assert/strict';
import { generatePickupStartTimes, validatePickupSlot } from '../src/lib/pickup-slot-validation.mjs';

assert.deepEqual(
  validatePickupSlot({ date: '2026-12-21', startTime: '11:00', durationMinutes: 4, remainingCapacity: 1 }),
  { valid: true, reason: null, date: '2026-12-21', startTime: '11:00', endTime: '11:04', timeZone: 'America/Los_Angeles' },
);
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '17:56', durationMinutes: 4, remainingCapacity: 1 }).valid, true);
assert.equal(validatePickupSlot({ date: '2026-12-21', startTime: '10:59', durationMinutes: 4, remainingCapacity: 1 }).reason, 'outside-pickup-hours');
assert.equal(validatePickupSlot({ date: '2026-12-21', startTime: '11:02', durationMinutes: 4, remainingCapacity: 1 }).reason, 'not-on-five-minute-interval');
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '17:57', durationMinutes: 4, remainingCapacity: 1 }).reason, 'outside-pickup-hours');
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '09:00', durationMinutes: 4, remainingCapacity: 0 }).reason, 'fully-booked');
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '09:00', durationMinutes: 4, remainingCapacity: 1, blackoutDates: ['2026-12-26'] }).reason, 'blackout-date');
assert.throws(() => validatePickupSlot({ date: '2026-02-30', startTime: '11:00', durationMinutes: 4, remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '11:00', remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '25:00', durationMinutes: 4, remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '11:00', durationMinutes: 5, remainingCapacity: 1 }), TypeError);
assert.throws(() => validatePickupSlot({ date: '2026-12-21', startTime: '11:00', durationMinutes: 0, remainingCapacity: 1 }), TypeError);

const weekdayStarts = generatePickupStartTimes({ date: '2026-12-21', durationMinutes: 4 });
assert.equal(weekdayStarts.length, 48);
assert.equal(weekdayStarts[0], '11:00');
assert.equal(weekdayStarts.at(-1), '14:55');
assert.ok(weekdayStarts.every((time) => Number(time.slice(3)) % 5 === 0));
const weekendStarts = generatePickupStartTimes({ date: '2026-12-26', durationMinutes: 4 });
assert.equal(weekendStarts.length, 132);
assert.equal(weekendStarts[0], '07:00');
assert.equal(weekendStarts.at(-1), '17:55');
assert.deepEqual(generatePickupStartTimes({ date: '2026-12-26', durationMinutes: 4, blackoutDates: ['2026-12-26'] }), []);
assert.throws(() => generatePickupStartTimes({ date: '2026-12-26', durationMinutes: 5 }), TypeError);

console.log('Pickup slot validation tests passed: sub-five-minute duration, five-minute start intervals, weekday/weekend boundaries, blackout, capacity, and invalid input.');
