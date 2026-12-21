import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required for PostgreSQL integration tests.');

const migration = await readFile(
  new URL('../supabase/migrations/202612210001_pickup_booking_persistence.sql', import.meta.url),
  'utf8',
);
const admin = new Client({ connectionString });
await admin.connect();

const clients = [];
try {
  await admin.query(migration);
  const date = '2099-06-15';
  const time = '11:00:00';
  await admin.query(
    'insert into farmstand.pickup_slot_capacity (pickup_date, start_time, capacity) values ($1, $2, 1)',
    [date, time],
  );

  const callBooking = async (orderId, taskId, slotDate = date, slotTime = time) => {
    const client = new Client({ connectionString });
    clients.push(client);
    await client.connect();
    const key = `farm-pickup:${encodeURIComponent(orderId)}:${encodeURIComponent(taskId)}`;
    const result = await client.query(
      'select * from farmstand.create_or_get_egg_pickup_booking($1, $2, $3, $4, $5)',
      [orderId, taskId, slotDate, slotTime, key],
    );
    return result.rows[0];
  };

  // Concurrent retries for one order/task must resolve to one persisted row.
  const sameRetry = await Promise.all([
    callBooking('order-same', 'eggs-same'),
    callBooking('order-same', 'eggs-same'),
  ]);
  assert.equal(sameRetry[0].id, sameRetry[1].id, 'same-key concurrent retries return one booking');
  assert.equal(
    Number((await admin.query(
      'select count(*)::int as count from farmstand.pickup_bookings where order_id = $1',
      ['order-same'],
    )).rows[0].count),
    1,
    'same-key concurrent retries persist exactly one row',
  );

  // A distinct claimant cannot exceed a slot's capacity.
  const other = await new Client({ connectionString });
  clients.push(other);
  await other.connect();
  const otherKey = 'farm-pickup:order-other:eggs-other';
  await assert.rejects(
    other.query(
      'select farmstand.create_or_get_egg_pickup_booking($1, $2, $3, $4, $5)',
      ['order-other', 'eggs-other', date, time, otherKey],
    ),
    (error) => error.code === 'P0001' && /slot is full/i.test(error.message),
  );

  // Distinct orders racing for a separate one-capacity slot must serialize: exactly one wins.
  const raceDate = '2099-06-16';
  const raceTime = '12:00:00';
  await admin.query(
    'insert into farmstand.pickup_slot_capacity (pickup_date, start_time, capacity) values ($1, $2, 1)',
    [raceDate, raceTime],
  );
  const capacityRace = await Promise.allSettled([
    callBooking('order-race-a', 'eggs-race-a', raceDate, raceTime),
    callBooking('order-race-b', 'eggs-race-b', raceDate, raceTime),
  ]);
  assert.equal(capacityRace.filter((result) => result.status === 'fulfilled').length, 1,
    'exactly one distinct order wins a concurrently claimed one-capacity slot');
  const capacityLosers = capacityRace.filter((result) => result.status === 'rejected');
  assert.equal(capacityLosers.length, 1);
  assert.equal(capacityLosers[0].reason.code, 'P0001');
  assert.match(capacityLosers[0].reason.message, /slot is full/i);
  assert.equal(Number((await admin.query(
    'select count(*)::int as count from farmstand.pickup_bookings where pickup_date = $1 and start_time = $2',
    [raceDate, raceTime],
  )).rows[0].count), 1, 'concurrent distinct claims never exceed slot capacity');

  // Lifecycle versioning, cancellation reason, and terminal-state behavior.
  const bookingId = sameRetry[0].id;
  const transitioned = await admin.query(
    "select * from farmstand.transition_pickup_booking($1, 1, 'confirmed')",
    [bookingId],
  );
  assert.equal(transitioned.rows[0].status, 'confirmed');
  assert.equal(transitioned.rows[0].version, 2);

  await assert.rejects(
    admin.query("select farmstand.transition_pickup_booking($1, 1, 'cancelled', 'stale')", [bookingId]),
    (error) => error.code === '40001',
  );
  await assert.rejects(
    admin.query("select farmstand.transition_pickup_booking($1, null, 'completed')", [bookingId]),
    (error) => error.code === '22023',
  );
  await assert.rejects(
    admin.query("select farmstand.transition_pickup_booking($1, 2, 'cancelled', '   ')", [bookingId]),
    (error) => error.code === '22023',
  );

  const cancelled = await admin.query(
    "select * from farmstand.transition_pickup_booking($1, 2, 'cancelled', 'Customer request')",
    [bookingId],
  );
  assert.equal(cancelled.rows[0].status, 'cancelled');
  assert.equal(cancelled.rows[0].version, 3);

  // Cancellation releases the capacity for a different order/task.
  const replacement = await callBooking('order-replacement', 'eggs-replacement');
  assert.equal(replacement.status, 'pending');

  // The migration must leave schema, table and RPC privileges closed to PUBLIC.
  const acl = await admin.query(`
    select
      coalesce((select bool_or(grantee = 0) from aclexplode(nspacl) where privilege_type = 'USAGE'), false)
        as public_schema_usage,
      coalesce((select bool_or(grantee = 0) from aclexplode(c.relacl) where privilege_type in ('SELECT','INSERT','UPDATE','DELETE')), false)
        as public_table_access,
      coalesce((select bool_or(grantee = 0) from aclexplode(p.proacl) where privilege_type = 'EXECUTE'), false)
        as public_function_execute
    from pg_namespace n
    join pg_class c on c.relnamespace = n.oid and c.relname = 'pickup_bookings'
    cross join pg_proc p
    where n.nspname = 'farmstand'
      and p.pronamespace = n.oid
      and p.proname in ('create_or_get_egg_pickup_booking', 'transition_pickup_booking')
  `);
  assert.ok(acl.rows.length > 0);
  assert.ok(acl.rows.every((row) => !row.public_schema_usage && !row.public_table_access && !row.public_function_execute),
    'PUBLIC must have no schema, table, or RPC privileges');

  console.log('PostgreSQL booking integration tests passed: migration, idempotency, capacity, lifecycle, and ACL checks.');
} finally {
  await Promise.all(clients.map((client) => client.end().catch(() => {})));
  await admin.end();
}
