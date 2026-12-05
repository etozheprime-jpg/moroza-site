-- MOROZA v6 — helpers, triggers, business RPCs
-- All privileged functions: SECURITY DEFINER, empty search_path, explicit auth.uid() checks,
-- EXECUTE revoked from public/anon and granted only where intended.

-- ───────────── helpers (private schema, not exposed by the Data API) ─────────────
grant usage on schema private to authenticated, anon;

create or replace function private.is_admin(p_roles public.admin_role[] default null)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid())
      and (p_roles is null or a.role = 'super_admin' or a.role = any (p_roles))
  );
$$;

create or replace function private.org_role(p_org uuid)
returns public.member_role language sql stable security definer set search_path = '' as $$
  select m.role from public.organization_members m
  where m.org_id = p_org and m.user_id = (select auth.uid());
$$;

-- true if the caller is a member of the org with at least p_min role (owner > manager > staff)
create or replace function private.has_org_role(p_org uuid, p_min public.member_role default 'staff')
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select case p_min
       when 'staff' then true
       when 'manager' then m.role in ('owner', 'manager')
       when 'owner' then m.role = 'owner' end
     from public.organization_members m
     where m.org_id = p_org and m.user_id = (select auth.uid())),
    false);
$$;

-- which side of the deal the caller is on (null = not a party)
create or replace function private.deal_party_of(p_deal uuid, p_user uuid)
returns public.deal_party language sql stable security definer set search_path = '' as $$
  select case
    when d.customer_id = p_user then 'customer'::public.deal_party
    when d.seller_user_id = p_user then 'provider'::public.deal_party
    when d.org_id is not null and exists (
      select 1 from public.organization_members m where m.org_id = d.org_id and m.user_id = p_user
    ) then 'provider'::public.deal_party
  end
  from public.deals d where d.id = p_deal;
$$;

create or replace function private.my_deal_party(p_deal uuid)
returns public.deal_party language sql stable security definer set search_path = '' as $$
  select private.deal_party_of(p_deal, (select auth.uid()));
$$;

-- provider-side member who may manage the deal (org owner/manager, or the private seller)
create or replace function private.can_manage_deal(p_deal uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.deals d
    where d.id = p_deal and (
      d.seller_user_id = (select auth.uid())
      or (d.org_id is not null and private.has_org_role(d.org_id, 'manager'))
    ));
$$;

create or replace function private.can_manage_listing(p_org uuid, p_owner uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select (p_owner is not null and p_owner = (select auth.uid()))
      or (p_org is not null and private.has_org_role(p_org, 'manager'));
$$;

create or replace function private.is_blocked()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.blocked_at is not null);
$$;

grant execute on all functions in schema private to authenticated, anon;

-- ───────────── money helpers ─────────────
create or replace function private.period_to_month(p_cents bigint, p_period public.billing_period)
returns bigint language sql immutable set search_path = '' as $$
  select case p_period
    when 'month' then p_cents
    when 'week' then round(p_cents * 52.0 / 12.0)::bigint
    when 'day' then p_cents * 30 end;
$$;

-- extras: [{label, cents, period: once|week|month}]
create or replace function private.extras_sum(p_extras jsonb, p_period text)
returns bigint language sql immutable set search_path = '' as $$
  select coalesce(sum((e ->> 'cents')::bigint), 0)::bigint
  from jsonb_array_elements(coalesce(p_extras, '[]'::jsonb)) e
  where e ->> 'period' = p_period;
$$;

create or replace function private.extras_monthly(p_extras jsonb)
returns bigint language sql immutable set search_path = '' as $$
  select private.extras_sum(p_extras, 'month') + round(private.extras_sum(p_extras, 'week') * 52.0 / 12.0)::bigint;
$$;

-- ───────────── listings: computed totals + moderation guard ─────────────
create or replace function private.listings_before_write()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_admin boolean := private.is_admin(array['admin', 'moderator']::public.admin_role[]);
  v_period public.billing_period;
  v_price bigint;
  v_days int;
  v_periods int;
  v_limit int;
  v_count int;
begin
  -- owner columns must match the vehicle
  select v.org_id, v.owner_user_id into new.org_id, new.owner_user_id
  from public.vehicles v where v.id = new.vehicle_id;
  if new.org_id is null and new.owner_user_id is null then
    raise exception 'vehicle_not_found';
  end if;

  if not v_admin and (select auth.uid()) is not null then
    if tg_op = 'INSERT' and new.status not in ('draft', 'pending') then
      raise exception 'status_not_allowed';
    end if;
    if tg_op = 'UPDATE' then
      if new.status in ('approved', 'rejected') and new.status is distinct from old.status then
        raise exception 'status_not_allowed';
      end if;
      -- material change of an approved listing goes back to moderation
      if old.status = 'approved' and new.status = 'approved' and (
        row(new.offer_type, new.price_day_cents, new.price_week_cents, new.price_month_cents, new.min_term_days,
            new.down_payment_cents, new.installment_cents, new.installment_period, new.term_count,
            new.buyout_price_cents, new.residual_cents, new.sale_price_cents, new.deposit_cents,
            new.mileage_limit_km_week, new.excess_km_cents, new.includes, new.extra_fees, new.title, new.description)
        is distinct from
        row(old.offer_type, old.price_day_cents, old.price_week_cents, old.price_month_cents, old.min_term_days,
            old.down_payment_cents, old.installment_cents, old.installment_period, old.term_count,
            old.buyout_price_cents, old.residual_cents, old.sale_price_cents, old.deposit_cents,
            old.mileage_limit_km_week, old.excess_km_cents, old.includes, old.extra_fees, old.title, old.description)
      ) then
        new.status := 'pending';
      end if;
      new.promoted_until := old.promoted_until;
      new.highlighted_until := old.highlighted_until;
      new.rejected_reason := old.rejected_reason;
    end if;
    -- plan limit for organizations
    if new.org_id is not null and new.status in ('pending', 'approved') then
      select p.max_listings into v_limit
      from public.organizations o join public.plans p on p.code = o.plan_code where o.id = new.org_id;
      select count(*) into v_count from public.listings l
      where l.org_id = new.org_id and l.status in ('pending', 'approved') and l.id <> new.id;
      if v_count >= v_limit then
        raise exception 'plan_listing_limit';
      end if;
    end if;
  end if;

  if new.status = 'approved' and new.published_at is null then
    new.published_at := now();
  end if;

  -- computed costs (never set by the seller)
  if new.offer_type = 'rent' then
    if new.price_week_cents is not null then v_period := 'week'; v_price := new.price_week_cents;
    elsif new.price_month_cents is not null then v_period := 'month'; v_price := new.price_month_cents;
    else v_period := 'day'; v_price := new.price_day_cents; end if;
    v_days := coalesce(new.min_term_days, 7);
    v_periods := case v_period when 'week' then ceil(v_days / 7.0) when 'month' then ceil(v_days / 30.0) else v_days end;
    new.monthly_cost_cents := coalesce(new.price_month_cents, private.period_to_month(v_price, v_period))
                              + private.extras_monthly(new.extra_fees);
    new.upfront_cents := new.deposit_cents + v_price + private.extras_sum(new.extra_fees, 'once');
    new.total_cost_cents := v_price * v_periods + private.extras_sum(new.extra_fees, 'once')
      + round(private.extras_monthly(new.extra_fees) * (v_days / 30.0))::bigint;
  elsif new.offer_type = 'rent_to_own' then
    new.monthly_cost_cents := private.period_to_month(new.installment_cents, new.installment_period)
                              + private.extras_monthly(new.extra_fees);
    new.upfront_cents := coalesce(new.down_payment_cents, 0) + new.deposit_cents + new.installment_cents
                         + private.extras_sum(new.extra_fees, 'once');
    v_days := case new.installment_period when 'week' then new.term_count * 7 when 'month' then new.term_count * 30 else new.term_count end;
    new.total_cost_cents := coalesce(new.down_payment_cents, 0) + new.installment_cents * new.term_count
      + coalesce(new.buyout_price_cents, 0) + private.extras_sum(new.extra_fees, 'once')
      + round(private.extras_monthly(new.extra_fees) * (v_days / 30.0))::bigint;
  else
    new.monthly_cost_cents := null;
    new.upfront_cents := new.sale_price_cents + private.extras_sum(new.extra_fees, 'once');
    new.total_cost_cents := new.upfront_cents;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger listings_before_write before insert or update on public.listings
for each row execute function private.listings_before_write();

create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end; $$;

create trigger deals_touch before update on public.deals for each row execute function private.touch_updated_at();
create trigger reports_touch before update on public.reports for each row execute function private.touch_updated_at();

-- ───────────── append-only guards ─────────────
create or replace function private.forbid_change()
returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'append_only'; end; $$;

create trigger deal_events_append_only before update or delete on public.deal_events
for each row execute function private.forbid_change();
create trigger deal_terms_versions_immutable before update on public.deal_terms_versions
for each row execute function private.forbid_change();
create trigger deal_confirmations_immutable before update on public.deal_confirmations
for each row execute function private.forbid_change();
create trigger admin_audit_append_only before update or delete on public.admin_audit_log
for each row execute function private.forbid_change();

-- ───────────── new user → profile ─────────────
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_role text := coalesce(new.raw_user_meta_data ->> 'role', 'driver');
  v_locale text := coalesce(new.raw_user_meta_data ->> 'locale', 'en');
begin
  insert into public.profiles (id, full_name, locale, is_demo)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''),
          case when v_locale in ('en', 'lt', 'ru') then v_locale else 'en' end,
          coalesce((new.raw_app_meta_data ->> 'is_demo')::boolean, false));
  -- self-service roles only; admin roles are never taken from metadata
  if v_role in ('driver', 'seller', 'fleet') then
    insert into public.user_roles (user_id, role) values (new.id, v_role::public.app_role);
  else
    insert into public.user_roles (user_id, role) values (new.id, 'driver');
  end if;
  insert into public.notification_preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function private.handle_new_user();

-- ───────────── notifications ─────────────
create or replace function private.notify(p_user uuid, p_type text, p_params jsonb, p_link text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_email text;
  v_locale text;
  v_pref public.notification_preferences%rowtype;
  v_demo boolean;
begin
  select p.locale, p.is_demo into v_locale, v_demo from public.profiles p where p.id = p_user;
  insert into public.notifications (user_id, type, params, link, is_demo)
  values (p_user, p_type, coalesce(p_params, '{}'::jsonb), p_link, coalesce(v_demo, false));

  select * into v_pref from public.notification_preferences where user_id = p_user;
  select u.email into v_email from auth.users u where u.id = p_user;
  if v_email is not null and coalesce(v_pref.email_enabled, true)
     and (v_pref.user_id is null or p_type = any (v_pref.email_types)) then
    insert into public.email_outbox (user_id, to_email, template, locale, params, status)
    values (p_user, v_email, p_type, coalesce(v_locale, 'en'), coalesce(p_params, '{}'::jsonb) || jsonb_build_object('link', p_link),
            case when coalesce(v_demo, false) then 'skipped' else 'queued' end);
  end if;
end;
$$;

-- notify every provider-side person of a deal (org owners/managers or the private seller), except the actor
create or replace function private.notify_provider(p_deal uuid, p_type text, p_params jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare r record; d public.deals%rowtype;
begin
  select * into d from public.deals where id = p_deal;
  for r in
    select d.seller_user_id as uid where d.seller_user_id is not null
    union
    select m.user_id from public.organization_members m
    where d.org_id is not null and m.org_id = d.org_id and m.role in ('owner', 'manager')
  loop
    if r.uid is distinct from (select auth.uid()) then
      perform private.notify(r.uid, p_type, p_params || jsonb_build_object('deal', d.number), '/app/deals/' || d.number);
    end if;
  end loop;
end;
$$;

create or replace function private.notify_customer(p_deal uuid, p_type text, p_params jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare d public.deals%rowtype;
begin
  select * into d from public.deals where id = p_deal;
  if d.customer_id is distinct from (select auth.uid()) then
    perform private.notify(d.customer_id, p_type, p_params || jsonb_build_object('deal', d.number), '/app/deals/' || d.number);
  end if;
end;
$$;

create or replace function private.notify_other_party(p_deal uuid, p_type text, p_params jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.notify_customer(p_deal, p_type, p_params);
  perform private.notify_provider(p_deal, p_type, p_params);
end;
$$;

create or replace function private.log_event(p_deal uuid, p_type text, p_data jsonb default '{}'::jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.deal_events (deal_id, actor_id, type, data) values (p_deal, (select auth.uid()), p_type, coalesce(p_data, '{}'::jsonb));
$$;

-- ───────────── terms ─────────────
create or replace function private.terms_hash(p_terms jsonb)
returns text language sql immutable set search_path = '' as $$
  select encode(extensions.digest(p_terms::text, 'sha256'), 'hex');
$$;

create or replace function private.terms_from_listing(p_listing uuid, p_term_weeks int, p_start date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  l public.listings%rowtype;
  v_period text; v_price bigint; v_weeks int; v_periods int;
begin
  select * into l from public.listings where id = p_listing;
  if l.offer_type = 'rent' then
    if l.price_week_cents is not null then v_period := 'week'; v_price := l.price_week_cents;
    elsif l.price_month_cents is not null then v_period := 'month'; v_price := l.price_month_cents;
    else v_period := 'day'; v_price := l.price_day_cents; end if;
    v_weeks := greatest(coalesce(p_term_weeks, ceil(coalesce(l.min_term_days, 28) / 7.0)::int), ceil(coalesce(l.min_term_days, 1) / 7.0)::int, 1);
    v_periods := case v_period when 'week' then v_weeks when 'month' then ceil(v_weeks / 4.345)::int else v_weeks * 7 end;
  end if;
  return jsonb_strip_nulls(jsonb_build_object(
    'offer_type', l.offer_type,
    'currency', l.currency,
    'billing_period', v_period,
    'price_cents', v_price,
    'term_periods', v_periods,
    'deposit_cents', l.deposit_cents,
    'down_payment_cents', l.down_payment_cents,
    'installment_cents', l.installment_cents,
    'installment_period', l.installment_period,
    'term_count', l.term_count,
    'buyout_price_cents', l.buyout_price_cents,
    'residual_cents', l.residual_cents,
    'sale_price_cents', l.sale_price_cents,
    'mileage_limit_km_week', l.mileage_limit_km_week,
    'excess_km_cents', l.excess_km_cents,
    'includes', l.includes,
    'extra_fees', l.extra_fees,
    'deposit_return_terms', nullif(l.deposit_return_terms, ''),
    'return_terms', nullif(l.return_terms, ''),
    'start_date', coalesce(p_start, l.available_from, current_date)
  ));
end;
$$;

-- whitelist + validate terms proposed by a party
create or replace function private.clean_terms(p_terms jsonb, p_offer public.offer_type)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  v_out jsonb := '{}'::jsonb;
  k text;
  v_money text[] := array['price_cents', 'deposit_cents', 'down_payment_cents', 'installment_cents',
                          'buyout_price_cents', 'residual_cents', 'sale_price_cents', 'excess_km_cents'];
  v_ints text[] := array['term_periods', 'term_count', 'mileage_limit_km_week'];
  e jsonb;
  v_extras jsonb := '[]'::jsonb;
begin
  foreach k in array v_money loop
    if p_terms ? k and jsonb_typeof(p_terms -> k) = 'number' then
      if (p_terms ->> k)::numeric < 0 or (p_terms ->> k)::numeric > 100000000 or (p_terms ->> k)::numeric <> trunc((p_terms ->> k)::numeric) then
        raise exception 'invalid_amount:%', k;
      end if;
      v_out := v_out || jsonb_build_object(k, (p_terms ->> k)::bigint);
    end if;
  end loop;
  foreach k in array v_ints loop
    if p_terms ? k and jsonb_typeof(p_terms -> k) = 'number' then
      if (p_terms ->> k)::numeric < 0 or (p_terms ->> k)::numeric > (case when k = 'mileage_limit_km_week' then 100000 else 1000 end) then raise exception 'invalid_number:%', k; end if;
      v_out := v_out || jsonb_build_object(k, (p_terms ->> k)::int);
    end if;
  end loop;
  if p_terms ->> 'billing_period' in ('day', 'week', 'month') then
    v_out := v_out || jsonb_build_object('billing_period', p_terms ->> 'billing_period');
  end if;
  if p_terms ->> 'installment_period' in ('day', 'week', 'month') then
    v_out := v_out || jsonb_build_object('installment_period', p_terms ->> 'installment_period');
  end if;
  if p_terms ? 'start_date' then
    v_out := v_out || jsonb_build_object('start_date', (p_terms ->> 'start_date')::date);
  end if;
  if jsonb_typeof(p_terms -> 'includes') = 'object' then
    v_out := v_out || jsonb_build_object('includes', jsonb_build_object(
      'commercial_insurance', coalesce((p_terms -> 'includes' ->> 'commercial_insurance')::boolean, false),
      'maintenance', coalesce((p_terms -> 'includes' ->> 'maintenance')::boolean, false),
      'tyres', coalesce((p_terms -> 'includes' ->> 'tyres')::boolean, false),
      'roadside', coalesce((p_terms -> 'includes' ->> 'roadside')::boolean, false)));
  end if;
  if jsonb_typeof(p_terms -> 'extra_fees') = 'array' then
    for e in select * from jsonb_array_elements(p_terms -> 'extra_fees') loop
      if e ->> 'period' not in ('once', 'week', 'month') or (e ->> 'cents')::bigint < 0
         or char_length(coalesce(e ->> 'label', '')) not between 1 and 80 then
        raise exception 'invalid_extra_fee';
      end if;
      v_extras := v_extras || jsonb_build_array(jsonb_build_object('label', e ->> 'label', 'cents', (e ->> 'cents')::bigint, 'period', e ->> 'period'));
    end loop;
    v_out := v_out || jsonb_build_object('extra_fees', v_extras);
  end if;
  foreach k in array array['deposit_return_terms', 'return_terms'] loop
    if jsonb_typeof(p_terms -> k) = 'string' and char_length(p_terms ->> k) <= 2000 then
      v_out := v_out || jsonb_build_object(k, p_terms ->> k);
    end if;
  end loop;
  v_out := v_out || jsonb_build_object('offer_type', p_offer, 'currency', 'EUR');
  if p_offer = 'rent' and (not v_out ? 'price_cents' or not v_out ? 'billing_period' or not v_out ? 'term_periods') then
    raise exception 'incomplete_terms';
  elsif p_offer = 'rent_to_own' and (not v_out ? 'installment_cents' or not v_out ? 'installment_period' or not v_out ? 'term_count') then
    raise exception 'incomplete_terms';
  elsif p_offer = 'sale' and not v_out ? 'sale_price_cents' then
    raise exception 'incomplete_terms';
  end if;
  return v_out;
end;
$$;

-- ───────────── schedule generation ─────────────
create or replace function private.add_period(p_date date, p_period text, p_n int)
returns date language sql immutable set search_path = '' as $$
  select (case p_period
    when 'week' then p_date + (p_n * 7)
    when 'month' then (p_date + make_interval(months => p_n))::date
    else p_date + p_n end);
$$;

create or replace function private.generate_obligations(p_deal uuid, p_version int, p_from date)
returns void language plpgsql security definer set search_path = '' as $$
declare
  d public.deals%rowtype;
  t jsonb;
  v_start date;
  v_seq int := 0;
  i int;
  v_due date;
  e jsonb;
  v_rule public.commission_rules%rowtype;
  o record;
  v_fee bigint;
  v_fee_total bigint := 0;
  v_first boolean := true;
begin
  select * into d from public.deals where id = p_deal;
  select terms into t from public.deal_terms_versions where deal_id = p_deal and version = p_version;
  v_start := coalesce(d.start_date, (t ->> 'start_date')::date, current_date);

  -- obligations from the previous version that are still open in the future are cancelled
  update public.payment_obligations po set cancelled_at = now()
  where po.deal_id = p_deal and po.cancelled_at is null and po.terms_version <> p_version
    and po.due_date >= p_from
    and not exists (select 1 from public.payments p where p.obligation_id = po.id and p.status = 'succeeded')
    and not exists (select 1 from public.offplatform_receipts r where r.obligation_id = po.id);
  delete from public.platform_fees f
  using public.payment_obligations po
  where f.obligation_id = po.id and po.deal_id = p_deal and po.cancelled_at is not null and f.status = 'expected';

  if coalesce((t ->> 'deposit_cents')::bigint, 0) > 0 and v_start >= p_from then
    v_seq := v_seq + 1;
    insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
    values (p_deal, v_seq, 'deposit', v_start, (t ->> 'deposit_cents')::bigint, 'deposit', p_version);
  end if;

  if t ->> 'offer_type' = 'rent' then
    for i in 0 .. ((t ->> 'term_periods')::int - 1) loop
      v_due := private.add_period(v_start, t ->> 'billing_period', i);
      continue when v_due < p_from;
      v_seq := v_seq + 1;
      insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
      values (p_deal, v_seq, 'rent', v_due, (t ->> 'price_cents')::bigint, 'rent_period:' || (i + 1), p_version);
    end loop;
  elsif t ->> 'offer_type' = 'rent_to_own' then
    if coalesce((t ->> 'down_payment_cents')::bigint, 0) > 0 and v_start >= p_from then
      v_seq := v_seq + 1;
      insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
      values (p_deal, v_seq, 'down_payment', v_start, (t ->> 'down_payment_cents')::bigint, 'down_payment', p_version);
    end if;
    for i in 0 .. ((t ->> 'term_count')::int - 1) loop
      v_due := private.add_period(v_start, t ->> 'installment_period', i);
      continue when v_due < p_from;
      v_seq := v_seq + 1;
      insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
      values (p_deal, v_seq, 'installment', v_due, (t ->> 'installment_cents')::bigint, 'installment:' || (i + 1), p_version);
    end loop;
    if coalesce((t ->> 'buyout_price_cents')::bigint, 0) > 0 then
      v_seq := v_seq + 1;
      insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
      values (p_deal, v_seq, 'buyout',
              private.add_period(v_start, t ->> 'installment_period', (t ->> 'term_count')::int),
              (t ->> 'buyout_price_cents')::bigint, 'buyout', p_version);
    end if;
  else
    v_seq := v_seq + 1;
    insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
    values (p_deal, v_seq, 'sale_price', greatest(v_start, p_from), (t ->> 'sale_price_cents')::bigint, 'sale_price', p_version);
  end if;

  -- extras: once at start, recurring each week/month during the deal
  for e in select * from jsonb_array_elements(coalesce(t -> 'extra_fees', '[]'::jsonb)) loop
    if e ->> 'period' = 'once' then
      if v_start >= p_from then
        v_seq := v_seq + 1;
        insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
        values (p_deal, v_seq, 'extra', v_start, (e ->> 'cents')::bigint, e ->> 'label', p_version);
      end if;
    else
      for i in 0 .. greatest(
        case when t ->> 'offer_type' = 'rent' then
          case t ->> 'billing_period' when 'week' then (t ->> 'term_periods')::int when 'month' then (t ->> 'term_periods')::int * 4 else ceil((t ->> 'term_periods')::int / 7.0)::int end
        when t ->> 'offer_type' = 'rent_to_own' then
          case t ->> 'installment_period' when 'week' then (t ->> 'term_count')::int when 'month' then (t ->> 'term_count')::int * 4 else ceil((t ->> 'term_count')::int / 7.0)::int end
        else 0 end
        / case when e ->> 'period' = 'month' then 4 else 1 end - 1, -1) loop
        v_due := private.add_period(v_start, e ->> 'period', i);
        continue when v_due < p_from;
        v_seq := v_seq + 1;
        insert into public.payment_obligations (deal_id, seq, kind, due_date, amount_cents, description, terms_version)
        values (p_deal, v_seq, 'extra', v_due, (e ->> 'cents')::bigint, e ->> 'label', p_version);
      end loop;
    end if;
  end loop;

  -- expected platform fee per obligation (deposits are not a fee basis)
  select * into v_rule from public.commission_rules where offer_type = d.offer_type;
  select coalesce(sum(f.amount_cents), 0) into v_fee_total from public.platform_fees f where f.deal_id = p_deal;
  v_first := not exists (select 1 from public.platform_fees f where f.deal_id = p_deal);
  for o in
    select * from public.payment_obligations
    where deal_id = p_deal and terms_version = p_version and cancelled_at is null and kind <> 'deposit'
    order by seq
  loop
    v_fee := round(o.amount_cents * coalesce(v_rule.rate_bp, 0) / 10000.0)::bigint
             + case when v_first then coalesce(v_rule.fixed_cents, 0) else 0 end;
    if v_rule.cap_cents is not null then
      v_fee := least(v_fee, greatest(v_rule.cap_cents - v_fee_total, 0));
    end if;
    v_fee_total := v_fee_total + v_fee;
    insert into public.platform_fees (deal_id, obligation_id, org_id, seller_user_id, basis_cents, rate_bp, fixed_cents, amount_cents)
    values (p_deal, o.id, d.org_id, d.seller_user_id, o.amount_cents, coalesce(v_rule.rate_bp, 0),
            case when v_first then coalesce(v_rule.fixed_cents, 0) else 0 end, v_fee);
    v_first := false;
  end loop;
end;
$$;

-- ───────────── deal RPCs (callable by authenticated users) ─────────────
create or replace function public.request_deal(p_listing uuid, p_message text default '', p_desired_start date default null, p_term_weeks int default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  l public.listings%rowtype;
  v_uid uuid := (select auth.uid());
  v_deal uuid;
  v_number text;
  v_terms jsonb;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if private.is_blocked() then raise exception 'blocked'; end if;
  select * into l from public.listings where id = p_listing;
  if l.id is null or l.status <> 'approved' then raise exception 'listing_unavailable'; end if;
  if l.owner_user_id = v_uid or (l.org_id is not null and exists (
      select 1 from public.organization_members m where m.org_id = l.org_id and m.user_id = v_uid)) then
    raise exception 'own_listing';
  end if;
  if exists (select 1 from public.deals d where d.listing_id = p_listing and d.customer_id = v_uid
             and d.status not in ('completed', 'rejected', 'cancelled')) then
    raise exception 'duplicate_request';
  end if;
  if p_term_weeks is not null and (p_term_weeks < 1 or p_term_weeks > 520) then raise exception 'invalid_term'; end if;
  if p_desired_start is not null and p_desired_start < current_date then raise exception 'invalid_start'; end if;

  v_number := 'MZ-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.deal_number_seq')::text, 6, '0');
  insert into public.deals (number, listing_id, vehicle_id, offer_type, customer_id, org_id, seller_user_id,
                            status, message, desired_start, desired_term_weeks, current_version)
  values (v_number, l.id, l.vehicle_id, l.offer_type, v_uid, l.org_id, l.owner_user_id,
          'requested', left(coalesce(p_message, ''), 2000), p_desired_start, p_term_weeks, null)
  returning id into v_deal;

  v_terms := private.terms_from_listing(l.id, p_term_weeks, p_desired_start);
  insert into public.deal_terms_versions (deal_id, version, terms, terms_hash, proposed_by, proposed_party, change_reason)
  values (v_deal, 1, v_terms, private.terms_hash(v_terms), null, 'provider', 'listing_terms');
  update public.deals set pending_version = 1 where id = v_deal;

  perform private.log_event(v_deal, 'request_created', jsonb_build_object('version', 1));
  perform private.notify_provider(v_deal, 'deal_request', jsonb_build_object('title', l.title));
  return v_number;
end;
$$;

create or replace function public.deal_mark_received(p_deal uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_manage_deal(p_deal) then raise exception 'forbidden'; end if;
  update public.deals set status = 'received' where id = p_deal and status = 'requested';
  if found then
    perform private.log_event(p_deal, 'request_received');
    perform private.notify_customer(p_deal, 'deal_status', jsonb_build_object('status', 'received'));
  end if;
end;
$$;

create or replace function public.deal_propose_terms(p_deal uuid, p_terms jsonb, p_reason text default '')
returns int language plpgsql security definer set search_path = '' as $$
declare
  d public.deals%rowtype;
  v_party public.deal_party := private.my_deal_party(p_deal);
  v_terms jsonb;
  v_version int;
begin
  if v_party is null then raise exception 'forbidden'; end if;
  if v_party = 'provider' and not private.can_manage_deal(p_deal) then raise exception 'forbidden'; end if;
  select * into d from public.deals where id = p_deal for update;
  if d.status in ('completed', 'rejected', 'cancelled') then raise exception 'deal_closed'; end if;
  if d.status = 'active' and char_length(coalesce(p_reason, '')) < 3 then raise exception 'reason_required'; end if;
  v_terms := private.clean_terms(p_terms, d.offer_type);
  select coalesce(max(version), 0) + 1 into v_version from public.deal_terms_versions where deal_id = p_deal;
  insert into public.deal_terms_versions (deal_id, version, terms, terms_hash, proposed_by, proposed_party, change_reason)
  values (p_deal, v_version, v_terms, private.terms_hash(v_terms), (select auth.uid()), v_party, left(coalesce(p_reason, ''), 1000));
  -- proposer confirms their own proposal implicitly
  insert into public.deal_confirmations (deal_id, version, party, user_id, terms_hash)
  values (p_deal, v_version, v_party, (select auth.uid()), private.terms_hash(v_terms));
  update public.deals set pending_version = v_version,
    status = case when status in ('requested', 'received', 'documents_ready', 'confirmed') then 'terms_proposed'::public.deal_status else status end
  where id = p_deal;
  perform private.log_event(p_deal, 'terms_proposed', jsonb_build_object('version', v_version, 'party', v_party, 'reason', p_reason));
  perform private.notify_other_party(p_deal, 'terms_proposed', jsonb_build_object('version', v_version));
  return v_version;
end;
$$;

create or replace function public.deal_confirm_terms(p_deal uuid, p_version int)
returns void language plpgsql security definer set search_path = '' as $$
declare
  d public.deals%rowtype;
  v_party public.deal_party := private.my_deal_party(p_deal);
  v_hash text;
  v_both boolean;
begin
  if v_party is null then raise exception 'forbidden'; end if;
  if v_party = 'provider' and not private.can_manage_deal(p_deal) then raise exception 'forbidden'; end if;
  select * into d from public.deals where id = p_deal for update;
  if d.pending_version is distinct from p_version then raise exception 'version_not_pending'; end if;
  select terms_hash into v_hash from public.deal_terms_versions where deal_id = p_deal and version = p_version;
  insert into public.deal_confirmations (deal_id, version, party, user_id, terms_hash)
  values (p_deal, p_version, v_party, (select auth.uid()), v_hash)
  on conflict do nothing;
  perform private.log_event(p_deal, 'terms_confirmed', jsonb_build_object('version', p_version, 'party', v_party, 'hash', v_hash));

  select count(*) = 2 into v_both from public.deal_confirmations where deal_id = p_deal and version = p_version;
  if v_both then
    if d.status = 'active' then
      update public.deals set current_version = p_version, pending_version = null where id = p_deal;
      perform private.generate_obligations(p_deal, p_version, current_date);
      perform private.log_event(p_deal, 'terms_change_applied', jsonb_build_object('version', p_version));
    else
      update public.deals set current_version = p_version, pending_version = null,
        status = case when status = 'documents_ready' then 'documents_ready'::public.deal_status else 'confirmed'::public.deal_status end
      where id = p_deal;
      perform private.log_event(p_deal, 'terms_agreed', jsonb_build_object('version', p_version));
    end if;
    perform private.notify_other_party(p_deal, 'terms_confirmed', jsonb_build_object('version', p_version));
  else
    perform private.notify_other_party(p_deal, 'terms_proposed', jsonb_build_object('version', p_version));
  end if;
end;
$$;

create or replace function public.deal_decline_terms(p_deal uuid, p_version int, p_reason text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare d public.deals%rowtype; v_party public.deal_party := private.my_deal_party(p_deal);
begin
  if v_party is null then raise exception 'forbidden'; end if;
  select * into d from public.deals where id = p_deal for update;
  if d.pending_version is distinct from p_version then raise exception 'version_not_pending'; end if;
  update public.deals set pending_version = null,
    status = case when status = 'terms_proposed' and current_version is null then 'received'::public.deal_status
                  when status = 'terms_proposed' then 'confirmed'::public.deal_status else status end
  where id = p_deal;
  perform private.log_event(p_deal, 'terms_declined', jsonb_build_object('version', p_version, 'party', v_party, 'reason', p_reason));
  perform private.notify_other_party(p_deal, 'terms_declined', jsonb_build_object('version', p_version));
end;
$$;

create or replace function public.deal_set_documents_ready(p_deal uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_manage_deal(p_deal) then raise exception 'forbidden'; end if;
  update public.deals set status = 'documents_ready' where id = p_deal and status = 'confirmed' and current_version is not null;
  if not found then raise exception 'invalid_state'; end if;
  perform private.log_event(p_deal, 'documents_ready');
  perform private.notify_customer(p_deal, 'deal_status', jsonb_build_object('status', 'documents_ready'));
end;
$$;

create or replace function public.deal_activate(p_deal uuid, p_start date default null)
returns void language plpgsql security definer set search_path = '' as $$
declare d public.deals%rowtype; t jsonb; v_start date;
begin
  if not private.can_manage_deal(p_deal) then raise exception 'forbidden'; end if;
  select * into d from public.deals where id = p_deal for update;
  if d.status not in ('confirmed', 'documents_ready') or d.current_version is null or d.pending_version is not null then
    raise exception 'invalid_state';
  end if;
  select terms into t from public.deal_terms_versions where deal_id = p_deal and version = d.current_version;
  v_start := coalesce(p_start, (t ->> 'start_date')::date, current_date);
  update public.deals set status = 'active', activated_at = now(), start_date = v_start where id = p_deal;
  perform private.generate_obligations(p_deal, d.current_version, v_start);
  update public.deals set end_date = (select max(due_date) from public.payment_obligations where deal_id = p_deal and cancelled_at is null)
  where id = p_deal;
  perform private.log_event(p_deal, 'deal_activated', jsonb_build_object('start_date', v_start, 'version', d.current_version));
  perform private.notify_customer(p_deal, 'deal_status', jsonb_build_object('status', 'active'));
end;
$$;

create or replace function public.deal_complete(p_deal uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_manage_deal(p_deal) then raise exception 'forbidden'; end if;
  update public.deals set status = 'completed', completed_at = now(), pending_version = null where id = p_deal and status = 'active';
  if not found then raise exception 'invalid_state'; end if;
  update public.payment_obligations po set cancelled_at = now()
  where po.deal_id = p_deal and po.cancelled_at is null and po.due_date > current_date
    and not exists (select 1 from public.payments p where p.obligation_id = po.id and p.status = 'succeeded')
    and not exists (select 1 from public.offplatform_receipts r where r.obligation_id = po.id);
  delete from public.platform_fees f using public.payment_obligations po
  where f.obligation_id = po.id and po.deal_id = p_deal and po.cancelled_at is not null and f.status = 'expected';
  perform private.log_event(p_deal, 'deal_completed');
  perform private.notify_customer(p_deal, 'deal_completed', '{}'::jsonb);
end;
$$;

create or replace function public.deal_cancel(p_deal uuid, p_reason text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare d public.deals%rowtype; v_party public.deal_party := private.my_deal_party(p_deal);
begin
  if v_party is null then raise exception 'forbidden'; end if;
  if v_party = 'provider' and not private.can_manage_deal(p_deal) then raise exception 'forbidden'; end if;
  select * into d from public.deals where id = p_deal for update;
  if d.status in ('active', 'completed', 'rejected', 'cancelled') then raise exception 'invalid_state'; end if;
  update public.deals set
    status = case when v_party = 'provider' then 'rejected'::public.deal_status else 'cancelled'::public.deal_status end,
    pending_version = null, closed_reason = left(coalesce(p_reason, ''), 1000)
  where id = p_deal;
  perform private.log_event(p_deal, case when v_party = 'provider' then 'deal_rejected' else 'deal_cancelled' end,
                            jsonb_build_object('reason', p_reason));
  perform private.notify_other_party(p_deal, 'deal_status',
    jsonb_build_object('status', case when v_party = 'provider' then 'rejected' else 'cancelled' end));
end;
$$;

create or replace function public.record_offplatform_receipt(p_obligation uuid, p_amount bigint, p_received_on date, p_method text, p_note text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare o public.payment_obligations%rowtype; v_id uuid;
begin
  select * into o from public.payment_obligations where id = p_obligation;
  if o.id is null or not private.can_manage_deal(o.deal_id) then raise exception 'forbidden'; end if;
  if o.cancelled_at is not null then raise exception 'obligation_cancelled'; end if;
  if p_amount <= 0 or p_amount > o.amount_cents then raise exception 'invalid_amount'; end if;
  if p_received_on > current_date then raise exception 'invalid_date'; end if;
  insert into public.offplatform_receipts (obligation_id, deal_id, amount_cents, received_on, method, note, recorded_by)
  values (o.id, o.deal_id, p_amount, p_received_on, p_method, left(coalesce(p_note, ''), 500), (select auth.uid()))
  returning id into v_id;
  -- commission applies only to payments made through MOROZA
  update public.platform_fees set status = 'waived' where obligation_id = o.id and status = 'expected';
  perform private.log_event(o.deal_id, 'offplatform_receipt_recorded', jsonb_build_object('obligation', o.id, 'amount_cents', p_amount, 'method', p_method));
  perform private.notify_customer(o.deal_id, 'receipt_recorded', jsonb_build_object('amount_cents', p_amount));
  return v_id;
end;
$$;

create or replace function public.respond_offplatform_receipt(p_receipt uuid, p_confirm boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.offplatform_receipts%rowtype;
begin
  select * into r from public.offplatform_receipts where id = p_receipt;
  if r.id is null or private.my_deal_party(r.deal_id) is distinct from 'customer' then raise exception 'forbidden'; end if;
  if r.customer_confirmed_at is not null or r.customer_disputed_at is not null then raise exception 'already_answered'; end if;
  if p_confirm then
    update public.offplatform_receipts set customer_confirmed_at = now() where id = p_receipt;
  else
    update public.offplatform_receipts set customer_disputed_at = now() where id = p_receipt;
  end if;
  perform private.log_event(r.deal_id, case when p_confirm then 'receipt_confirmed' else 'receipt_disputed' end,
                            jsonb_build_object('receipt', p_receipt));
  perform private.notify_provider(r.deal_id, case when p_confirm then 'receipt_confirmed' else 'receipt_disputed' end, '{}'::jsonb);
end;
$$;

-- messages: insert via RLS; trigger logs agreements and notifies
create or replace function private.deal_message_after_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.is_agreement then
    perform private.log_event(new.deal_id, 'agreement_noted', jsonb_build_object('message', new.id, 'text', left(new.body, 500)));
  end if;
  perform private.notify_other_party(new.deal_id, 'new_message', '{}'::jsonb);
  return new;
end;
$$;
create trigger deal_messages_after_insert after insert on public.deal_messages
for each row execute function private.deal_message_after_insert();

create or replace function private.deal_document_after_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.log_event(new.deal_id, 'document_uploaded', jsonb_build_object('file', new.file_name, 'kind', new.kind));
  perform private.notify_other_party(new.deal_id, 'document_uploaded', jsonb_build_object('file', new.file_name));
  return new;
end;
$$;
create trigger deal_documents_after_insert after insert on public.deal_documents
for each row execute function private.deal_document_after_insert();

-- ───────────── organizations ─────────────
create or replace function public.create_organization(p_name text, p_slug text, p_kind public.org_kind, p_city smallint,
  p_company_code text default null, p_vat_code text default null, p_phone text default null, p_email text default null,
  p_description text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_id uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if private.is_blocked() then raise exception 'blocked'; end if;
  if (select count(*) from public.organization_members where user_id = v_uid and role = 'owner') >= 3 then
    raise exception 'too_many_organizations';
  end if;
  insert into public.organizations (kind, name, slug, city_id, company_code, vat_code, phone, email, description, created_by)
  values (p_kind, trim(p_name), lower(p_slug), p_city, p_company_code, p_vat_code, p_phone, p_email, coalesce(p_description, ''), v_uid)
  returning id into v_id;
  insert into public.organization_members (org_id, user_id, role) values (v_id, v_uid, 'owner');
  insert into public.subscriptions (org_id, plan_code, status) values (v_id, 'start', 'active');
  insert into public.user_roles (user_id, role) values (v_uid, 'fleet') on conflict do nothing;
  return v_id;
end;
$$;

create or replace function public.org_add_member(p_org uuid, p_email text, p_role public.member_role)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid; v_max int; v_count int;
begin
  if not private.has_org_role(p_org, 'owner') then raise exception 'forbidden'; end if;
  if p_role = 'owner' then raise exception 'forbidden'; end if;
  select u.id into v_user from auth.users u where lower(u.email) = lower(trim(p_email));
  if v_user is null then raise exception 'user_not_found'; end if;
  select p.max_members into v_max from public.organizations o join public.plans p on p.code = o.plan_code where o.id = p_org;
  select count(*) into v_count from public.organization_members where org_id = p_org;
  if v_count >= v_max then raise exception 'plan_member_limit'; end if;
  insert into public.organization_members (org_id, user_id, role) values (p_org, v_user, p_role)
  on conflict (org_id, user_id) do update set role = excluded.role;
  insert into public.user_roles (user_id, role) values (v_user, 'fleet') on conflict do nothing;
  perform private.notify(v_user, 'org_member_added', jsonb_build_object('org', (select name from public.organizations where id = p_org)), '/app/fleet');
end;
$$;

create or replace function public.org_remove_member(p_org uuid, p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_org_role(p_org, 'owner') then raise exception 'forbidden'; end if;
  if p_user = (select auth.uid()) then raise exception 'cannot_remove_self'; end if;
  delete from public.organization_members where org_id = p_org and user_id = p_user and role <> 'owner';
end;
$$;

create or replace function public.request_plan_change(p_org uuid, p_plan text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_price bigint;
begin
  if not private.has_org_role(p_org, 'owner') then raise exception 'forbidden'; end if;
  select price_cents into v_price from public.plans where code = p_plan and active;
  if v_price is null then raise exception 'plan_not_found'; end if;
  if v_price = 0 then
    update public.organizations set plan_code = p_plan where id = p_org;
    update public.subscriptions set plan_code = p_plan, status = 'active', requested_plan_code = null, updated_at = now() where org_id = p_org;
    return 'active';
  end if;
  -- paid plans become active only after a confirmed payment (provider webhook) or a finance manager's manual activation
  update public.subscriptions set requested_plan_code = p_plan, updated_at = now() where org_id = p_org;
  return 'pending_payment';
end;
$$;

create or replace function public.submit_verification(p_org uuid, p_note text, p_paths text[])
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not private.has_org_role(p_org, 'owner') then raise exception 'forbidden'; end if;
  if exists (select 1 from public.verification_requests where org_id = p_org and status = 'pending') then
    raise exception 'already_pending';
  end if;
  insert into public.verification_requests (org_id, submitted_by, note, document_paths)
  values (p_org, (select auth.uid()), left(coalesce(p_note, ''), 2000), coalesce(p_paths, '{}'))
  returning id into v_id;
  update public.organizations set status = 'pending' where id = p_org and status in ('unverified', 'rejected');
  return v_id;
end;
$$;

create or replace function public.track_listing_view(p_listing uuid)
returns void language sql security definer set search_path = '' as $$
  insert into public.listing_stats (listing_id, day, views)
  select p_listing, current_date, 1 where exists (select 1 from public.listings where id = p_listing and status = 'approved')
  on conflict (listing_id, day) do update set views = public.listing_stats.views + 1;
$$;

-- generic per-key rate limiter (key built from the request IP + action)
create or replace function private.hit_rate_limit(p_action text, p_max int, p_window interval)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_ip text := coalesce(split_part(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ',', 1), 'unknown');
  v_key text := p_action || ':' || coalesce((select auth.uid())::text, v_ip);
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / extract(epoch from p_window)) * extract(epoch from p_window));
  v_hits int;
begin
  insert into private.rate_limits (key, window_start, hits) values (v_key, v_window, 1)
  on conflict (key, window_start) do update set hits = private.rate_limits.hits + 1
  returning hits into v_hits;
  if v_hits > p_max then raise exception 'rate_limited'; end if;
end;
$$;

create or replace function public.submit_contact(p_name text, p_email text, p_topic text, p_message text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.hit_rate_limit('contact', 5, interval '1 hour');
  insert into public.contact_messages (name, email, topic, message)
  values (trim(p_name), trim(p_email), coalesce(nullif(p_topic, ''), 'general'), trim(p_message));
end;
$$;

create or replace function public.submit_report(p_target_type text, p_target uuid, p_reason text, p_details text default '')
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'not_authenticated'; end if;
  perform private.hit_rate_limit('report', 10, interval '1 day');
  insert into public.reports (reporter_id, target_type, target_id, reason, details)
  values ((select auth.uid()), p_target_type, p_target, p_reason, left(coalesce(p_details, ''), 2000));
end;
$$;

-- ───────────── admin RPCs ─────────────
create or replace function private.audit(p_action text, p_type text, p_id text, p_data jsonb default '{}'::jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.admin_audit_log (admin_id, action, target_type, target_id, data)
  values ((select auth.uid()), p_action, p_type, p_id, coalesce(p_data, '{}'::jsonb));
$$;

create or replace function public.admin_moderate_listing(p_listing uuid, p_approve boolean, p_reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare l public.listings%rowtype;
begin
  if not private.is_admin(array['admin', 'moderator']::public.admin_role[]) then raise exception 'forbidden'; end if;
  update public.listings set status = case when p_approve then 'approved'::public.listing_status else 'rejected'::public.listing_status end,
    rejected_reason = case when p_approve then null else p_reason end
  where id = p_listing returning * into l;
  perform private.audit(case when p_approve then 'listing_approved' else 'listing_rejected' end, 'listing', p_listing::text,
                        jsonb_build_object('reason', p_reason));
  perform private.notify(coalesce(l.owner_user_id, l.created_by), 'listing_moderated',
    jsonb_build_object('title', l.title, 'approved', p_approve, 'reason', p_reason), '/app/listings');
end;
$$;

create or replace function public.admin_review_verification(p_request uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.verification_requests%rowtype;
begin
  if not private.is_admin(array['admin', 'moderator']::public.admin_role[]) then raise exception 'forbidden'; end if;
  update public.verification_requests set status = case when p_approve then 'approved'::public.verification_status else 'rejected'::public.verification_status end,
    reviewed_by = (select auth.uid()), reviewed_at = now(), decision_note = p_note
  where id = p_request and status = 'pending' returning * into r;
  if r.id is null then raise exception 'not_pending'; end if;
  update public.organizations set status = case when p_approve then 'verified'::public.org_status else 'rejected'::public.org_status end,
    verified_at = case when p_approve then now() else null end
  where id = r.org_id;
  perform private.audit(case when p_approve then 'org_verified' else 'org_verification_rejected' end, 'organization', r.org_id::text,
                        jsonb_build_object('note', p_note));
  perform private.notify(r.submitted_by, 'verification_reviewed', jsonb_build_object('approved', p_approve, 'note', p_note), '/app/fleet/company');
end;
$$;

create or replace function public.admin_set_org_status(p_org uuid, p_status public.org_status, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin(array['admin']::public.admin_role[]) then raise exception 'forbidden'; end if;
  update public.organizations set status = p_status where id = p_org;
  if p_status = 'suspended' then
    update public.listings set status = 'archived' where org_id = p_org and status in ('pending', 'approved');
  end if;
  perform private.audit('org_status_' || p_status, 'organization', p_org::text, jsonb_build_object('note', p_note));
end;
$$;

create or replace function public.admin_block_user(p_user uuid, p_block boolean, p_reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin(array['admin', 'support']::public.admin_role[]) then raise exception 'forbidden'; end if;
  if exists (select 1 from public.admin_users where user_id = p_user) and not private.is_admin(array[]::public.admin_role[]) then
    raise exception 'forbidden';
  end if;
  update public.profiles set blocked_at = case when p_block then now() else null end,
    blocked_reason = case when p_block then p_reason else null end where id = p_user;
  perform private.audit(case when p_block then 'user_blocked' else 'user_unblocked' end, 'user', p_user::text, jsonb_build_object('reason', p_reason));
end;
$$;

create or replace function public.admin_set_admin_role(p_user uuid, p_role public.admin_role)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin(array[]::public.admin_role[]) then raise exception 'forbidden'; end if; -- super_admin only
  if p_user = (select auth.uid()) then raise exception 'cannot_change_self'; end if;
  if p_role is null then
    delete from public.admin_users where user_id = p_user;
  else
    insert into public.admin_users (user_id, role) values (p_user, p_role)
    on conflict (user_id) do update set role = excluded.role;
  end if;
  perform private.audit('admin_role_set', 'user', p_user::text, jsonb_build_object('role', p_role));
end;
$$;

create or replace function public.admin_set_subscription(p_org uuid, p_plan text, p_status text, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin(array['admin', 'finance_manager']::public.admin_role[]) then raise exception 'forbidden'; end if;
  update public.subscriptions set plan_code = p_plan, status = p_status, requested_plan_code = null,
    current_period_end = case when p_status = 'active' then now() + interval '1 month' else current_period_end end,
    updated_at = now()
  where org_id = p_org;
  if p_status = 'active' then
    update public.organizations set plan_code = p_plan where id = p_org;
  end if;
  perform private.audit('subscription_set', 'organization', p_org::text, jsonb_build_object('plan', p_plan, 'status', p_status, 'note', p_note));
end;
$$;

create or replace function public.admin_update_report(p_report uuid, p_status public.report_status, p_resolution text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin(array['admin', 'moderator', 'support']::public.admin_role[]) then raise exception 'forbidden'; end if;
  update public.reports set status = p_status, resolution = p_resolution, handled_by = (select auth.uid()) where id = p_report;
  perform private.audit('report_' || p_status, 'report', p_report::text, jsonb_build_object('resolution', p_resolution));
end;
$$;

-- audit trigger for admin-managed configuration tables
create or replace function private.audit_config_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null then
    perform private.audit(lower(tg_op), tg_table_name,
      coalesce(to_jsonb(new), to_jsonb(old)) ->> (case tg_table_name when 'plans' then 'code' when 'promotion_products' then 'code'
        when 'commission_rules' then 'offer_type' when 'content_blocks' then 'key' else 'id' end),
      jsonb_build_object('new', to_jsonb(new), 'old', to_jsonb(old)));
  end if;
  return coalesce(new, old);
end;
$$;
create trigger audit_plans after insert or update or delete on public.plans for each row execute function private.audit_config_change();
create trigger audit_commission after insert or update or delete on public.commission_rules for each row execute function private.audit_config_change();
create trigger audit_promo_products after insert or update or delete on public.promotion_products for each row execute function private.audit_config_change();
create trigger audit_content after insert or update or delete on public.content_blocks for each row execute function private.audit_config_change();
create trigger audit_faq after insert or update or delete on public.faq_items for each row execute function private.audit_config_change();

-- ───────────── function privileges ─────────────
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
grant execute on function public.track_listing_view(uuid) to anon;
grant execute on function public.submit_contact(text, text, text, text) to anon;
-- trigger/internal helpers in private are not callable directly in a useful way, but keep them away from anon
revoke execute on function private.notify(uuid, text, jsonb, text) from anon, authenticated;
revoke execute on function private.notify_provider(uuid, text, jsonb) from anon, authenticated;
revoke execute on function private.notify_customer(uuid, text, jsonb) from anon, authenticated;
revoke execute on function private.notify_other_party(uuid, text, jsonb) from anon, authenticated;
revoke execute on function private.generate_obligations(uuid, int, date) from anon, authenticated;
revoke execute on function private.log_event(uuid, text, jsonb) from anon, authenticated;
revoke execute on function private.audit(text, text, text, jsonb) from anon, authenticated;
revoke execute on function private.hit_rate_limit(text, int, interval) from anon, authenticated;
