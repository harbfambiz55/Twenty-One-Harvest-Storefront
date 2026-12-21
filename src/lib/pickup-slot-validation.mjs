import { FARM_PICKUP_HOURS } from './fulfillment-plan.mjs';

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function minutes(value) {
  if (typeof value !== 'string' || !/^([01]\\d|2[0-3]):[0-5]\\d$/.test(value)) {
    throw new TypeError('Time must use 24-hour HH:MM format.');
  }
  const [hours, mins] = value.split(':').map(Number);
  return hours * 60 + mins;
}

function isoDate(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
}

function nthWeekdayOfMonth(year, month, weekday, occurrence) {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return 1 + ((weekday - firstWeekday + 7) % 7) + (occurrence - 1) * 7;
}

function lastWeekdayOfMonth(year, month, weekday) {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lastWeekday = new Date(Date.UTC(year, month - 1, lastDay)).getUTCDay();
  return lastDay - ((lastWeekday - weekday + 7) % 7);
}

function observedDate(date) {
  const weekday = new Date(date + 'T12:00:00Z').getUTCDay();
  if (weekday === 6) return isoDateFromOffset(date, -1);
  if (weekday === 0) return isoDateFromOffset(date, 1);
  return date;
}

function isoDateFromOffset(date, offsetDays) {
  const value = new Date(date + 'T12:00:00Z');
  value.setUTCDate(value.getUTCDate() + offsetDays);
  return value.toISOString().slice(0, 10);
}

/**
 * Returns U.S. federal public-holiday dates observed within the requested
 * calendar year, including weekend-observed dates that fall across year-end.
 * State/local holidays and one-off presidential closures are not included.
 */
export function getUSFederalHolidayDates(year) {
  if (!Number.isInteger(year) || year < 1900 || year > 9998) {
    throw new TypeError('year must be a whole number between 1900 and 9998.');
  }
  const dates = new Set();
  for (let holidayYear = year - 1; holidayYear <= year + 1; holidayYear += 1) {
    const fixed = [
      [1, 1], [6, 19], [7, 4], [11, 11], [12, 25],
    ];
    const actualDates = [
      ...fixed.map(([month, day]) => isoDate(holidayYear, month, day)),
      isoDate(holidayYear, 1, nthWeekdayOfMonth(holidayYear, 1, 1, 3)),
      isoDate(holidayYear, 2, nthWeekdayOfMonth(holidayYear, 2, 1, 3)),
      isoDate(holidayYear, 5, lastWeekdayOfMonth(holidayYear, 5, 1)),
      isoDate(holidayYear, 9, nthWeekdayOfMonth(holidayYear, 9, 1, 1)),
      isoDate(holidayYear, 10, nthWeekdayOfMonth(holidayYear, 10, 1, 2)),
      isoDate(holidayYear, 11, nthWeekdayOfMonth(holidayYear, 11, 4, 4)),
    ];
    for (const date of actualDates) {
      const observed = observedDate(date);
      if (observed.startsWith(String(year))) dates.add(observed);
    }
  }
  return [...dates].sort();
}

/**
 * Validates a proposed local farm-pickup appointment.
 * Pickup visits must be 1–4 minutes; capacity remains an explicit input.
 */
export function validatePickupSlot({ date, startTime, durationMinutes, remainingCapacity, blackoutDates = [] }) {
  if (typeof date !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) {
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
  const federalHoliday = getUSFederalHolidayDates(parsed.getUTCFullYear()).includes(date);

  let reason = null;
  if (federalHoliday || blackoutDates.includes(date)) reason = 'blackout-date';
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
  const parsed = new Date(date + 'T12:00:00Z');
  if (typeof date !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)
    || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new TypeError('Date must be a valid YYYY-MM-DD calendar date.');
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 4) {
    throw new TypeError('durationMinutes must be a whole number from 1 to 4.');
  }
  if (getUSFederalHolidayDates(parsed.getUTCFullYear()).includes(date) || blackoutDates.includes(date)) return [];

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
