import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sql = await readFile(new URL('../supabase/migrations/202612210001_pickup_booking_persistence.sql', import.meta.url), 'utf8');
const checks = [
  ['unique idempotency key', /idempotency_key text not null unique/i],
  ['unique order/task identity', /unique\s*\(order_id, fulfillment_task_id\)/i],
  ['configured capacity row lock', /pickup_slot_capacity[\s\S]*?for update/i],
  ['concurrent retry recheck after slot lock', /for update[\s\S]*?where idempotency_key = p_idempotency_key[\s\S]*?return v_existing[\s\S]*?select count\(\*\) into v_active_count/i],
  ['capacity enforcement', /v_active_count >= v_slot\.capacity/i],
  ['active booking states only', /status in \('pending', 'confirmed'\)/i],
  ['retry returns existing booking', /if found then[\s\S]*?return v_existing/i],
  ['null transition inputs rejected', /if p_expected_version is null or p_to_status is null then[\s\S]*?using errcode = '22023'/i],
  ['version conflict protection', /v_current\.version <> p_expected_version/i],
  ['terminal transition restrictions', /v_current\.status = 'confirmed' and p_to_status in \('completed', 'cancelled'\)/i],
  ['cancellation reason constraint', /cancellation reason is required/i],
  ['schema access revoked from public', /revoke all on schema farmstand from public/i],
  ['table access revoked from public', /revoke all on table farmstand\.pickup_slot_capacity from public/i.test(sql) && /revoke all on table farmstand\.pickup_bookings from public/i.test(sql)],
  ['both RPC execute grants revoked from public', /revoke all on function farmstand\.create_or_get_egg_pickup_booking\([\s\S]*?\) from public/i.test(sql) && /revoke all on function farmstand\.transition_pickup_booking\([\s\S]*?\) from public/i.test(sql)],
  ['no customer PII columns', !/^\s*(?:email|phone|full_name|address)\s+text\b/im.test(sql)],
];
for (const [label, pattern] of checks) {
  assert.ok(typeof pattern === 'boolean' ? pattern : pattern.test(sql), `Missing persistence contract: \${label}`);
}
console.log(`Booking persistence contract tests passed: \${checks.length} checks.`);
