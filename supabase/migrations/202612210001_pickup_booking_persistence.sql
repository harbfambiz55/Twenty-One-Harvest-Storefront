-- Provider-neutral PostgreSQL foundation. Review and apply only in a dedicated
-- storefront database after backend/provider approval. This migration is not auto-run.

create schema if not exists farmstand;

create table if not exists farmstand.pickup_slot_capacity (
  pickup_date date not null,
  start_time time without time zone not null,
  capacity integer not null check (capacity > 0),
  enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (pickup_date, start_time)
);

create table if not exists farmstand.pickup_bookings (
  id bigint generated always as identity primary key,
  order_id text not null check (length(btrim(order_id)) > 0),
  fulfillment_task_id text not null check (length(btrim(fulfillment_task_id)) > 0),
  product text not null default 'eggs' check (product = 'eggs'),
  pickup_date date not null,
  start_time time without time zone not null,
  idempotency_key text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  version integer not null default 1 check (version > 0),
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, fulfillment_task_id),
  check (
    (status = 'cancelled' and length(btrim(coalesce(cancellation_reason, ''))) > 0)
    or (status <> 'cancelled' and cancellation_reason is null)
  )
);

create index if not exists pickup_bookings_slot_status_idx
  on farmstand.pickup_bookings (pickup_date, start_time, status);

-- Serializes claims for the same configured slot. Call within the transaction
-- opened by the RPC; the capacity row is the per-slot mutex.
create or replace function farmstand.create_or_get_egg_pickup_booking(
  p_order_id text,
  p_fulfillment_task_id text,
  p_pickup_date date,
  p_start_time time without time zone,
  p_idempotency_key text
) returns farmstand.pickup_bookings
language plpgsql
security invoker
set search_path = farmstand, pg_temp
as $$
declare
  v_existing farmstand.pickup_bookings;
  v_slot farmstand.pickup_slot_capacity;
  v_booking farmstand.pickup_bookings;
  v_expected_key text;
  v_active_count integer;
begin
  if nullif(btrim(p_order_id), '') is null
    or nullif(btrim(p_fulfillment_task_id), '') is null
    or p_pickup_date is null or p_start_time is null then
    raise exception 'Order, fulfillment task, date and start time are required'
      using errcode = '22023';
  end if;

  v_expected_key := 'farm-pickup:' || replace(replace(replace(
    btrim(p_order_id), '%', '%25'), ':', '%3A'), '/', '%2F')
    || ':' || replace(replace(replace(
    btrim(p_fulfillment_task_id), '%', '%25'), ':', '%3A'), '/', '%2F');

  if p_idempotency_key is distinct from v_expected_key then
    raise exception 'Idempotency key does not match order/task identity'
      using errcode = '22023';
  end if;

  select * into v_existing
  from farmstand.pickup_bookings
  where idempotency_key = p_idempotency_key;

  if found then
    if v_existing.pickup_date <> p_pickup_date or v_existing.start_time <> p_start_time then
      raise exception 'Idempotency key already used for a different slot'
        using errcode = '23505';
    end if;
    return v_existing;
  end if;

  select * into v_slot
  from farmstand.pickup_slot_capacity
  where pickup_date = p_pickup_date and start_time = p_start_time
  for update;

  if not found or not v_slot.enabled then
    raise exception 'Pickup slot is not configured or is disabled'
      using errcode = 'P0001';
  end if;

  -- A concurrent retry may have passed the first lookup before the winning
  -- transaction committed. Recheck after acquiring the slot lock so the retry
  -- returns the winner even when that booking has filled the final place.
  select * into v_existing
  from farmstand.pickup_bookings
  where idempotency_key = p_idempotency_key;

  if found then
    if v_existing.pickup_date <> p_pickup_date or v_existing.start_time <> p_start_time then
      raise exception 'Idempotency key already used for a different slot'
        using errcode = '23505';
    end if;
    return v_existing;
  end if;

  select count(*) into v_active_count
  from farmstand.pickup_bookings
  where pickup_date = p_pickup_date and start_time = p_start_time
    and status in ('pending', 'confirmed');

  if v_active_count >= v_slot.capacity then
    raise exception 'Pickup slot is full'
      using errcode = 'P0001';
  end if;

  insert into farmstand.pickup_bookings (
    order_id, fulfillment_task_id, pickup_date, start_time, idempotency_key
  ) values (
    btrim(p_order_id), btrim(p_fulfillment_task_id),
    p_pickup_date, p_start_time, p_idempotency_key
  )
  returning * into v_booking;

  return v_booking;
exception
  when unique_violation then
    -- Concurrent retry for the same order/task: return the winning row.
    select * into v_existing
    from farmstand.pickup_bookings
    where idempotency_key = p_idempotency_key;
    if found then
      if v_existing.pickup_date <> p_pickup_date or v_existing.start_time <> p_start_time then
        raise exception 'Idempotency key already used for a different slot'
          using errcode = '23505';
      end if;
      return v_existing;
    end if;
    raise;
end;
$$;

-- Optimistic compare-and-swap for state changes. Only pending->confirmed/cancelled
-- and confirmed->completed/cancelled are permitted.
create or replace function farmstand.transition_pickup_booking(
  p_booking_id bigint,
  p_expected_version integer,
  p_to_status text,
  p_cancellation_reason text default null
) returns farmstand.pickup_bookings
language plpgsql
security invoker
set search_path = farmstand, pg_temp
as $$
declare
  v_current farmstand.pickup_bookings;
  v_next farmstand.pickup_bookings;
begin
  if p_expected_version is null or p_to_status is null then
    raise exception 'Expected version and target status are required'
      using errcode = '22023';
  end if;

  select * into v_current
  from farmstand.pickup_bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found' using errcode = 'P0002';
  end if;
  if v_current.version <> p_expected_version then
    raise exception 'Booking version conflict' using errcode = '40001';
  end if;
  if not (
    (v_current.status = 'pending' and p_to_status in ('confirmed', 'cancelled'))
    or (v_current.status = 'confirmed' and p_to_status in ('completed', 'cancelled'))
  ) then
    raise exception 'Invalid booking status transition' using errcode = '22023';
  end if;
  if p_to_status = 'cancelled' and nullif(btrim(p_cancellation_reason), '') is null then
    raise exception 'Cancellation reason is required' using errcode = '22023';
  end if;
  if p_to_status <> 'cancelled' and p_cancellation_reason is not null then
    raise exception 'Cancellation reason only applies to cancellation' using errcode = '22023';
  end if;

  update farmstand.pickup_bookings
  set status = p_to_status,
      version = version + 1,
      cancellation_reason = case when p_to_status = 'cancelled' then btrim(p_cancellation_reason) else null end,
      updated_at = now()
  where id = p_booking_id
  returning * into v_next;

  return v_next;
end;
$$;

-- PostgreSQL grants EXECUTE on new functions to PUBLIC by default. Keep
-- this schema and both RPCs closed until a dedicated backend explicitly grants
-- the minimum required privileges to its trusted service role.
revoke all on schema farmstand from public;
revoke all on table farmstand.pickup_slot_capacity from public;
revoke all on table farmstand.pickup_bookings from public;
revoke all on function farmstand.create_or_get_egg_pickup_booking(text, text, date, time without time zone, text) from public;
revoke all on function farmstand.transition_pickup_booking(bigint, integer, text, text) from public;

comment on schema farmstand is
  'Provider-neutral pickup booking schema; apply only after dedicated storefront backend approval.';
comment on function farmstand.create_or_get_egg_pickup_booking(text, text, date, time without time zone, text) is
  'Atomic idempotent egg pickup booking with serialized capacity check. Caller must validate auth, holiday and business-hour rules before invoking.';
