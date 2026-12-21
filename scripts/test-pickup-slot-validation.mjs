import assert from 'node:assert/strict';
import { generatePickupStartTimes, getUSFederalHolidayDates, validatePickupSlot } from '../src/lib/pickup-slot-validation.mjs';

assert.deepEqual(
  validatePickupSlot({ date: '2026-12-21', startTime: '11:00', durationMinutes: 4, remainingCapacity: 1 }),
  { valid: true, reason: null, date: '2026-12-21', startTime: '11:00', endTime: '11:04', timeZone: 'America/Los_Angeles' },
);
assert.equal(validatePickupSlot({ date: '2026-12-26', startTime: '17:55', durationMinutes: 4, remainingCapacity: 1 }).valid, true);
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

// Federal holiday rules: fixed dates, observed weekends, and movable holidays.
assert.deepEqual(getUSFederalHolidayDates(2026), [
  '2026-01-01', '2026-01-19', '2026-02-16', '2026-05-25',
  '2026-06-19', '2026-07-03', '2026-09-07', '2026-10-12',
  '2026-11-11', '2026-11-26', '2026-12-25',
]);
assert.equal(getUSFederalHolidayDates(2027).includes('2027-06-18'), true); // Juneteenth observed Friday
assert.equal(getUSFederalHolidayDates(2028).includes('2028-12-25'), true);
assert.equal(getUSFederalHolidayDates(2027).includes('2027-12-31'), true); // New Year's Day 2028 observed
assert.equal(validatePickupSlot({ date: '2026-07-03', startTime: '11:00', durationMinutes: 4, remainingCapacity: 1 }).reason, 'blackout-date');
assert.equal(validatePickupSlot({ date: '2026-11-26', startTime: '11:00', durationMinutes: 4, remainingCapacity: 1 }).reason, 'blackout-date');
assert.deepEqual(generatePickupStartTimes({ date: '2026-07-03', durationMinutes: 4 }), []);
assert.throws(() => getUSFederalHolidayDates(1899), TypeError);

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

console.log('Pickup slot validation tests passed: federal holidays and observed dates, custom blackouts, sub-five-minute duration, five-minute intervals, operating-hour boundaries, capacity, and invalid input.');
