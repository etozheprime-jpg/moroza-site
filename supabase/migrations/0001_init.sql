-- MOROZA — initial schema (Supabase / Postgres 15+)
-- Rules:
--   * money = bigint cents + currency code
--   * anything country-specific lives in data (countries, tax_rates), not in code
--   * vehicle_events and audit_log are append-only
--   * every table with client data has RLS enabled

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- enums
create type segment        as enum ('taxi', 'private');
create type deal_mode      as enum ('rent', 'rent_to_own', 'sale', 'invest');
create type price_period   as enum ('day', 'week', 'month', 'once');
create type fuel_type      as enum ('hybrid', 'lpg', 'petrol', 'diesel', 'ev', 'hybrid_lpg');
create type app_role       as enum ('driver', 'buyer', 'investor', 'fleet_owner', 'fleet_manager', 'seller_private', 'admin', 'support');
create type org_type       as enum ('fleet', 'dealer', 'private_seller', 'investor_company');
create type org_member_role as enum ('owner', 'manager', 'viewer');
create type listing_status as enum ('draft', 'active', 'paused', 'sold', 'archived');
create type contract_type  as enum ('rent', 'rent_to_own', 'management', 'sale');
create type contract_status as enum ('draft', 'awaiting_signature', 'active', 'completed', 'terminated');
create type schedule_status as enum ('upcoming', 'due', 'paid', 'overdue', 'waived');
create type tx_type        as enum ('charge', 'refund', 'payout', 'fee', 'deposit_hold', 'deposit_release', 'deposit_deduction', 'penalty');
create type insurance_usage as enum ('taxi', 'private');

-- ---------------------------------------------------------------- reference data
create table countries (
  code             char(2) primary key,
  currency         char(3) not null,
  default_locale   text not null,
  locales          text[] not null,
  vat_rate_standard numeric(5,2) not null,
  features         jsonb not null default '{}'::jsonb   -- feature flags per market
);

create table tax_rates (
  id          uuid primary key default gen_random_uuid(),
  country     char(2) not null references countries(code),
  kind        text not null check (kind in ('platform_fee', 'rent', 'sale', 'subscription')),
  rate        numeric(5,2) not null,
  valid_from  date not null,
  valid_to    date
);

create table cities (
  id       uuid primary key default gen_random_uuid(),
  country  char(2) not null references countries(code),
  slug     text not null,
  name     jsonb not null,                 -- {"lt": "...", "ru": "...", "en": "..."}
  unique (country, slug)
);

-- ---------------------------------------------------------------- people & organizations
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  phone        text,
  email        text,
  full_name    text,
  locale       text not null default 'lt',
  country      char(2) not null default 'LT' references countries(code),
  kyc_status   text not null default 'none' check (kyc_status in ('none', 'pending', 'verified', 'rejected')),
  created_at   timestamptz not null default now()
);

create table user_roles (
  user_id uuid not null references profiles(id) on delete cascade,
  role    app_role not null,
  primary key (user_id, role)
);

create table organizations (
  id                  uuid primary key default gen_random_uuid(),
  type                org_type not null,
  legal_name          text not null,
  display_name        text not null,
  reg_code            text,
  vat_code            text,
  country             char(2) not null references countries(code),
  city_id             uuid references cities(id),
  payout_account_id   text,                -- Stripe Connect / Montonio account
  plan                text not null default 'free' check (plan in ('free', 'pro', 'business', 'dealer')),
  founding            boolean not null default false,
  deposit_return_days int not null default 7,
  contact_email       text,
  contact_phone       text,
  created_at          timestamptz not null default now()
);

create table organization_members (
  org_id  uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role    org_member_role not null default 'manager',
  primary key (org_id, user_id)
);

create table verifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references profiles(id) on delete cascade,
  org_id      uuid references organizations(id) on delete cascade,
  type        text not null check (type in ('kyc', 'kyb', 'license', 'income', 'source_of_funds')),
  provider    text not null,              -- ondato | idenfy | sumsub | manual
  provider_ref text,
  status      text not null check (status in ('pending', 'approved', 'rejected', 'expired')),
  checked_at  timestamptz,
  expires_at  timestamptz,
  check (user_id is not null or org_id is not null)
);

-- ---------------------------------------------------------------- vehicles
create table vehicles (
  id              uuid primary key default gen_random_uuid(),
  vin             text not null unique,
  plate           text,
  country         char(2) not null references countries(code),
  make            text not null,
  model           text not null,
  year            int not null check (year between 1990 and 2100),
  fuel            fuel_type not null,
  gearbox         text not null check (gearbox in ('auto', 'manual')),
  seats           int not null default 5,
  body_type       text,
  color           text,
  odometer_km     int not null default 0,
  tags            text[] not null default '{}',   -- taxi_approved, private, lpg, hybrid, ev, family
  ride_apps       text[] not null default '{}',   -- bolt, uber, forus
  owner_type      text not null check (owner_type in ('org', 'investor')),
  owner_id        uuid not null,
  operator_org_id uuid not null references organizations(id),
  city_id         uuid references cities(id),
  vin_verified    boolean not null default false,
  checked         boolean not null default false,
  status          text not null default 'available'
                  check (status in ('available', 'rented', 'rent_to_own', 'service', 'sold')),
  created_at      timestamptz not null default now()
);

create table vehicle_events (           -- the public "vehicle passport"; append-only
  id           bigint generated always as identity primary key,
  vehicle_id   uuid not null references vehicles(id) on delete cascade,
  type         text not null check (type in ('purchase', 'inspection', 'service', 'handover', 'return', 'accident', 'fine', 'mode_change', 'mileage', 'sale')),
  odometer_km  int,
  payload      jsonb not null default '{}'::jsonb,
  is_public    boolean not null default true,
  occurred_at  timestamptz not null,
  created_by   uuid references profiles(id),
  created_at   timestamptz not null default now()
);

create table insurance_policies (
  id          uuid primary key default gen_random_uuid(),
  vehicle_id  uuid not null references vehicles(id) on delete cascade,
  type        text not null check (type in ('tpvca', 'kasko')),
  usage       insurance_usage not null,
  insurer     text not null,
  valid_from  date not null,
  valid_to    date not null,
  document_id uuid
);

-- ---------------------------------------------------------------- marketplace
create table listings (
  id          uuid primary key default gen_random_uuid(),
  vehicle_id  uuid not null references vehicles(id) on delete cascade,
  org_id      uuid not null references organizations(id),
  segments    segment[] not null,
  currency    char(3) not null default 'EUR',
  city_id     uuid references cities(id),
  status      listing_status not null default 'draft',
  seo_slug    text not null unique,
  published_at timestamptz,
  created_at  timestamptz not null default now()
);

create table listing_offers (           -- several modes on one car
  id               uuid primary key default gen_random_uuid(),
  listing_id       uuid not null references listings(id) on delete cascade,
  mode             deal_mode not null,
  segment          segment not null,
  period           price_period not null,
  price_cents      bigint not null check (price_cents >= 0),
  deposit_cents    bigint,
  mileage_limit_km int,                  -- per period, null = unlimited
  insurance        text not null check (insurance in ('taxi_commercial', 'private', 'none')),
  includes         text[] not null default '{}',
  min_term_periods int,
  buyout           jsonb,                -- price, down, annual_rate_pct, periods, insurance, maintenance, platform_fee
  fees             jsonb not null default '[]'::jsonb,  -- fixed price list of every possible deduction
  unique (listing_id, mode, segment)
);

create table applications (
  id           uuid primary key default gen_random_uuid(),
  offer_id     uuid not null references listing_offers(id),
  applicant_id uuid not null references profiles(id),
  status       text not null default 'new' check (status in ('new', 'approved', 'rejected', 'withdrawn', 'contracted')),
  kyc_snapshot jsonb,
  created_at   timestamptz not null default now(),
  decided_at   timestamptz
);

create table contracts (
  id             uuid primary key default gen_random_uuid(),
  type           contract_type not null,
  vehicle_id     uuid not null references vehicles(id),
  offer_id       uuid references listing_offers(id),
  lessor_org_id  uuid not null references organizations(id),
  lessee_user_id uuid references profiles(id),
  country        char(2) not null references countries(code),
  currency       char(3) not null,
  governing_law  char(2) not null,
  starts_on      date not null,
  ends_on        date,
  terms          jsonb not null,
  signed_doc_id  uuid,
  status         contract_status not null default 'draft',
  created_at     timestamptz not null default now()
);

create table payment_schedules (
  id                uuid primary key default gen_random_uuid(),
  contract_id       uuid not null references contracts(id) on delete cascade,
  seq               int not null,
  due_date          date not null,
  amount_cents      bigint not null,
  principal_cents   bigint not null default 0,
  interest_cents    bigint not null default 0,
  insurance_cents   bigint not null default 0,
  maintenance_cents bigint not null default 0,
  platform_fee_cents bigint not null default 0,
  status            schedule_status not null default 'upcoming',
  unique (contract_id, seq)
);

create table transactions (
  id            uuid primary key default gen_random_uuid(),
  contract_id   uuid references contracts(id),
  schedule_id   uuid references payment_schedules(id),
  org_id        uuid references organizations(id),
  user_id       uuid references profiles(id),
  type          tx_type not null,
  amount_cents  bigint not null,
  currency      char(3) not null,
  vat_rate      numeric(5,2),
  vat_cents     bigint not null default 0,
  provider      text not null,           -- stripe | montonio | manual
  provider_ref  text,
  status        text not null check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  created_at    timestamptz not null default now()
);

create table deposits (
  id           uuid primary key default gen_random_uuid(),
  contract_id  uuid not null unique references contracts(id) on delete cascade,
  amount_cents bigint not null,
  status       text not null default 'held' check (status in ('held', 'released', 'partially_deducted', 'disputed')),
  deductions   jsonb not null default '[]'::jsonb,  -- [{fee_key, amount_cents, photo_ids[]}]
  due_return_on date
);

create table fines (
  id             uuid primary key default gen_random_uuid(),
  vehicle_id     uuid not null references vehicles(id),
  contract_id    uuid references contracts(id),
  issued_at      timestamptz not null,
  authority_ref  text,
  amount_cents   bigint not null,
  status         text not null default 'new' check (status in ('new', 'reassigned', 'paid_by_driver', 'paid_by_fleet', 'disputed')),
  reassigned_to  uuid references profiles(id)
);

create table inspections (
  id            uuid primary key default gen_random_uuid(),
  vehicle_id    uuid not null references vehicles(id) on delete cascade,
  contract_id   uuid references contracts(id),
  type          text not null check (type in ('handover', 'return', 'checked')),
  checklist     jsonb not null,
  photos        text[] not null default '{}',
  inspector_id  uuid references profiles(id),
  created_at    timestamptz not null default now()
);

create table documents (
  id           uuid primary key default gen_random_uuid(),
  owner_type   text not null check (owner_type in ('user', 'org', 'vehicle', 'contract')),
  owner_id     uuid not null,
  type         text not null,            -- id, license, insurance, contract, act, registration, ...
  storage_path text not null,
  expires_at   date,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------- investors
create table investments (
  id                     uuid primary key default gen_random_uuid(),
  investor_id            uuid not null references profiles(id),
  vehicle_id             uuid not null references vehicles(id),
  management_contract_id uuid references contracts(id),
  purchase_price_cents   bigint not null,
  start_date             date not null,
  payout_share_pct       numeric(5,2) not null
);

create table investment_pools (         -- v2: fractional lots, only with an ECSP licence or partner
  id               uuid primary key default gen_random_uuid(),
  operator_org_id  uuid not null references organizations(id),
  target_cents     bigint not null,
  min_ticket_cents bigint not null,
  term_months      int not null,
  expected_split   jsonb not null,
  collateral       text,
  legal_wrapper    text not null check (legal_wrapper in ('direct', 'spv_loan', 'ecsp_partner')),
  country          char(2) not null references countries(code),
  status           text not null default 'draft' check (status in ('draft', 'open', 'funded', 'closed'))
);

create table pool_vehicles (
  pool_id    uuid not null references investment_pools(id) on delete cascade,
  vehicle_id uuid not null references vehicles(id),
  primary key (pool_id, vehicle_id)
);

create table pool_shares (
  id           uuid primary key default gen_random_uuid(),
  pool_id      uuid not null references investment_pools(id),
  investor_id  uuid not null references profiles(id),
  amount_cents bigint not null,
  share_pct    numeric(7,4) not null,
  contract_id  uuid references contracts(id)
);

create table payouts (
  id               uuid primary key default gen_random_uuid(),
  investment_id    uuid references investments(id),
  pool_share_id    uuid references pool_shares(id),
  period           daterange not null,
  gross_cents      bigint not null,
  deductions       jsonb not null default '[]'::jsonb,
  net_cents        bigint not null,
  transaction_id   uuid references transactions(id)
);

-- ---------------------------------------------------------------- trust, billing, partners
create table trust_scores (
  subject_type  text not null check (subject_type in ('org', 'user', 'vehicle')),
  subject_id    uuid not null,
  score         int not null check (score between 0 and 100),
  components    jsonb not null,
  calculated_at timestamptz not null default now(),
  primary key (subject_type, subject_id)
);

create table subscriptions (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id),
  plan       text not null,
  starts_on  date not null,
  ends_on    date,
  provider_ref text,
  status     text not null check (status in ('trialing', 'active', 'past_due', 'cancelled'))
);

create table invoices (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id),
  number       text not null unique,
  period       daterange,
  amount_cents bigint not null,
  vat_cents    bigint not null,
  currency     char(3) not null,
  status       text not null check (status in ('draft', 'issued', 'paid', 'void')),
  issued_at    timestamptz
);

create table promotions (
  id          uuid primary key default gen_random_uuid(),
  listing_id  uuid not null references listings(id) on delete cascade,
  type        text not null check (type in ('top', 'homepage', 'featured')),
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  price_cents bigint not null
);

create table partners (
  id               uuid primary key default gen_random_uuid(),
  type             text not null check (type in ('insurer', 'leasing', 'service', 'lpg_install', 'inspection')),
  name             text not null,
  country          char(2) not null references countries(code),
  commission_model jsonb not null,
  api_config       jsonb
);

create table audit_log (                -- append-only
  id         bigint generated always as identity primary key,
  actor_id   uuid,
  action     text not null,
  entity     text not null,
  entity_id  text not null,
  before     jsonb,
  after      jsonb,
  at         timestamptz not null default now()
);

-- ---------------------------------------------------------------- helpers
create or replace function has_role(r app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from user_roles where user_id = auth.uid() and role = r);
$$;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select has_role('admin');
$$;

create or replace function is_org_member(o uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from organization_members where org_id = o and user_id = auth.uid());
$$;

-- append-only guard
create or replace function forbid_update_delete() returns trigger language plpgsql as $$
begin
  raise exception '% is append-only', tg_table_name;
end $$;

create trigger vehicle_events_append_only before update or delete on vehicle_events
  for each row execute function forbid_update_delete();
create trigger audit_log_append_only before update or delete on audit_log
  for each row execute function forbid_update_delete();

-- ---------------------------------------------------------------- RLS
alter table countries enable row level security;
alter table tax_rates enable row level security;
alter table cities enable row level security;
alter table profiles enable row level security;
alter table user_roles enable row level security;
alter table organizations enable row level security;
alter table organization_members enable row level security;
alter table verifications enable row level security;
alter table vehicles enable row level security;
alter table vehicle_events enable row level security;
alter table insurance_policies enable row level security;
alter table listings enable row level security;
alter table listing_offers enable row level security;
alter table applications enable row level security;
alter table contracts enable row level security;
alter table payment_schedules enable row level security;
alter table transactions enable row level security;
alter table deposits enable row level security;
alter table fines enable row level security;
alter table inspections enable row level security;
alter table documents enable row level security;
alter table investments enable row level security;
alter table investment_pools enable row level security;
alter table pool_vehicles enable row level security;
alter table pool_shares enable row level security;
alter table payouts enable row level security;
alter table trust_scores enable row level security;
alter table subscriptions enable row level security;
alter table invoices enable row level security;
alter table promotions enable row level security;
alter table partners enable row level security;
alter table audit_log enable row level security;

-- public reference data
create policy read_countries on countries for select using (true);
create policy read_tax_rates on tax_rates for select using (true);
create policy read_cities on cities for select using (true);
create policy read_trust on trust_scores for select using (true);
create policy read_partners on partners for select using (true);

-- profiles: self + admin
create policy profile_self on profiles for all using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());
create policy roles_self on user_roles for select using (user_id = auth.uid() or is_admin());

-- organizations: public card (contacts are exposed only through an RPC after approval)
create policy org_public on organizations for select using (true);
create policy org_edit on organizations for update using (is_org_member(id) or is_admin());
create policy members_read on organization_members for select using (user_id = auth.uid() or is_org_member(org_id) or is_admin());

create policy verif_read on verifications for select using (user_id = auth.uid() or (org_id is not null and is_org_member(org_id)) or is_admin());

-- vehicles: public when they have an active listing; full access for the operating fleet
create policy vehicle_public on vehicles for select using (
  exists (select 1 from listings l where l.vehicle_id = vehicles.id and l.status = 'active')
  or is_org_member(operator_org_id) or (owner_type = 'investor' and owner_id = auth.uid()) or is_admin()
);
create policy vehicle_fleet_write on vehicles for all using (is_org_member(operator_org_id) or is_admin())
  with check (is_org_member(operator_org_id) or is_admin());

create policy events_public on vehicle_events for select using (
  is_public or exists (select 1 from vehicles v where v.id = vehicle_id and (is_org_member(v.operator_org_id) or (v.owner_type = 'investor' and v.owner_id = auth.uid())))
  or is_admin()
);
create policy events_fleet_insert on vehicle_events for insert with check (
  exists (select 1 from vehicles v where v.id = vehicle_id and is_org_member(v.operator_org_id)) or is_admin()
);

create policy insurance_read on insurance_policies for select using (true);
create policy insurance_fleet on insurance_policies for all using (
  exists (select 1 from vehicles v where v.id = vehicle_id and is_org_member(v.operator_org_id)) or is_admin()
);

create policy listing_public on listings for select using (status = 'active' or is_org_member(org_id) or is_admin());
create policy listing_fleet on listings for all using (is_org_member(org_id) or is_admin()) with check (is_org_member(org_id) or is_admin());
create policy offer_public on listing_offers for select using (
  exists (select 1 from listings l where l.id = listing_id and (l.status = 'active' or is_org_member(l.org_id))) or is_admin()
);
create policy offer_fleet on listing_offers for all using (
  exists (select 1 from listings l where l.id = listing_id and is_org_member(l.org_id)) or is_admin()
);

-- applications: applicant + the fleet that owns the offer
create policy app_applicant on applications for all using (applicant_id = auth.uid()) with check (applicant_id = auth.uid());
create policy app_fleet on applications for select using (
  exists (select 1 from listing_offers o join listings l on l.id = o.listing_id where o.id = offer_id and is_org_member(l.org_id)) or is_admin()
);
create policy app_fleet_decide on applications for update using (
  exists (select 1 from listing_offers o join listings l on l.id = o.listing_id where o.id = offer_id and is_org_member(l.org_id))
);

-- contracts and money: the two parties, plus the investor who owns the car
create policy contract_parties on contracts for select using (
  lessee_user_id = auth.uid() or is_org_member(lessor_org_id)
  or exists (select 1 from vehicles v where v.id = vehicle_id and v.owner_type = 'investor' and v.owner_id = auth.uid())
  or is_admin()
);
create policy schedule_parties on payment_schedules for select using (
  exists (select 1 from contracts c where c.id = contract_id and (c.lessee_user_id = auth.uid() or is_org_member(c.lessor_org_id))) or is_admin()
);
create policy tx_parties on transactions for select using (user_id = auth.uid() or (org_id is not null and is_org_member(org_id)) or is_admin());
create policy deposit_parties on deposits for select using (
  exists (select 1 from contracts c where c.id = contract_id and (c.lessee_user_id = auth.uid() or is_org_member(c.lessor_org_id))) or is_admin()
);
create policy fines_parties on fines for select using (
  reassigned_to = auth.uid() or exists (select 1 from vehicles v where v.id = vehicle_id and is_org_member(v.operator_org_id)) or is_admin()
);
create policy inspections_parties on inspections for select using (
  exists (select 1 from vehicles v where v.id = vehicle_id and is_org_member(v.operator_org_id))
  or exists (select 1 from contracts c where c.id = contract_id and c.lessee_user_id = auth.uid())
  or is_admin()
);
create policy documents_owner on documents for select using (
  (owner_type = 'user' and owner_id = auth.uid()) or (owner_type = 'org' and is_org_member(owner_id)) or is_admin()
);

create policy investments_owner on investments for select using (investor_id = auth.uid() or is_admin());
create policy pools_public on investment_pools for select using (status in ('open', 'funded') or is_org_member(operator_org_id) or is_admin());
create policy pool_vehicles_public on pool_vehicles for select using (true);
create policy shares_owner on pool_shares for select using (investor_id = auth.uid() or is_admin());
create policy payouts_owner on payouts for select using (
  exists (select 1 from investments i where i.id = investment_id and i.investor_id = auth.uid())
  or exists (select 1 from pool_shares s where s.id = pool_share_id and s.investor_id = auth.uid())
  or is_admin()
);

create policy subs_org on subscriptions for select using (is_org_member(org_id) or is_admin());
create policy invoices_org on invoices for select using (is_org_member(org_id) or is_admin());
create policy promotions_public on promotions for select using (true);
create policy audit_admin on audit_log for select using (is_admin());

-- Writes to money tables (transactions, payment_schedules, deposits, payouts, invoices)
-- happen only from server code with the service role, never from the browser.

-- ---------------------------------------------------------------- seed: markets
insert into countries (code, currency, default_locale, locales, vat_rate_standard, features) values
  ('LT', 'EUR', 'lt', array['lt', 'ru', 'en'], 21.00, '{"marketplace": true, "investments": true, "pools": false}'),
  ('LV', 'EUR', 'lv', array['lv', 'ru', 'en'], 21.00, '{"marketplace": false}'),
  ('EE', 'EUR', 'et', array['et', 'ru', 'en'], 24.00, '{"marketplace": false}'),
  ('PL', 'PLN', 'pl', array['pl', 'en'], 23.00, '{"marketplace": false}');
