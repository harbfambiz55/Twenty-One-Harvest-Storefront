-- Queue an internal farm notification atomically with a successful chicken preference submission.
-- Customer email delivery remains held until the sender/template path is explicitly validated.
create or replace function public.submit_chicken_preferences(
 p_token_hash text,p_notes text,p_pricing_acknowledged boolean,p_packaging_preference text,
 p_family_roaster_quantity integer,p_classic_roaster_quantity integer,p_size_flexible boolean
) returns jsonb
language plpgsql security definer set search_path to 'public','pg_temp'
as $function$
declare v_token public.chicken_preference_tokens%rowtype; v_preferences jsonb; v_existing boolean;
begin
 if p_token_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid_link'; end if;
 if coalesce(length(p_notes),0)>1500 then raise exception 'notes_too_long'; end if;
 if p_pricing_acknowledged is distinct from true then raise exception 'pricing_acknowledgment_required'; end if;
 if p_packaging_preference not in ('frozen','fresh_chilled','no_preference') then raise exception 'invalid_packaging_preference'; end if;
 if coalesce(p_family_roaster_quantity,-1)<0 or coalesce(p_classic_roaster_quantity,-1)<0 then raise exception 'invalid_size_quantity'; end if;
 select * into v_token from public.chicken_preference_tokens where token_hash=p_token_hash and expires_at>now() and used_at is null for update;
 if not found then raise exception 'link_expired_or_already_used'; end if;
 if v_token.chicken_quantity is null or v_token.chicken_quantity<1 then raise exception 'order_quantity_unavailable'; end if;
 if p_family_roaster_quantity+p_classic_roaster_quantity<>v_token.chicken_quantity then raise exception 'size_quantities_must_match_order'; end if;
 v_preferences:=jsonb_build_object('processing','whole_chicken','packaging_preference',p_packaging_preference,
 'family_roaster_quantity',p_family_roaster_quantity,'classic_roaster_quantity',p_classic_roaster_quantity,
 'size_flexible',coalesce(p_size_flexible,false),'chicken_quantity',v_token.chicken_quantity,
 'pickup_arrangement','farm_will_contact_customer_after_harvest','notes',coalesce(trim(p_notes),''),
 'pricing_acknowledged',true,'pricing_acknowledged_at',now());
 select exists(select 1 from public.chicken_customer_preferences where shopify_order_id=v_token.shopify_order_id) into v_existing;
 insert into public.chicken_customer_preferences(shopify_order_id,customer_email,preferences)
 values(v_token.shopify_order_id,v_token.customer_email,v_preferences)
 on conflict(shopify_order_id) do update set customer_email=excluded.customer_email,preferences=excluded.preferences,updated_at=now();
 update public.chicken_preference_tokens set used_at=now() where id=v_token.id;
 if not v_existing then
  insert into public.farm_email_outbox(dedupe_key,shopify_order_id,customer_email,workflow_kind,status,template_key,payload)
  values('farm-preferences:'||v_token.shopify_order_id,'internal:'||v_token.shopify_order_id,
   'hello@twentyoneharvestco.com','farm_internal_notification','held_for_workflow_setup',
   'chicken_preferences_received_v1',jsonb_build_object('shopify_order_id',v_token.shopify_order_id,
    'customer_email',v_token.customer_email,'preferences',v_preferences));
 end if;
 return jsonb_build_object('submitted',true,'farm_notification_queued',not v_existing);
end;$function$;
