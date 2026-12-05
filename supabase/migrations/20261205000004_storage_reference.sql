-- MOROZA v6 — storage buckets and reference data

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listing-photos', 'listing-photos', true, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
  ('deal-documents', 'deal-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('org-documents', 'org-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- listing photos: path = <listing_id>/<file>
create policy "listing photos read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'listing-photos');
create policy "listing photos write" on storage.objects for insert to authenticated with check (
  bucket_id = 'listing-photos' and exists (
    select 1 from public.listings l
    where l.id::text = (storage.foldername(name))[1] and private.can_manage_listing(l.org_id, l.owner_user_id)));
create policy "listing photos delete" on storage.objects for delete to authenticated using (
  bucket_id = 'listing-photos' and exists (
    select 1 from public.listings l
    where l.id::text = (storage.foldername(name))[1] and private.can_manage_listing(l.org_id, l.owner_user_id)));

-- deal documents: path = <deal_id>/<file>; only the parties (and support/admin) can read
create policy "deal docs read" on storage.objects for select to authenticated using (
  bucket_id = 'deal-documents' and (
    private.my_deal_party(((storage.foldername(name))[1])::uuid) is not null
    or private.is_admin(array['admin', 'support']::public.admin_role[])));
create policy "deal docs write" on storage.objects for insert to authenticated with check (
  bucket_id = 'deal-documents' and private.my_deal_party(((storage.foldername(name))[1])::uuid) is not null);

-- organization documents for verification: path = <org_id>/<file>
create policy "org docs read" on storage.objects for select to authenticated using (
  bucket_id = 'org-documents' and (
    private.has_org_role(((storage.foldername(name))[1])::uuid, 'owner')
    or private.is_admin(array['admin', 'moderator']::public.admin_role[])));
create policy "org docs write" on storage.objects for insert to authenticated with check (
  bucket_id = 'org-documents' and private.has_org_role(((storage.foldername(name))[1])::uuid, 'owner'));

-- ───────────── reference data ─────────────
insert into public.cities (slug, country, name_en, name_lt, name_ru) values
  ('vilnius', 'LT', 'Vilnius', 'Vilnius', 'Вильнюс'),
  ('kaunas', 'LT', 'Kaunas', 'Kaunas', 'Каунас'),
  ('klaipeda', 'LT', 'Klaipėda', 'Klaipėda', 'Клайпеда'),
  ('siauliai', 'LT', 'Šiauliai', 'Šiauliai', 'Шяуляй'),
  ('panevezys', 'LT', 'Panevėžys', 'Panevėžys', 'Паневежис'),
  ('alytus', 'LT', 'Alytus', 'Alytus', 'Алитус'),
  ('riga', 'LV', 'Riga', 'Ryga', 'Рига'),
  ('tallinn', 'EE', 'Tallinn', 'Talinas', 'Таллин');

-- prices are hypotheses (see docs/research); admins can change them
insert into public.plans (code, name, price_cents, extra_listing_cents, max_listings, max_members, priority_boost, features, sort) values
  ('start', 'START', 0, 0, 5, 1, 0,
   '["listings_5","company_profile","requests","basic_stats"]', 1),
  ('pro', 'PRO', 4900, 0, 30, 3, 1,
   '["listings_30","members_3","priority","request_management","deal_analytics","terms_templates"]', 2),
  ('business', 'BUSINESS', 14900, 100, 100, 15, 2,
   '["listings_100","members_15","priority","fleet_management","finance_analytics","csv_export","priority_support","homepage_rotation"]', 3);

insert into public.commission_rules (offer_type, rate_bp, fixed_cents, cap_cents) values
  ('rent', 300, 0, null),
  ('rent_to_own', 200, 0, null),
  ('sale', 0, 9900, 9900);

insert into public.promotion_products (code, kind, price_cents, duration_days) values
  ('highlight_week', 'highlight', 900, 7),
  ('top_week', 'top', 1900, 7),
  ('org_feature_month', 'org_feature', 4900, 30);
