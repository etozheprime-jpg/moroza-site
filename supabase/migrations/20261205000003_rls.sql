-- MOROZA v6 — row level security. Every table in public has RLS enabled.

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
alter table private.rate_limits enable row level security;

-- private functions: only the RLS helpers are executable by API roles
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin(public.admin_role[]), private.org_role(uuid),
  private.has_org_role(uuid, public.member_role), private.deal_party_of(uuid, uuid), private.my_deal_party(uuid),
  private.can_manage_deal(uuid), private.can_manage_listing(uuid, uuid), private.is_blocked()
  to anon, authenticated;

-- Data API grants (RLS decides rows)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage on all sequences in schema public to authenticated;
-- tables that must never be written from the client
revoke insert, update, delete on public.payments, public.refunds, public.platform_fees, public.deal_events,
  public.deal_terms_versions, public.deal_confirmations, public.admin_audit_log, public.email_outbox,
  public.payment_obligations, public.offplatform_receipts, public.deals, public.verification_requests,
  public.subscriptions, public.admin_users, public.user_roles, public.listing_stats, public.contact_messages,
  public.reports, public.organization_members, public.organizations
from authenticated;
grant update (name, company_code, vat_code, city_id, address, phone, email, website, description, logo_path, founded_year)
  on public.organizations to authenticated;
revoke select on public.contact_messages, public.email_outbox from anon;
revoke update on public.profiles from authenticated;
grant update (full_name, phone, locale, city_id, avatar_path) on public.profiles to authenticated;
revoke insert, delete on public.profiles from authenticated;

-- ───────────── reference / public content ─────────────
create policy cities_read on public.cities for select to anon, authenticated using (true);
create policy plans_read on public.plans for select to anon, authenticated using (active or private.is_admin(array['admin', 'finance_manager']::public.admin_role[]));
create policy plans_admin on public.plans for all to authenticated
  using (private.is_admin(array['admin']::public.admin_role[])) with check (private.is_admin(array['admin']::public.admin_role[]));
create policy commission_read on public.commission_rules for select to anon, authenticated using (true);
create policy commission_admin on public.commission_rules for update to authenticated
  using (private.is_admin(array['admin', 'finance_manager']::public.admin_role[]))
  with check (private.is_admin(array['admin', 'finance_manager']::public.admin_role[]));
create policy promo_products_read on public.promotion_products for select to anon, authenticated using (active or private.is_admin());
create policy promo_products_admin on public.promotion_products for all to authenticated
  using (private.is_admin(array['admin']::public.admin_role[])) with check (private.is_admin(array['admin']::public.admin_role[]));
create policy content_read on public.content_blocks for select to anon, authenticated using (true);
create policy content_admin on public.content_blocks for all to authenticated
  using (private.is_admin(array['admin', 'moderator']::public.admin_role[])) with check (private.is_admin(array['admin', 'moderator']::public.admin_role[]));
create policy faq_read on public.faq_items for select to anon, authenticated using (published or private.is_admin());
create policy faq_admin on public.faq_items for all to authenticated
  using (private.is_admin(array['admin', 'moderator']::public.admin_role[])) with check (private.is_admin(array['admin', 'moderator']::public.admin_role[]));

-- ───────────── people ─────────────
create policy profiles_self_read on public.profiles for select to authenticated using (
  id = (select auth.uid())
  or private.is_admin()
  -- counterparties of a shared deal see each other's name
  or exists (select 1 from public.deals d where
       (d.customer_id = profiles.id and private.my_deal_party(d.id) = 'provider')
    or (d.customer_id = (select auth.uid()) and (d.seller_user_id = profiles.id
        or exists (select 1 from public.organization_members m where m.org_id = d.org_id and m.user_id = profiles.id))))
  or exists (select 1 from public.organization_members a join public.organization_members b on a.org_id = b.org_id
             where a.user_id = (select auth.uid()) and b.user_id = profiles.id)
);
create policy profiles_self_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy roles_read on public.user_roles for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());
create policy admin_users_read on public.admin_users for select to authenticated using (user_id = (select auth.uid()) or private.is_admin());

create policy prefs_self on public.notification_preferences for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ───────────── organizations ─────────────
create policy orgs_read on public.organizations for select to anon, authenticated using (
  status <> 'suspended' or private.has_org_role(id) or private.is_admin()
);
create policy orgs_update on public.organizations for update to authenticated
  using (private.has_org_role(id, 'manager')) with check (private.has_org_role(id, 'manager'));

create policy members_read on public.organization_members for select to authenticated using (
  private.has_org_role(org_id) or private.is_admin()
);
create policy verif_read on public.verification_requests for select to authenticated using (
  private.has_org_role(org_id, 'owner') or private.is_admin(array['admin', 'moderator']::public.admin_role[])
);
create policy subs_read on public.subscriptions for select to authenticated using (
  private.has_org_role(org_id, 'manager') or private.is_admin(array['admin', 'finance_manager']::public.admin_role[])
);

-- ───────────── vehicles & listings ─────────────
create policy vehicles_read on public.vehicles for select to anon, authenticated using (
  exists (select 1 from public.listings l where l.vehicle_id = vehicles.id and l.status = 'approved')
  or private.can_manage_listing(org_id, owner_user_id)
  or (org_id is not null and private.has_org_role(org_id))
  or exists (select 1 from public.deals d where d.vehicle_id = vehicles.id and d.customer_id = (select auth.uid()))
  or private.is_admin()
);
create policy vehicles_insert on public.vehicles for insert to authenticated with check (
  not private.is_blocked() and private.can_manage_listing(org_id, owner_user_id)
);
create policy vehicles_update on public.vehicles for update to authenticated
  using (private.can_manage_listing(org_id, owner_user_id)) with check (private.can_manage_listing(org_id, owner_user_id));
create policy vehicles_delete on public.vehicles for delete to authenticated using (
  private.can_manage_listing(org_id, owner_user_id) and not exists (select 1 from public.deals d where d.vehicle_id = vehicles.id)
);
create policy vehicle_private_rw on public.vehicle_private for all to authenticated
  using (exists (select 1 from public.vehicles v where v.id = vehicle_id and private.can_manage_listing(v.org_id, v.owner_user_id))
         or private.is_admin(array['admin', 'moderator', 'support']::public.admin_role[]))
  with check (exists (select 1 from public.vehicles v where v.id = vehicle_id and private.can_manage_listing(v.org_id, v.owner_user_id)));
revoke select on public.vehicle_private from anon;

create policy listings_read on public.listings for select to anon, authenticated using (
  status = 'approved'
  or private.can_manage_listing(org_id, owner_user_id)
  or (org_id is not null and private.has_org_role(org_id))
  or exists (select 1 from public.deals d where d.listing_id = listings.id and d.customer_id = (select auth.uid()))
  or private.is_admin()
);
create policy listings_insert on public.listings for insert to authenticated with check (
  not private.is_blocked() and private.can_manage_listing(org_id, owner_user_id) and created_by = (select auth.uid())
);
create policy listings_update on public.listings for update to authenticated
  using (private.can_manage_listing(org_id, owner_user_id) or private.is_admin(array['admin', 'moderator']::public.admin_role[]))
  with check (private.can_manage_listing(org_id, owner_user_id) or private.is_admin(array['admin', 'moderator']::public.admin_role[]));
create policy listings_delete on public.listings for delete to authenticated using (
  private.can_manage_listing(org_id, owner_user_id) and status in ('draft', 'rejected')
  and not exists (select 1 from public.deals d where d.listing_id = listings.id)
);

create policy photos_read on public.listing_photos for select to anon, authenticated using (
  exists (select 1 from public.listings l where l.id = listing_id)  -- listing visibility already enforced by listings RLS
);
create policy photos_write on public.listing_photos for all to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and private.can_manage_listing(l.org_id, l.owner_user_id)))
  with check (exists (select 1 from public.listings l where l.id = listing_id and private.can_manage_listing(l.org_id, l.owner_user_id)));

create policy stats_read on public.listing_stats for select to authenticated using (
  exists (select 1 from public.listings l where l.id = listing_id and (private.can_manage_listing(l.org_id, l.owner_user_id)
    or (l.org_id is not null and private.has_org_role(l.org_id))))
  or private.is_admin()
);

create policy favorites_self on public.favorites for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ───────────── deals ─────────────
create policy deals_read on public.deals for select to authenticated using (
  private.my_deal_party(id) is not null or private.is_admin()
);
create policy terms_read on public.deal_terms_versions for select to authenticated using (
  private.my_deal_party(deal_id) is not null or private.is_admin()
);
create policy confirmations_read on public.deal_confirmations for select to authenticated using (
  private.my_deal_party(deal_id) is not null or private.is_admin()
);
create policy events_read on public.deal_events for select to authenticated using (
  private.my_deal_party(deal_id) is not null or private.is_admin()
);
create policy messages_read on public.deal_messages for select to authenticated using (
  private.my_deal_party(deal_id) is not null or private.is_admin(array['admin', 'support']::public.admin_role[])
);
create policy messages_insert on public.deal_messages for insert to authenticated with check (
  sender_id = (select auth.uid()) and private.my_deal_party(deal_id) is not null and not private.is_blocked()
  and exists (select 1 from public.deals d where d.id = deal_id and d.status not in ('rejected', 'cancelled'))
);
revoke update, delete on public.deal_messages from authenticated;

create policy documents_read on public.deal_documents for select to authenticated using (
  private.my_deal_party(deal_id) is not null or private.is_admin(array['admin', 'support']::public.admin_role[])
);
create policy documents_insert on public.deal_documents for insert to authenticated with check (
  uploaded_by = (select auth.uid()) and private.my_deal_party(deal_id) is not null
  and storage_path like deal_id::text || '/%'
);
revoke update, delete on public.deal_documents from authenticated;

-- ───────────── money ─────────────
create policy obligations_read on public.payment_obligations for select to authenticated using (
  private.my_deal_party(deal_id) = 'customer' or private.can_manage_deal(deal_id)
  or private.is_admin(array['admin', 'finance_manager', 'support']::public.admin_role[])
);
create policy payments_read on public.payments for select to authenticated using (
  (deal_id is not null and (private.my_deal_party(deal_id) = 'customer' or private.can_manage_deal(deal_id)))
  or (subscription_org_id is not null and private.has_org_role(subscription_org_id, 'owner'))
  or private.is_admin(array['admin', 'finance_manager']::public.admin_role[])
);
create policy receipts_read on public.offplatform_receipts for select to authenticated using (
  private.my_deal_party(deal_id) = 'customer' or private.can_manage_deal(deal_id)
  or private.is_admin(array['admin', 'finance_manager', 'support']::public.admin_role[])
);
create policy refunds_read on public.refunds for select to authenticated using (
  exists (select 1 from public.payments p where p.id = payment_id and p.deal_id is not null
          and (private.my_deal_party(p.deal_id) = 'customer' or private.can_manage_deal(p.deal_id)))
  or private.is_admin(array['admin', 'finance_manager']::public.admin_role[])
);
create policy adjustments_read on public.adjustments for select to authenticated using (
  private.my_deal_party(deal_id) = 'customer' or private.can_manage_deal(deal_id)
  or private.is_admin(array['admin', 'finance_manager']::public.admin_role[])
);
create policy adjustments_insert on public.adjustments for insert to authenticated with check (
  created_by = (select auth.uid()) and private.can_manage_deal(deal_id)
);
revoke update, delete on public.adjustments from authenticated;
-- fees: the paying provider and finance see them; the customer sees that a fee exists (shown on the deal)
create policy fees_read on public.platform_fees for select to authenticated using (
  private.can_manage_deal(deal_id) or private.my_deal_party(deal_id) = 'customer'
  or private.is_admin(array['admin', 'finance_manager']::public.admin_role[])
);
create policy promotions_read on public.promotions for select to authenticated using (
  (org_id is not null and private.has_org_role(org_id, 'manager'))
  or exists (select 1 from public.listings l where l.id = listing_id and private.can_manage_listing(l.org_id, l.owner_user_id))
  or private.is_admin(array['admin', 'finance_manager']::public.admin_role[])
);
create policy promotions_insert on public.promotions for insert to authenticated with check (
  created_by = (select auth.uid()) and status = 'pending_payment' and starts_at is null and (
    (org_id is not null and private.has_org_role(org_id, 'manager'))
    or exists (select 1 from public.listings l where l.id = listing_id and private.can_manage_listing(l.org_id, l.owner_user_id)))
  and price_cents = (select p.price_cents from public.promotion_products p where p.code = product_code and p.active)
);
revoke update, delete on public.promotions from authenticated;

-- ───────────── communication & admin ─────────────
create policy notifications_self_read on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_self_update on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke insert, delete on public.notifications from authenticated;
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy outbox_admin on public.email_outbox for select to authenticated using (private.is_admin(array['admin', 'support']::public.admin_role[]));
create policy reports_read on public.reports for select to authenticated using (
  reporter_id = (select auth.uid()) or private.is_admin(array['admin', 'moderator', 'support']::public.admin_role[])
);
create policy audit_read on public.admin_audit_log for select to authenticated using (private.is_admin(array['admin']::public.admin_role[]));
create policy contact_admin on public.contact_messages for select to authenticated using (private.is_admin(array['admin', 'support']::public.admin_role[]));

-- ───────────── public read model (no plates/VINs, no internal fields) ─────────────
create view public.public_listings with (security_invoker = true) as
select l.id, l.offer_type, l.title, l.description, l.city_id, l.currency,
       l.price_day_cents, l.price_week_cents, l.price_month_cents, l.min_term_days,
       l.down_payment_cents, l.installment_cents, l.installment_period, l.term_count,
       l.buyout_price_cents, l.residual_cents, l.sale_price_cents, l.deposit_cents,
       l.mileage_limit_km_week, l.excess_km_cents, l.includes, l.extra_fees,
       l.deposit_return_terms, l.return_terms, l.available_from,
       l.total_cost_cents, l.monthly_cost_cents, l.upfront_cents,
       l.published_at, l.promoted_until, l.highlighted_until, l.is_demo,
       l.org_id, l.owner_user_id,
       v.make, v.model, v.year, v.fuel, v.gearbox, v.mileage_km, v.body, v.seats, v.color,
       c.slug as city_slug, c.name_en as city_en, c.name_lt as city_lt, c.name_ru as city_ru,
       o.name as org_name, o.slug as org_slug, o.status as org_status, o.logo_path as org_logo,
       (select p.url from public.listing_photos p where p.listing_id = l.id order by p.position limit 1) as cover_url,
       (coalesce(l.promoted_until, '-infinity') > now()) as is_promoted,
       (coalesce(l.highlighted_until, '-infinity') > now()) as is_highlighted,
       coalesce(pl.priority_boost, 0) as priority_boost
from public.listings l
join public.vehicles v on v.id = l.vehicle_id
left join public.cities c on c.id = l.city_id
left join public.organizations o on o.id = l.org_id
left join public.plans pl on pl.code = o.plan_code
where l.status = 'approved';
grant select on public.public_listings to anon, authenticated;
