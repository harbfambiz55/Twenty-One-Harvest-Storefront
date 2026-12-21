import { FARM_PICKUP_HOURS } from './fulfillment-plan.mjs';

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function minutes(value) {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new TypeError('Time must use 24-hour HH:MM format.');
  }
  const [hours, mins] = value.split(':').map(Number);
  return hours * 60 + mins;
}

/**
 * Validates a proposed local farm-pickup appointment.
 * Pickup visits must be 1–4 minutes; capacity remains an explicit input.
 */
export function validatePickupSlot({ date, startTime, durationMinutes, remainingCapacity, blackoutDates = [] }) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new TypeError('Date must use YYYY-MM-DD format.');
  }
  const parsed = new Date(date + 'T12:00:00Z');
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new TypeError('Date must be a valid calendar date.');
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 4) {
    throw new TypeError('durationMinutes must be a whole number from 1 to 4.');
  }
  if (!Number.isInteger(remainingCapacity) || remainingCapacity < 0) {
    throw new TypeError('A non-negative whole-number remainingCapacity is required.');
  }
  if (!Array.isArray(blackoutDates) || blackoutDates.some((item) => typeof item !== 'string')) {
    throw new TypeError('blackoutDates must be an array of date strings.');
  }

  const weekday = DAY_KEYS[parsed.getUTCDay()];
  const hours = FARM_PICKUP_HOURS[weekday];
  const start = minutes(startTime);
  const end = start + durationMinutes;
  const open = minutes(hours.open);
  const close = minutes(hours.close);

  let reason = null;
  if (blackoutDates.includes(date)) reason = 'blackout-date';
  else if (start < open || end > close) reason = 'outside-pickup-hours';
  else if ((start - open) % 5 !== 0) reason = 'not-on-five-minute-interval';
  else if (remainingCapacity === 0) reason = 'fully-booked';

  return Object.freeze({
    valid: reason === null,
    reason,
    date,
    startTime,
    endTime: String(Math.floor(end / 60)).padStart(2, '0') + ':' + String(end % 60).padStart(2, '0'),
    timeZone: FARM_PICKUP_HOURS.timeZone,
  });
}


/**
 * Builds five-minute-aligned local start times for a date.
 * Capacity is intentionally not inferred; callers must check it at booking time.
 */
export function generatePickupStartTimes({ date, durationMinutes, blackoutDates = [] }) {
  if (!Array.isArray(blackoutDates) || blackoutDates.some((item) => typeof item !== 'string')) {
    throw new TypeError('blackoutDates must be an array of date strings.');
  }
  // Reuse validation to enforce the date and duration contract.
  const probe = validatePickupSlot({
    date,
    startTime: '00:00',
    durationMinutes,
    remainingCapacity: 1,
    blackoutDates,
  });
  if (probe.reason === 'blackout-date') return [];

  const parsed = new Date(date + 'T12:00:00Z');
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new TypeError('Date must be a valid calendar date.');
  }
  const weekday = DAY_KEYS[parsed.getUTCDay()];
  const hours = FARM_PICKUP_HOURS[weekday];
  const open = minutes(hours.open);
  const close = minutes(hours.close);
  const starts = [];
  for (let start = open; start + durationMinutes <= close; start += 5) {
    starts.push(String(Math.floor(start / 60)).padStart(2, '0') + ':' + String(start % 60).padStart(2, '0'));
  }
  return starts;
}
