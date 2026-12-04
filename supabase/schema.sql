-- MOROZA database schema for Supabase (Postgres).
-- Run in Supabase SQL editor. Public site reads via the anon key; RLS limits what it can see and write.

create table if not exists fleets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  since int,
  cars_count int default 0,
  rating numeric(2,1) default 0,
  reviews int default 0,
  reply_hours int default 24,
  address text,
  verified boolean default false,
  about_lt text, about_ru text, about_en text,
  owner_id uuid references auth.users(id),
  plan text not null default 'start' check (plan in ('start','pro','fleet_plus')),
  created_at timestamptz default now()
);

create table if not exists cars (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  fleet_id uuid not null references fleets(id) on delete cascade,
  make text not null,
  model text not null,
  year int not null,
  fuel text not null check (fuel in ('hybrid','ev','petrol','diesel','lpg')),
  deal text not null check (deal in ('rent','rto','buy')),
  price int not null,            -- EUR per week for rent/rto, full price for buy
  deposit int default 0,
  term_weeks int default 0,
  km_limit int default 0,        -- per week, 0 = unlimited
  insurance boolean default true,
  service boolean default true,
  mileage int,
  seats int default 5,
  color text default '#c9ccd1',
  photos text[] default '{}',
  status text not null default 'active' check (status in ('draft','active','archived')),
  top_until timestamptz,         -- paid TOP placement end
  created_at timestamptz default now()
);
create index if not exists cars_search on cars (status, deal, fuel, price);

-- What the public site reads: active cars with their fleet slug.
create or replace view cars_public as
  select c.*, f.slug as fleet_slug from cars c join fleets f on f.id = c.fleet_id where c.status = 'active';

create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  car_slug text not null,
  name text not null,
  phone text not null,
  email text,
  experience text,
  has_licence boolean,
  platform text,
  start_date date,
  language text,
  message text,
  status text not null default 'new' check (status in ('new','accepted','declined')),
  created_at timestamptz default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  fleet_id uuid references fleets(id),
  kind text check (kind in ('subscription','top','start_package')),
  amount_cents int not null,
  provider_ref text,
  created_at timestamptz default now()
);

alter table fleets enable row level security;
alter table cars enable row level security;
alter table applications enable row level security;
alter table payments enable row level security;

-- Public: read fleets and active cars.
create policy "public read fleets" on fleets for select using (true);
create policy "public read active cars" on cars for select using (status = 'active');
-- Fleet owners manage their own fleet and cars.
create policy "owner updates fleet" on fleets for update using (owner_id = auth.uid());
create policy "owner manages cars" on cars for all using (fleet_id in (select id from fleets where owner_id = auth.uid()));
-- Anyone can submit an application, nobody can read them anonymously.
create policy "anyone applies" on applications for insert with check (true);
create policy "owner reads applications" on applications for select using (
  car_slug in (select c.slug from cars c join fleets f on f.id = c.fleet_id where f.owner_id = auth.uid())
);
create policy "owner updates applications" on applications for update using (
  car_slug in (select c.slug from cars c join fleets f on f.id = c.fleet_id where f.owner_id = auth.uid())
);
