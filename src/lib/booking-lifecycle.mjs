const BOOKING_STATES = Object.freeze(['pending', 'confirmed', 'completed', 'cancelled']);
const ALLOWED_TRANSITIONS = Object.freeze({
  pending: Object.freeze(['confirmed', 'cancelled']),
  confirmed: Object.freeze(['completed', 'cancelled']),
  completed: Object.freeze([]),
  cancelled: Object.freeze([]),
});

/**
 * Stable logical key for one order fulfillment task.
 * A database must enforce a UNIQUE constraint on this value to make retries safe.
 */
export function createBookingIdempotencyKey({ orderId, fulfillmentTaskId }) {
  if (typeof orderId !== 'string' || !orderId.trim()
    || typeof fulfillmentTaskId !== 'string' || !fulfillmentTaskId.trim()) {
    throw new TypeError('orderId and fulfillmentTaskId are required strings.');
  }
  return `farm-pickup:${encodeURIComponent(orderId.trim())}:${encodeURIComponent(fulfillmentTaskId.trim())}`;
}

/**
 * Builds a validated booking record for an egg pickup.
 * This is a domain record only: it does not persist, reserve capacity, or notify.
 */
export function createPickupBooking({
  orderId,
  fulfillmentTaskId,
  product,
  date,
  startTime,
  idempotencyKey,
  createdAt,
}) {
  if (product !== 'eggs') {
    throw new TypeError('Only egg fulfillment can create an immediate pickup booking.');
  }
  if (typeof orderId !== 'string' || !orderId.trim()
    || typeof fulfillmentTaskId !== 'string' || !fulfillmentTaskId.trim()) {
    throw new TypeError('orderId and fulfillmentTaskId are required strings.');
  }
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)
    || Number.isNaN(Date.parse(`${date}T12:00:00Z`))
    || new Date(`${date}T12:00:00Z`).toISOString().slice(0, 10) !== date) {
    throw new TypeError('date must be a valid YYYY-MM-DD calendar date.');
  }
  if (typeof startTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
    throw new TypeError('startTime must use 24-hour HH:MM format.');
  }
  const expectedKey = createBookingIdempotencyKey({ orderId, fulfillmentTaskId });
  if (idempotencyKey !== expectedKey) {
    throw new TypeError('idempotencyKey must match the order and fulfillment task.');
  }
  if (typeof createdAt !== 'string' || Number.isNaN(Date.parse(createdAt))) {
    throw new TypeError('createdAt must be a valid timestamp string.');
  }

  return Object.freeze({
    orderId: orderId.trim(),
    fulfillmentTaskId: fulfillmentTaskId.trim(),
    product,
    date,
    startTime,
    idempotencyKey,
    status: 'pending',
    version: 1,
    createdAt: new Date(createdAt).toISOString(),
    updatedAt: new Date(createdAt).toISOString(),
    cancellationReason: null,
  });
}

/**
 * Applies an explicit lifecycle transition with optimistic version checking.
 * Persistence must compare-and-swap the version in a transaction.
 */
export function transitionPickupBooking(booking, { toStatus, expectedVersion, updatedAt, cancellationReason = null }) {
  if (!booking || typeof booking !== 'object' || !BOOKING_STATES.includes(booking.status)) {
    throw new TypeError('A valid pickup booking is required.');
  }
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    throw new TypeError('expectedVersion must be a positive whole number.');
  }
  if (booking.version !== expectedVersion) {
    return Object.freeze({ ok: false, reason: 'version-conflict', booking });
  }
  if (!ALLOWED_TRANSITIONS[booking.status].includes(toStatus)) {
    return Object.freeze({ ok: false, reason: 'invalid-transition', booking });
  }
  if (typeof updatedAt !== 'string' || Number.isNaN(Date.parse(updatedAt))) {
    throw new TypeError('updatedAt must be a valid timestamp string.');
  }
  if (toStatus === 'cancelled' && (typeof cancellationReason !== 'string' || !cancellationReason.trim())) {
    throw new TypeError('A cancellation reason is required.');
  }
  if (toStatus !== 'cancelled' && cancellationReason !== null) {
    throw new TypeError('cancellationReason is only valid when cancelling a booking.');
  }

  const next = Object.freeze({
    ...booking,
    status: toStatus,
    version: booking.version + 1,
    updatedAt: new Date(updatedAt).toISOString(),
    cancellationReason: toStatus === 'cancelled' ? cancellationReason.trim() : null,
  });
  return Object.freeze({ ok: true, reason: null, booking: next });
}
