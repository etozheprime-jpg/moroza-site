-- MOROZA v6 — core schema
-- Money: integer cents (bigint) + currency. Time: timestamptz.

create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public;

-- ───────────── enums ─────────────
create type public.offer_type as enum ('rent', 'rent_to_own', 'sale');
create type public.listing_status as enum ('draft', 'pending', 'approved', 'rejected', 'archived');
create type public.fuel_type as enum ('petrol', 'diesel', 'hybrid', 'plug_in_hybrid', 'electric', 'lpg');
create type public.gearbox_type as enum ('automatic', 'manual');
create type public.org_kind as enum ('fleet', 'dealer');
create type public.org_status as enum ('unverified', 'pending', 'verified', 'rejected', 'suspended');
create type public.member_role as enum ('owner', 'manager', 'staff');
create type public.app_role as enum ('driver', 'seller', 'fleet');
create type public.admin_role as enum ('super_admin', 'admin', 'moderator', 'support', 'finance_manager');
create type public.deal_status as enum ('requested', 'received', 'terms_proposed', 'documents_ready', 'confirmed', 'active', 'completed', 'rejected', 'cancelled');
create type public.deal_party as enum ('customer', 'provider');
create type public.billing_period as enum ('day', 'week', 'month');
create type public.obligation_kind as enum ('deposit', 'down_payment', 'rent', 'installment', 'buyout', 'extra', 'sale_price');
create type public.payment_status as enum ('pending', 'succeeded', 'failed', 'refunded', 'cancelled');
create type public.fee_status as enum ('expected', 'accrued', 'invoiced', 'paid', 'waived');
create type public.report_status as enum ('open', 'in_review', 'resolved', 'dismissed');
create type public.verification_status as enum ('pending', 'approved', 'rejected');

-- ───────────── reference ─────────────
create table public.cities (
  id smallint generated always as identity primary key,
  slug text not null unique,
  country text not null default 'LT',
  name_en text not null,
  name_lt text not null,
  name_ru text not null
);

-- ───────────── people ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  locale text not null default 'en' check (locale in ('en', 'lt', 'ru')),
  city_id smallint references public.cities (id),
  avatar_path text,
  blocked_at timestamptz,
  blocked_reason text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.admin_users (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  role public.admin_role not null,
  created_at timestamptz not null default now()
);

-- ───────────── organizations ─────────────
create table public.plans (
  code text primary key,
  name text not null,
  price_cents bigint not null check (price_cents >= 0),
  extra_listing_cents bigint not null default 0,
  max_listings int not null,
  max_members int not null,
  priority_boost int not null default 0,
  features jsonb not null default '[]'::jsonb,
  sort int not null default 0,
  active boolean not null default true
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  kind public.org_kind not null default 'fleet',
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  company_code text,
  vat_code text,
  city_id smallint references public.cities (id),
  address text,
  phone text,
  email text,
  website text,
  description text not null default '',
  logo_path text,
  founded_year int,
  status public.org_status not null default 'unverified',
  verified_at timestamptz,
  plan_code text not null default 'start' references public.plans (code),
  is_demo boolean not null default false,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.organization_members (
  org_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.member_role not null default 'staff',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index on public.organization_members (user_id);

create table public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  submitted_by uuid not null references public.profiles (id),
  note text not null default '',
  document_paths text[] not null default '{}',
  status public.verification_status not null default 'pending',
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  decision_note text,
  created_at timestamptz not null default now()
);
create index on public.verification_requests (org_id);

-- ───────────── vehicles & listings ─────────────
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations (id) on delete cascade,
  owner_user_id uuid references public.profiles (id) on delete cascade,
  make text not null,
  model text not null,
  year int not null check (year between 1990 and 2100),
  fuel public.fuel_type not null,
  gearbox public.gearbox_type not null,
  mileage_km int not null check (mileage_km >= 0),
  body text,
  seats int check (seats between 1 and 9),
  color text,
  city_id smallint references public.cities (id),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  check ((org_id is not null) <> (owner_user_id is not null))
);
create index on public.vehicles (org_id);
create index on public.vehicles (owner_user_id);

-- registration plate and VIN are visible only to the vehicle's managers and admins
create table public.vehicle_private (
  vehicle_id uuid primary key references public.vehicles (id) on delete cascade,
  plate text,
  vin text check (vin is null or vin ~ '^[A-HJ-NPR-Z0-9]{17}$')
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  org_id uuid references public.organizations (id) on delete cascade,
  owner_user_id uuid references public.profiles (id) on delete cascade,
  offer_type public.offer_type not null,
  status public.listing_status not null default 'draft',
  title text not null check (char_length(title) between 3 and 140),
  description text not null default '',
  city_id smallint references public.cities (id),
  currency text not null default 'EUR',
  -- rent
  price_day_cents bigint check (price_day_cents >= 0),
  price_week_cents bigint check (price_week_cents >= 0),
  price_month_cents bigint check (price_month_cents >= 0),
  min_term_days int check (min_term_days >= 1),
  -- rent to own
  down_payment_cents bigint check (down_payment_cents >= 0),
  installment_cents bigint check (installment_cents >= 0),
  installment_period public.billing_period,
  term_count int check (term_count between 1 and 520),
  buyout_price_cents bigint check (buyout_price_cents >= 0),
  residual_cents bigint check (residual_cents >= 0),
  -- sale
  sale_price_cents bigint check (sale_price_cents >= 0),
  -- shared conditions
  deposit_cents bigint not null default 0 check (deposit_cents >= 0),
  mileage_limit_km_week int check (mileage_limit_km_week >= 0),
  excess_km_cents bigint check (excess_km_cents >= 0),
  includes jsonb not null default '{}'::jsonb,
  extra_fees jsonb not null default '[]'::jsonb,
  deposit_return_terms text not null default '',
  return_terms text not null default '',
  available_from date,
  -- computed by trigger, never by the seller
  total_cost_cents bigint,
  monthly_cost_cents bigint,
  upfront_cents bigint,
  rejected_reason text,
  published_at timestamptz,
  promoted_until timestamptz,
  highlighted_until timestamptz,
  is_demo boolean not null default false,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((org_id is not null) <> (owner_user_id is not null)),
  check (offer_type <> 'rent' or (price_week_cents is not null or price_month_cents is not null or price_day_cents is not null)),
  check (offer_type <> 'rent_to_own' or (installment_cents is not null and installment_period is not null and term_count is not null)),
  check (offer_type <> 'sale' or sale_price_cents is not null)
);
create index on public.listings (status, offer_type, city_id);
create index on public.listings (org_id);
create index on public.listings (owner_user_id);
create index on public.listings (vehicle_id);

create table public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  url text not null,
  credit text,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.listing_photos (listing_id, position);

create table public.listing_stats (
  listing_id uuid not null references public.listings (id) on delete cascade,
  day date not null,
  views int not null default 0,
  primary key (listing_id, day)
);

create table public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create index on public.favorites (listing_id);

-- ───────────── deals ─────────────
create sequence public.deal_number_seq;

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  listing_id uuid not null references public.listings (id),
  vehicle_id uuid not null references public.vehicles (id),
  offer_type public.offer_type not null,
  customer_id uuid not null references public.profiles (id),
  org_id uuid references public.organizations (id),
  seller_user_id uuid references public.profiles (id),
  status public.deal_status not null default 'requested',
  current_version int,
  pending_version int,
  message text not null default '',
  desired_start date,
  desired_term_weeks int,
  start_date date,
  end_date date,
  activated_at timestamptz,
  completed_at timestamptz,
  closed_reason text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((org_id is not null) <> (seller_user_id is not null))
);
create index on public.deals (customer_id);
create index on public.deals (org_id);
create index on public.deals (seller_user_id);
create index on public.deals (listing_id);

create table public.deal_terms_versions (
  deal_id uuid not null references public.deals (id) on delete cascade,
  version int not null,
  terms jsonb not null,
  terms_hash text not null,
  proposed_by uuid references public.profiles (id),
  proposed_party public.deal_party,
  change_reason text not null default '',
  created_at timestamptz not null default now(),
  primary key (deal_id, version)
);

create table public.deal_confirmations (
  deal_id uuid not null,
  version int not null,
  party public.deal_party not null,
  user_id uuid not null references public.profiles (id),
  terms_hash text not null,
  confirmed_at timestamptz not null default now(),
  primary key (deal_id, version, party),
  foreign key (deal_id, version) references public.deal_terms_versions (deal_id, version) on delete cascade
);

create table public.deal_events (
  id bigint generated always as identity primary key,
  deal_id uuid not null references public.deals (id) on delete cascade,
  actor_id uuid references public.profiles (id),
  type text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.deal_events (deal_id, created_at);

create table public.deal_messages (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  sender_id uuid not null references public.profiles (id),
  body text not null check (char_length(body) between 1 and 4000),
  is_agreement boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.deal_messages (deal_id, created_at);

create table public.deal_documents (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  uploaded_by uuid not null references public.profiles (id),
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  kind text not null default 'other',
  created_at timestamptz not null default now()
);
create index on public.deal_documents (deal_id);

-- ───────────── money ─────────────
create table public.commission_rules (
  offer_type public.offer_type primary key,
  rate_bp int not null default 0 check (rate_bp between 0 and 5000),
  fixed_cents bigint not null default 0 check (fixed_cents >= 0),
  cap_cents bigint check (cap_cents >= 0),
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now()
);

create table public.payment_obligations (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  seq int not null,
  kind public.obligation_kind not null,
  due_date date not null,
  amount_cents bigint not null check (amount_cents >= 0),
  currency text not null default 'EUR',
  description text not null default '',
  terms_version int not null,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  unique (deal_id, terms_version, seq)
);
create index on public.payment_obligations (deal_id, due_date);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  obligation_id uuid references public.payment_obligations (id),
  deal_id uuid references public.deals (id),
  subscription_org_id uuid references public.organizations (id),
  provider text not null,
  provider_ref text not null,
  amount_cents bigint not null check (amount_cents > 0),
  currency text not null default 'EUR',
  status public.payment_status not null default 'pending',
  succeeded_at timestamptz,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (provider, provider_ref)
);
create index on public.payments (deal_id);
create index on public.payments (obligation_id);

create table public.offplatform_receipts (
  id uuid primary key default gen_random_uuid(),
  obligation_id uuid not null references public.payment_obligations (id) on delete cascade,
  deal_id uuid not null references public.deals (id) on delete cascade,
  amount_cents bigint not null check (amount_cents > 0),
  received_on date not null,
  method text not null check (method in ('bank_transfer', 'cash', 'card_terminal', 'other')),
  note text not null default '',
  recorded_by uuid not null references public.profiles (id),
  customer_confirmed_at timestamptz,
  customer_disputed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.offplatform_receipts (deal_id);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments (id),
  amount_cents bigint not null check (amount_cents > 0),
  reason text not null,
  status public.payment_status not null default 'pending',
  provider_ref text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.adjustments (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  obligation_id uuid references public.payment_obligations (id),
  amount_cents bigint not null check (amount_cents <> 0),
  reason text not null check (char_length(reason) >= 3),
  created_by uuid not null references public.profiles (id),
  customer_confirmed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.adjustments (deal_id);

create table public.platform_fees (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  obligation_id uuid references public.payment_obligations (id) on delete cascade,
  org_id uuid references public.organizations (id),
  seller_user_id uuid references public.profiles (id),
  basis_cents bigint not null,
  rate_bp int not null,
  fixed_cents bigint not null default 0,
  amount_cents bigint not null check (amount_cents >= 0),
  status public.fee_status not null default 'expected',
  created_at timestamptz not null default now()
);
create index on public.platform_fees (deal_id);
create index on public.platform_fees (org_id);

create table public.subscriptions (
  org_id uuid primary key references public.organizations (id) on delete cascade,
  plan_code text not null references public.plans (code),
  status text not null default 'active' check (status in ('active', 'pending_payment', 'past_due', 'canceled')),
  requested_plan_code text references public.plans (code),
  current_period_end timestamptz,
  provider text,
  provider_ref text,
  updated_at timestamptz not null default now()
);

create table public.promotion_products (
  code text primary key,
  kind text not null check (kind in ('highlight', 'top', 'org_feature')),
  price_cents bigint not null check (price_cents >= 0),
  duration_days int not null check (duration_days > 0),
  active boolean not null default true
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  product_code text not null references public.promotion_products (code),
  listing_id uuid references public.listings (id) on delete cascade,
  org_id uuid references public.organizations (id) on delete cascade,
  price_cents bigint not null,
  status text not null default 'pending_payment' check (status in ('pending_payment', 'active', 'expired', 'cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- ───────────── communication ─────────────
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  params jsonb not null default '{}'::jsonb,
  link text,
  read_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);

create table public.notification_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email_enabled boolean not null default true,
  email_types text[] not null default '{deal_request,deal_status,terms_changed,payment_due,payment_succeeded,new_message,deal_completed}'
);

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  to_email text not null,
  template text not null,
  locale text not null default 'en',
  params jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'not_configured', 'skipped')),
  error text,
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index on public.email_outbox (status, created_at);

-- ───────────── trust & admin ─────────────
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id),
  target_type text not null check (target_type in ('listing', 'organization', 'user', 'deal')),
  target_id uuid not null,
  reason text not null check (reason in ('misleading_price', 'hidden_fees', 'fraud', 'wrong_info', 'behaviour', 'other')),
  details text not null default '',
  status public.report_status not null default 'open',
  handled_by uuid references public.profiles (id),
  resolution text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_audit_log (
  id bigint generated always as identity primary key,
  admin_id uuid references public.profiles (id),
  action text not null,
  target_type text not null,
  target_id text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.admin_audit_log (created_at desc);

create table public.content_blocks (
  key text not null,
  locale text not null check (locale in ('en', 'lt', 'ru')),
  value text not null,
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now(),
  primary key (key, locale)
);

create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  locale text not null check (locale in ('en', 'lt', 'ru')),
  audience text not null default 'all' check (audience in ('all', 'driver', 'fleet', 'seller')),
  question text not null,
  answer text not null,
  sort int not null default 0,
  published boolean not null default true
);

create table private.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (key, window_start)
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  topic text not null default 'general',
  message text not null check (char_length(message) between 10 and 4000),
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
