-- MOROZA demo data. ALL OF IT IS SYNTHETIC: companies, people, cars, deals and amounts are invented.
-- Every row is marked is_demo = true and the UI shows a "Demo" label.
-- Replace __DEMO_PASSWORD__ before running (never commit the real value). Run as the postgres role.
-- Remove before a real launch:  select private.purge_demo();  (defined at the bottom)

create or replace function pg_temp.mk_user(p_id uuid, p_email text, p_name text, p_role text, p_pw text)
returns uuid language plpgsql as $$
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token)
  values ('00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt(p_pw, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"],"is_demo":true}'::jsonb,
    jsonb_build_object('full_name', p_name, 'role', p_role, 'locale', 'en'), now() - interval '120 days', now(),
    '', '', '', '')
  on conflict (id) do nothing;
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id, p_id::text,
    jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true), 'email', now(), now(), now())
  on conflict do nothing;
  return p_id;
end $$;

create or replace function pg_temp.as_user(p_id uuid) returns void language sql as $$
  select set_config('request.jwt.claim.sub', coalesce(p_id::text, ''), true);
$$;

create or replace function pg_temp.photo(i int) returns text language sql immutable as $$
  select 'https://images.unsplash.com/' || (array[
    'photo-1791793730227-389236b0c183', 'photo-1638618164682-12b986ec2a75', 'photo-1627028410682-5f777d6ebf13',
    'photo-1620393079432-055ac3d4b48d', 'photo-1740982880890-a4768e05a875', 'photo-1560009320-c01920eef9f8',
    'photo-1771962033103-da4ef275b9c0', 'photo-1777851482075-03d1b33b0432', 'photo-1765446925602-e000af0bfa55',
    'photo-1763543007050-4dac73ffc67f', 'photo-1615829386703-e2bb66a7cb7d', 'photo-1639302610362-4c86747e8680'])[1 + (i % 12)]
    || '?auto=format&fit=crop&w=1200&q=70';
$$;
create or replace function pg_temp.credit(i int) returns text language sql immutable as $$
  select (array['Sergio Planum', 'Bestami Sarıkaya', 'JavyGo', 'Jiachen Lin', 'Zion C.', 'Hanson Lu', 'Luke Marcelo',
    'Abdullah Malik', 'Dextar Studio', 'smart-me AG', 'Precious Madubuike', 'Eren Goldman'])[1 + (i % 12)] || ' / Unsplash';
$$;

do $$
declare
  pw text := '__DEMO_PASSWORD__';
  u_driver uuid := '11111111-0000-4000-8000-000000000001';
  u_fleet uuid := '11111111-0000-4000-8000-000000000002';
  u_seller uuid := '11111111-0000-4000-8000-000000000003';
  u_admin uuid := '11111111-0000-4000-8000-000000000004';
  u_owner2 uuid := '11111111-0000-4000-8000-000000000012';
  u_owner3 uuid := '11111111-0000-4000-8000-000000000013';
  u_owner4 uuid := '11111111-0000-4000-8000-000000000014';
  u_owner5 uuid := '11111111-0000-4000-8000-000000000015';
  u_owner6 uuid := '11111111-0000-4000-8000-000000000016';
  u_manager uuid := '11111111-0000-4000-8000-000000000017';
  u_d2 uuid := '11111111-0000-4000-8000-000000000021';
  u_d3 uuid := '11111111-0000-4000-8000-000000000022';
  u_d4 uuid := '11111111-0000-4000-8000-000000000023';
  o record;
  r record;
  v_org uuid;
  v_veh uuid;
  v_lst uuid;
  i int := 0;
  v_num text;
  v_deal uuid;
  v_ver int;
  ob record;
  c_vil smallint := (select id from public.cities where slug = 'vilnius');
begin
  perform pg_temp.mk_user(u_driver, 'driver@demo.moroza.app', 'Tomas Petrauskas (demo)', 'driver', pw);
  perform pg_temp.mk_user(u_fleet, 'fleet@demo.moroza.app', 'Ieva Kazlauskienė (demo)', 'fleet', pw);
  perform pg_temp.mk_user(u_seller, 'seller@demo.moroza.app', 'Mantas Jonaitis (demo)', 'seller', pw);
  perform pg_temp.mk_user(u_admin, 'admin@demo.moroza.app', 'MOROZA Admin (demo)', 'driver', pw);
  perform pg_temp.mk_user(u_owner2, 'owner2@demo.moroza.app', 'Rokas Vaitkus (demo)', 'fleet', pw || '-x2');
  perform pg_temp.mk_user(u_owner3, 'owner3@demo.moroza.app', 'Agnė Stankevičiūtė (demo)', 'fleet', pw || '-x3');
  perform pg_temp.mk_user(u_owner4, 'owner4@demo.moroza.app', 'Darius Žukauskas (demo)', 'fleet', pw || '-x4');
  perform pg_temp.mk_user(u_owner5, 'owner5@demo.moroza.app', 'Lina Butkutė (demo)', 'fleet', pw || '-x5');
  perform pg_temp.mk_user(u_owner6, 'owner6@demo.moroza.app', 'Paulius Mažeika (demo)', 'seller', pw || '-x6');
  perform pg_temp.mk_user(u_manager, 'manager@demo.moroza.app', 'Andrius Pocius (demo)', 'fleet', pw || '-x7');
  perform pg_temp.mk_user(u_d2, 'driver2@demo.moroza.app', 'Oleg Ivanov (demo)', 'driver', pw || '-x8');
  perform pg_temp.mk_user(u_d3, 'driver3@demo.moroza.app', 'Marius Kairys (demo)', 'driver', pw || '-x9');
  perform pg_temp.mk_user(u_d4, 'driver4@demo.moroza.app', 'Jonas Navickas (demo)', 'driver', pw || '-x10');
  update public.profiles set is_demo = true, city_id = c_vil, phone = '+370 600 00' || lpad((row_number)::text, 3, '0')
  from (select id as pid, row_number() over (order by id) from public.profiles where id::text like '11111111-%') x
  where profiles.id = x.pid;
  insert into public.user_roles (user_id, role) values (u_seller, 'driver') on conflict do nothing;
  insert into public.admin_users (user_id, role) values (u_admin, 'admin') on conflict do nothing;

  -- organizations
  for o in select * from (values
    ('vejas-mobility', 'Vėjas Mobility', 'fleet', 'vilnius', 'verified', 'business', u_fleet, 2016,
     'Hybrid fleet for professional drivers in Vilnius. Weekly rent, rent-to-own and own service station.'),
    ('nemunas-fleet', 'Nemunas Fleet', 'fleet', 'kaunas', 'verified', 'pro', u_owner2, 2019,
     'Kaunas fleet focused on rent-to-own: clear schedules, no hidden deductions.'),
    ('baltijos-ratai', 'Baltijos Ratai', 'fleet', 'klaipeda', 'verified', 'pro', u_owner3, 2018,
     'Klaipėda and Palanga. Hybrids and compact SUVs, insurance for passenger transport included.'),
    ('siaures-auto', 'Šiaurės Auto', 'fleet', 'siauliai', 'pending', 'start', u_owner4, 2023,
     'Small fleet in Šiauliai. Verification in progress.'),
    ('urban-drive-lt', 'Urban Drive LT', 'fleet', 'vilnius', 'verified', 'pro', u_owner5, 2020,
     'Electric and premium cars for drivers who want comfort-class orders.'),
    ('autolink-dealer', 'AutoLink', 'dealer', 'vilnius', 'verified', 'pro', u_owner6, 2012,
     'Used-car dealer. Every car with service history and inspection report.')
  ) t(slug, name, kind, city, status, plan, owner, founded, descr) loop
    insert into public.organizations (kind, name, slug, company_code, vat_code, city_id, address, phone, email, description,
      founded_year, status, verified_at, plan_code, is_demo, created_by)
    values (o.kind::public.org_kind, o.name, o.slug, '30' || lpad((abs(hashtext(o.slug)) % 10000000)::text, 7, '0'),
      'LT' || lpad((abs(hashtext(o.slug || 'v')) % 1000000000)::text, 9, '0'),
      (select id from public.cities where slug = o.city), 'Demo g. ' || (abs(hashtext(o.slug)) % 90 + 1),
      '+370 5 2' || lpad((abs(hashtext(o.name)) % 1000000)::text, 6, '0'), 'hello@' || o.slug || '.example',
      o.descr, o.founded, o.status::public.org_status,
      case when o.status = 'verified' then now() - interval '60 days' end, o.plan, true, o.owner)
    returning id into v_org;
    insert into public.organization_members (org_id, user_id, role) values (v_org, o.owner, 'owner');
    insert into public.subscriptions (org_id, plan_code, status, current_period_end)
    values (v_org, o.plan, 'active', case when o.plan <> 'start' then now() + interval '18 days' end);
    if o.status = 'pending' then
      insert into public.verification_requests (org_id, submitted_by, note)
      values (v_org, o.owner, 'Company registration extract and insurance policy attached (demo).');
    end if;
  end loop;
  insert into public.organization_members (org_id, user_id, role)
  values ((select id from public.organizations where slug = 'vejas-mobility'), u_manager, 'manager');

  -- vehicles + listings
  for r in select * from (values
    -- org, make, model, year, fuel, gear, km, city, offer, week, month, deposit, down, inst, period, terms, buyout, sale, min_days, km_limit
    ('vejas-mobility', 'Toyota', 'Prius', 2017, 'hybrid', 'automatic', 182000, 'vilnius', 'rent', 14000, null, 20000, null, null, null, null, null, null, 28, 2500),
    ('vejas-mobility', 'Toyota', 'Prius+', 2018, 'hybrid', 'automatic', 164000, 'vilnius', 'rent', 16500, null, 25000, null, null, null, null, null, null, 28, 2500),
    ('vejas-mobility', 'Toyota', 'Corolla Hybrid', 2020, 'hybrid', 'automatic', 121000, 'vilnius', 'rent', 19000, null, 30000, null, null, null, null, null, null, 56, 2500),
    ('vejas-mobility', 'Skoda', 'Octavia 1.5 TSI', 2019, 'petrol', 'automatic', 143000, 'vilnius', 'rent', 17000, null, 30000, null, null, null, null, null, null, 28, 2500),
    ('vejas-mobility', 'Toyota', 'Camry Hybrid', 2021, 'hybrid', 'automatic', 98000, 'vilnius', 'rent_to_own', null, null, 30000, 150000, 21000, 'week', 104, 100, null, null, 2500),
    ('vejas-mobility', 'Toyota', 'Prius', 2019, 'hybrid', 'automatic', 151000, 'vilnius', 'rent_to_own', null, null, 20000, 100000, 16000, 'week', 78, 100, null, null, 2500),
    ('vejas-mobility', 'Kia', 'Niro Hybrid', 2020, 'hybrid', 'automatic', 112000, 'vilnius', 'rent', 17500, null, 25000, null, null, null, null, null, null, 28, 2500),
    ('vejas-mobility', 'Hyundai', 'Ioniq Hybrid', 2019, 'hybrid', 'automatic', 139000, 'vilnius', 'rent', 15500, null, 20000, null, null, null, null, null, null, 14, null),
    ('nemunas-fleet', 'Toyota', 'Corolla Hybrid', 2021, 'hybrid', 'automatic', 89000, 'kaunas', 'rent_to_own', null, null, 25000, 200000, 19500, 'week', 104, 100, null, null, 2000),
    ('nemunas-fleet', 'Toyota', 'Prius', 2016, 'hybrid', 'automatic', 231000, 'kaunas', 'rent', 12000, null, 15000, null, null, null, null, null, null, 28, null),
    ('nemunas-fleet', 'Toyota', 'Auris Hybrid', 2017, 'hybrid', 'automatic', 205000, 'kaunas', 'rent', 13000, null, 20000, null, null, null, null, null, null, 28, null),
    ('nemunas-fleet', 'Skoda', 'Superb 2.0 TDI', 2019, 'diesel', 'automatic', 176000, 'kaunas', 'rent_to_own', null, null, 30000, 150000, 52000, 'month', 36, 100, null, null, null),
    ('nemunas-fleet', 'Volkswagen', 'Passat 2.0 TDI', 2018, 'diesel', 'automatic', 198000, 'kaunas', 'rent', null, 62000, 30000, null, null, null, null, null, null, 30, null),
    ('baltijos-ratai', 'Toyota', 'Prius', 2018, 'hybrid', 'automatic', 167000, 'klaipeda', 'rent', 13500, null, 20000, null, null, null, null, null, null, 28, 2500),
    ('baltijos-ratai', 'Toyota', 'C-HR Hybrid', 2019, 'hybrid', 'automatic', 118000, 'klaipeda', 'rent', 18000, null, 30000, null, null, null, null, null, null, 28, null),
    ('baltijos-ratai', 'Toyota', 'RAV4 Hybrid', 2020, 'hybrid', 'automatic', 102000, 'klaipeda', 'rent_to_own', null, null, 40000, 300000, 69000, 'month', 36, 100, null, null, null),
    ('baltijos-ratai', 'Kia', 'Ceed SW', 2019, 'petrol', 'manual', 133000, 'klaipeda', 'rent', 12500, null, 15000, null, null, null, null, null, null, 7, null),
    ('siaures-auto', 'Toyota', 'Prius', 2015, 'hybrid', 'automatic', 248000, 'siauliai', 'rent', 11000, null, 15000, null, null, null, null, null, null, 14, null),
    ('siaures-auto', 'Toyota', 'Avensis', 2016, 'diesel', 'manual', 255000, 'siauliai', 'rent', 10500, null, 15000, null, null, null, null, null, null, 14, null),
    ('urban-drive-lt', 'Tesla', 'Model 3 Long Range', 2021, 'electric', 'automatic', 87000, 'vilnius', 'rent', 29000, null, 50000, null, null, null, null, null, null, 28, 3000),
    ('urban-drive-lt', 'Kia', 'e-Niro', 2021, 'electric', 'automatic', 74000, 'vilnius', 'rent', 21000, null, 30000, null, null, null, null, null, null, 28, 2500),
    ('urban-drive-lt', 'Hyundai', 'Kona Electric', 2020, 'electric', 'automatic', 96000, 'vilnius', 'rent_to_own', null, null, 30000, 200000, 23500, 'week', 104, 100, null, null, 2500),
    ('urban-drive-lt', 'Mercedes-Benz', 'E 300de', 2020, 'plug_in_hybrid', 'automatic', 129000, 'vilnius', 'rent', 35000, null, 80000, null, null, null, null, null, null, 28, null),
    ('autolink-dealer', 'Toyota', 'Corolla Hybrid', 2020, 'hybrid', 'automatic', 104000, 'vilnius', 'sale', null, null, 0, null, null, null, null, null, 1599000, null, null),
    ('autolink-dealer', 'Skoda', 'Octavia Combi 2.0 TDI', 2019, 'diesel', 'automatic', 158000, 'vilnius', 'sale', null, null, 0, null, null, null, null, null, 1349000, null, null),
    ('autolink-dealer', 'Toyota', 'Prius', 2018, 'hybrid', 'automatic', 189000, 'vilnius', 'sale', null, null, 0, null, null, null, null, null, 1090000, null, null),
    ('autolink-dealer', 'Volkswagen', 'Golf 1.5 TSI', 2020, 'petrol', 'manual', 76000, 'vilnius', 'sale', null, null, 0, null, null, null, null, null, 1490000, null, null),
    ('seller', 'Toyota', 'Prius', 2016, 'hybrid', 'automatic', 214000, 'vilnius', 'sale', null, null, 0, null, null, null, null, null, 799000, null, null),
    ('seller', 'Honda', 'Insight', 2019, 'hybrid', 'automatic', 132000, 'kaunas', 'sale', null, null, 0, null, null, null, null, null, 1250000, null, null),
    ('seller', 'Lexus', 'CT 200h', 2017, 'hybrid', 'automatic', 141000, 'vilnius', 'sale', null, null, 0, null, null, null, null, null, 1390000, null, null)
  ) t(org, make, model, year, fuel, gear, km, city, offer, week, month, deposit, down, inst, period, terms, buyout, sale, min_days, km_limit) loop
    i := i + 1;
    v_org := (select id from public.organizations where slug = r.org);
    insert into public.vehicles (org_id, owner_user_id, make, model, year, fuel, gearbox, mileage_km, body, seats, color, city_id, is_demo)
    values (v_org, case when r.org = 'seller' then u_seller end, r.make, r.model, r.year, r.fuel::public.fuel_type,
      r.gear::public.gearbox_type, r.km, case when r.model ilike '%rav4%' or r.model ilike '%c-hr%' or r.model ilike '%kona%' or r.model ilike '%niro%' then 'suv' else 'sedan' end,
      case when r.model ilike '%+%' then 7 else 5 end,
      (array['white', 'silver', 'grey', 'black', 'blue', 'red'])[1 + i % 6], (select id from public.cities where slug = r.city), true)
    returning id into v_veh;
    insert into public.vehicle_private (vehicle_id, plate) values (v_veh, 'DEM' || lpad(i::text, 3, '0'));
    insert into public.listings (vehicle_id, offer_type, status, title, description, city_id,
      price_week_cents, price_month_cents, min_term_days, deposit_cents, down_payment_cents, installment_cents,
      installment_period, term_count, buyout_price_cents, residual_cents, sale_price_cents,
      mileage_limit_km_week, excess_km_cents, includes, extra_fees, deposit_return_terms, return_terms,
      available_from, is_demo, created_by, published_at, promoted_until, highlighted_until)
    values (v_veh, r.offer::public.offer_type,
      (case when r.org = 'siaures-auto' and i % 2 = 0 then 'pending' when i = 29 then 'pending' else 'approved' end)::public.listing_status,
      r.make || ' ' || r.model || ', ' || r.year,
      case r.offer
        when 'rent' then 'Ready for passenger transport work. Regular service at the fleet''s partner station. Price and every extra cost are listed below.'
        when 'rent_to_own' then 'Weekly or monthly payments with a fixed schedule. After the last payment and the buyout price the car is registered to you.'
        else 'Service history available, inspection valid. Viewing in ' || initcap(r.city) || '.' end,
      (select id from public.cities where slug = r.city),
      r.week, r.month, r.min_days, r.deposit, r.down, r.inst, r.period::public.billing_period, r.terms, r.buyout, null, r.sale,
      r.km_limit, case when r.km_limit is not null then 5 end,
      case when r.offer = 'sale' then '{}'::jsonb else jsonb_build_object('commercial_insurance', i % 3 <> 0, 'maintenance', true, 'tyres', i % 2 = 0, 'roadside', i % 4 = 0) end,
      case when r.offer = 'sale' then '[]'::jsonb
           when i % 3 = 0 then '[{"label":"Passenger transport insurance","cents":1000,"period":"week"},{"label":"Contract preparation","cents":2000,"period":"once"}]'::jsonb
           when i % 3 = 1 then '[{"label":"Contract preparation","cents":2000,"period":"once"}]'::jsonb
           else '[]'::jsonb end,
      case when r.offer = 'sale' then '' else 'Returned within 14 days after the car is handed back, minus documented damage or unpaid fines.' end,
      case when r.offer = 'sale' then '' else 'Return clean, with the same fuel level. 2 weeks notice before ending the rent.' end,
      current_date + (i % 5), true,
      coalesce((select created_by from public.organizations where id = v_org), u_seller),
      now() - make_interval(days => i * 2, hours => i * 3),
      case when i in (1, 9, 20) then now() + interval '5 days' end,
      case when i in (3, 14, 24) then now() + interval '4 days' end)
    returning id into v_lst;
    insert into public.listing_photos (listing_id, url, credit, position) values
      (v_lst, pg_temp.photo(i), pg_temp.credit(i), 0),
      (v_lst, pg_temp.photo(i + 5), pg_temp.credit(i + 5), 1);
    insert into public.listing_stats (listing_id, day, views)
    select v_lst, current_date - d, 3 + (abs(hashtext(v_lst::text || d)) % 25) from generate_series(0, 29) d;
  end loop;
  update public.listings set status = 'rejected', rejected_reason = 'Deposit return terms are missing.' where title = 'Toyota Avensis, 2016';

  -- deals: driver demo with several fleets in every state
  -- (a) active rent with Vėjas, started 3 weeks ago, three weeks paid off-platform
  perform pg_temp.as_user(u_driver);
  v_lst := (select id from public.listings where title = 'Toyota Prius, 2017');
  v_num := public.request_deal(v_lst, 'Hello! I work full-time on weekdays, need the car from Monday.', null, 12);
  v_deal := (select id from public.deals where number = v_num);
  perform pg_temp.as_user(u_fleet);
  perform public.deal_mark_received(v_deal);
  perform public.deal_confirm_terms(v_deal, 1);
  perform pg_temp.as_user(u_driver);
  perform public.deal_confirm_terms(v_deal, 1);
  perform pg_temp.as_user(u_fleet);
  perform public.deal_set_documents_ready(v_deal);
  perform public.deal_activate(v_deal, current_date - 21);
  for ob in select * from public.payment_obligations where deal_id = v_deal and due_date <= current_date - 7 and cancelled_at is null order by seq loop
    perform public.record_offplatform_receipt(ob.id, ob.amount_cents, ob.due_date, 'bank_transfer', 'Demo transfer');
  end loop;
  perform pg_temp.as_user(u_driver);
  perform public.respond_offplatform_receipt(x.id, true) from public.offplatform_receipts x where x.deal_id = v_deal;
  insert into public.deal_messages (deal_id, sender_id, body, is_agreement, created_at) values
    (v_deal, u_driver, 'Can I pick the car up at 8:00 on Monday?', false, now() - interval '22 days'),
    (v_deal, u_fleet, 'Yes, at our station on Demo g. 12. Bring your driving licence and permit.', false, now() - interval '22 days'),
    (v_deal, u_fleet, 'Agreed: weekly payment every Monday by bank transfer, reference = deal number.', true, now() - interval '21 days');
  update public.deals set is_demo = true where id = v_deal;

  -- (b) rent-to-own with Nemunas: fleet proposed a lower down payment, waiting for the driver
  perform pg_temp.as_user(u_driver);
  v_lst := (select id from public.listings where title = 'Toyota Corolla Hybrid, 2021');
  v_num := public.request_deal(v_lst, 'Interested in rent-to-own. Could the down payment be lower?', current_date + 7, null);
  v_deal := (select id from public.deals where number = v_num);
  perform pg_temp.as_user(u_owner2);
  perform public.deal_mark_received(v_deal);
  v_ver := public.deal_propose_terms(v_deal,
    (select terms from public.deal_terms_versions where deal_id = v_deal and version = 1) || '{"down_payment_cents":120000,"installment_cents":20500}'::jsonb,
    'Lower down payment, slightly higher weekly installment');
  insert into public.deal_messages (deal_id, sender_id, body) values
    (v_deal, u_owner2, 'We can do 1 200 € down payment if the weekly installment is 205 €. New version is in the deal.');
  update public.deals set is_demo = true where id = v_deal;

  -- (c) new request to Vėjas
  perform pg_temp.as_user(u_driver);
  v_lst := (select id from public.listings where title = 'Skoda Octavia 1.5 TSI, 2019');
  v_num := public.request_deal(v_lst, 'Is the car available next week?', current_date + 5, 4);
  update public.deals set is_demo = true where number = v_num;

  -- (d) completed rent with Baltijos Ratai
  v_lst := (select id from public.listings where title = 'Toyota Prius, 2018' and offer_type = 'rent');
  v_num := public.request_deal(v_lst, 'Summer season in Klaipėda.', null, 6);
  v_deal := (select id from public.deals where number = v_num);
  perform pg_temp.as_user(u_owner3);
  perform public.deal_confirm_terms(v_deal, 1);
  perform pg_temp.as_user(u_driver);
  perform public.deal_confirm_terms(v_deal, 1);
  perform pg_temp.as_user(u_owner3);
  perform public.deal_activate(v_deal, current_date - 70);
  for ob in select * from public.payment_obligations where deal_id = v_deal and cancelled_at is null order by seq loop
    perform public.record_offplatform_receipt(ob.id, ob.amount_cents, least(ob.due_date, current_date), 'card_terminal', '');
  end loop;
  perform public.deal_complete(v_deal);
  update public.deals set is_demo = true where id = v_deal;

  -- (e) sale request to the private seller
  perform pg_temp.as_user(u_driver);
  v_lst := (select id from public.listings where title = 'Lexus CT 200h, 2017');
  v_num := public.request_deal(v_lst, 'Could I see the car on Saturday?', null, null);
  v_deal := (select id from public.deals where number = v_num);
  perform pg_temp.as_user(u_seller);
  perform public.deal_mark_received(v_deal);
  insert into public.deal_messages (deal_id, sender_id, body) values (v_deal, u_seller, 'Saturday 11:00 works. Service book is with the car.');
  update public.deals set is_demo = true where id = v_deal;

  -- other drivers keep the Vėjas fleet busy
  for r in select * from (values (u_d2, 'Toyota Prius+, 2018', 35), (u_d3, 'Toyota Camry Hybrid, 2021', 120), (u_d4, 'Kia Niro Hybrid, 2020', 10)) t(u, title, ago) loop
    perform pg_temp.as_user(r.u);
    v_lst := (select id from public.listings where title = r.title);
    v_num := public.request_deal(v_lst, 'Demo request', null, case when r.title like 'Toyota Camry%' then null else 16 end);
    v_deal := (select id from public.deals where number = v_num);
    perform pg_temp.as_user(u_fleet);
    perform public.deal_confirm_terms(v_deal, 1);
    perform pg_temp.as_user(r.u);
    perform public.deal_confirm_terms(v_deal, 1);
    perform pg_temp.as_user(u_fleet);
    perform public.deal_activate(v_deal, current_date - r.ago);
    for ob in select * from public.payment_obligations where deal_id = v_deal and due_date < current_date - 3 and cancelled_at is null order by seq loop
      perform public.record_offplatform_receipt(ob.id, ob.amount_cents, ob.due_date, 'bank_transfer', '');
    end loop;
    update public.deals set is_demo = true where id = v_deal;
  end loop;
  perform pg_temp.as_user(u_d2);
  v_num := public.request_deal((select id from public.listings where title = 'Hyundai Ioniq Hybrid, 2019'), 'Need a car for 2 weeks while mine is repaired.', current_date + 2, 2);
  update public.deals set is_demo = true where number = v_num;

  -- a report for the admin queue
  perform pg_temp.as_user(u_d3);
  insert into public.reports (reporter_id, target_type, target_id, reason, details)
  values (u_d3, 'listing', (select id from public.listings where title = 'Toyota Prius, 2015'), 'hidden_fees',
          'Demo: on the phone they mentioned a weekly cleaning fee that is not in the listing.');
  perform pg_temp.as_user(null);

  update public.deal_messages set created_at = created_at where false;
  update public.notifications set is_demo = true where user_id::text like '11111111-%';
  update public.email_outbox set status = 'skipped' where user_id::text like '11111111-%';
end $$;

-- helper to remove everything demo before a real launch (run as postgres)
create or replace function private.purge_demo() returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.deals where is_demo;
  delete from public.reports where reporter_id in (select id from public.profiles where is_demo);
  delete from public.listings where is_demo;
  delete from public.vehicles where is_demo;
  delete from public.organizations where is_demo;
  delete from auth.users where id in (select id from public.profiles where is_demo);
end $$;
revoke execute on function private.purge_demo() from public, anon, authenticated;
