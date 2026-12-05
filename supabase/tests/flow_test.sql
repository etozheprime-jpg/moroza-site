-- End-to-end flow + RLS checks. Run on the local stub DB. Any failed assertion aborts.
\set ON_ERROR_STOP 1
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000f001', 'fleet@t.lt', '{"role":"fleet","full_name":"Fleet Owner"}'),
 ('00000000-0000-0000-0000-00000000d001', 'driver@t.lt', '{"role":"driver","full_name":"Driver One"}'),
 ('00000000-0000-0000-0000-00000000d002', 'other@t.lt', '{"role":"driver","full_name":"Other Driver"}'),
 ('00000000-0000-0000-0000-00000000a001', 'admin@t.lt', '{"role":"admin","full_name":"Admin"}');
insert into public.admin_users values ('00000000-0000-0000-0000-00000000a001', 'moderator');
do $$ begin assert (select count(*) from public.user_roles where user_id='00000000-0000-0000-0000-00000000a001' and role='driver')=1, 'metadata admin ignored'; end $$;

-- fleet owner creates org, vehicle, listing
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000f001';
select public.create_organization('Demo Fleet', 'demo-fleet', 'fleet', 1::smallint) as org \gset
insert into public.vehicles (org_id, make, model, year, fuel, gearbox, mileage_km, city_id)
  values (:'org', 'Toyota', 'Prius', 2017, 'hybrid', 'automatic', 180000, 1) returning id as veh \gset
insert into public.vehicle_private values (:'veh', 'ABC123', null);
insert into public.listings (vehicle_id, offer_type, status, title, city_id, price_week_cents, min_term_days, deposit_cents,
  extra_fees, includes, created_by)
values (:'veh', 'rent', 'pending', 'Toyota Prius 2017', 1, 14000, 28, 20000,
  '[{"label":"Commercial insurance","cents":1000,"period":"week"},{"label":"Cleaning","cents":2000,"period":"once"}]',
  '{"maintenance":true}', '00000000-0000-0000-0000-00000000f001') returning id as lst, total_cost_cents, monthly_cost_cents, upfront_cents \gset
\echo totals :total_cost_cents :monthly_cost_cents :upfront_cents
-- cannot self-approve
do $$ begin
  begin update public.listings set status='approved' where title='Toyota Prius 2017'; raise exception 'should fail';
  exception when others then if sqlerrm <> 'status_not_allowed' then raise; end if; end;
end $$;

-- moderator approves
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000a001';
select public.admin_moderate_listing(:'lst', true, null);

-- anon sees listing in public view but not plate
reset role; set local role anon; set local request.jwt.claim.sub = '';
do $$ begin assert (select count(*) from public.public_listings)=1, 'anon sees approved listing'; end $$;
do $$ begin
  begin perform * from public.vehicle_private; raise exception 'should fail';
  exception when insufficient_privilege then null; end;
end $$;

-- driver requests a deal
reset role; set local role authenticated; set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000d001';
select public.request_deal(:'lst', 'Hi, from Monday', current_date + 3, 8) as num \gset
select id as deal from public.deals where number = :'num' \gset
do $$ begin assert (select count(*) from public.vehicle_private)=0, 'driver cannot see plate'; end $$;

-- other driver sees nothing of the deal
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000d002';
do $$ begin assert (select count(*) from public.deals)=0, 'other driver sees no deals'; end $$;
do $$ begin assert (select count(*) from public.deal_terms_versions)=0, 'other driver sees no terms'; end $$;

-- fleet receives, proposes v2, driver confirms
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000f001';
select public.deal_mark_received(:'deal');
select public.deal_propose_terms(:'deal', (select terms from public.deal_terms_versions where deal_id=:'deal' and version=1) || '{"price_cents":13000}', 'Discount for 8 weeks') as v2 \gset
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000d001';
select public.deal_confirm_terms(:'deal', :v2);
do $$ begin assert (select status from public.deals limit 1)='confirmed', 'confirmed after both'; end $$;
-- driver cannot activate
do $$ begin
  begin perform public.deal_activate((select id from public.deals limit 1), null); raise exception 'should fail';
  exception when others then if sqlerrm <> 'forbidden' then raise; end if; end;
end $$;
-- driver cannot write payments
do $$ begin
  begin insert into public.payments (provider, provider_ref, amount_cents, status) values ('x','y',1,'succeeded'); raise exception 'should fail';
  exception when insufficient_privilege then null; end;
end $$;

set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000f001';
select public.deal_set_documents_ready(:'deal');
select public.deal_activate(:'deal', current_date);
select kind, count(*), sum(amount_cents) from public.payment_obligations where deal_id=:'deal' and cancelled_at is null group by kind order by kind;
select status, count(*), sum(amount_cents) from public.platform_fees where deal_id=:'deal' group by status;

-- change terms on an active deal: requires both parties; old terms stay until confirmed
select public.deal_propose_terms(:'deal', (select terms from public.deal_terms_versions where deal_id=:'deal' and version=2) || '{"price_cents":12500}', 'Loyal driver discount') as v3 \gset
do $$ begin assert (select current_version from public.deals limit 1)=2, 'old version still in force'; end $$;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000d001';
select public.deal_confirm_terms(:'deal', :v3);
do $$ begin assert (select current_version from public.deals limit 1)=3, 'new version applied'; end $$;

-- off-platform receipt + confirmation
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000f001';
select public.record_offplatform_receipt((select id from public.payment_obligations where deal_id=:'deal' and kind='deposit' and cancelled_at is null), 20000, current_date, 'bank_transfer', 'deposit') as rcp \gset
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000d001';
select public.respond_offplatform_receipt(:'rcp', true);
insert into public.deal_messages (deal_id, sender_id, body, is_agreement) values (:'deal', '00000000-0000-0000-0000-00000000d001', 'We agreed to wash weekly', true);
-- cannot tamper with history
do $$ begin
  begin update public.deal_events set type='x'; raise exception 'should fail';
  exception when insufficient_privilege then null; end;
end $$;
select type from public.deal_events where deal_id=:'deal' order by id;
select count(*) as notif_fleet from public.notifications;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000f001';
select count(*) as notif_fleet from public.notifications;
rollback;
