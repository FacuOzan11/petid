-- ============================================================
-- PetID — Supabase SQL Schema (idempotent — safe to re-run)
-- Run this in Supabase → SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── USERS ───────────────────────────────────────────────────────────────────
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz default now()
);

alter table public.users enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'users' and policyname = 'users: select own'
  ) then
    create policy "users: select own"
      on public.users for select using (auth.uid() = id);
  end if;
  if not exists (
    select 1 from pg_policies where tablename = 'users' and policyname = 'users: insert own'
  ) then
    create policy "users: insert own"
      on public.users for insert with check (auth.uid() = id);
  end if;
  if not exists (
    select 1 from pg_policies where tablename = 'users' and policyname = 'users: update own'
  ) then
    create policy "users: update own"
      on public.users for update using (auth.uid() = id);
  end if;
end $$;

-- Auto-create user profile on sign-up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── PETS ────────────────────────────────────────────────────────────────────
create table if not exists public.pets (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.users(id) on delete cascade,
  name        text not null,
  species     text not null check (species in ('dog', 'cat', 'other')),
  breed       text,
  birthdate   date,
  photo_url   text,
  status      text not null default 'safe' check (status in ('safe', 'missing')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table public.pets enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'pets' and policyname = 'pets: all for owner'
  ) then
    create policy "pets: all for owner"
      on public.pets for all using (auth.uid() = user_id);
  end if;
end $$;

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists pets_updated_at on public.pets;
create trigger pets_updated_at
  before update on public.pets
  for each row execute function public.set_updated_at();

-- ─── VACCINES CATALOG ────────────────────────────────────────────────────────
create table if not exists public.vaccines_catalog (
  id                           uuid primary key default uuid_generate_v4(),
  species                      text not null,
  vaccine_name                 text not null,
  recommended_interval_months  integer,
  created_at                   timestamptz default now()
);

alter table public.vaccines_catalog enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'vaccines_catalog' and policyname = 'vaccines_catalog: public read'
  ) then
    create policy "vaccines_catalog: public read"
      on public.vaccines_catalog for select using (true);
  end if;
end $$;

-- Seed default vaccines (skip duplicates)
insert into public.vaccines_catalog (species, vaccine_name, recommended_interval_months)
select species, vaccine_name, interval_months from (values
  ('dog', 'Rabia',          12),
  ('dog', 'Parvovirus',     12),
  ('dog', 'Moquillo',       12),
  ('dog', 'Hepatitis',      12),
  ('dog', 'Leptospirosis',  12),
  ('dog', 'Bordetella',      6),
  ('dog', 'Polivalente',    12),
  ('cat', 'Rabia',          12),
  ('cat', 'Panleucopenia',  12),
  ('cat', 'Rinotraqueítis', 12),
  ('cat', 'Calicivirus',    12),
  ('cat', 'Leucemia felina',12),
  ('cat', 'Polivalente',    12)
) as v(species, vaccine_name, interval_months)
where not exists (
  select 1 from public.vaccines_catalog vc
  where vc.species = v.species and vc.vaccine_name = v.vaccine_name
);

-- ─── PET VACCINES (records) ──────────────────────────────────────────────────
create table if not exists public.pet_vaccines (
  id               uuid primary key default uuid_generate_v4(),
  pet_id           uuid not null references public.pets(id) on delete cascade,
  vaccine_id       uuid references public.vaccines_catalog(id),
  vaccine_name     text not null,
  application_date date not null,
  city             text,
  veterinarian     text,
  next_due_date    date,
  notes            text,
  created_at       timestamptz default now()
);

alter table public.pet_vaccines enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'pet_vaccines' and policyname = 'pet_vaccines: all for owner'
  ) then
    create policy "pet_vaccines: all for owner"
      on public.pet_vaccines for all
      using (
        exists (
          select 1 from public.pets
          where pets.id = pet_id and pets.user_id = auth.uid()
        )
      );
  end if;
end $$;

-- ─── REMINDERS ───────────────────────────────────────────────────────────────
create table if not exists public.reminders (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.users(id) on delete cascade,
  pet_id      uuid references public.pets(id) on delete set null,
  title       text not null,
  due_date    timestamptz,
  completed   boolean not null default false,
  created_at  timestamptz default now()
);

alter table public.reminders enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'reminders' and policyname = 'reminders: all for owner'
  ) then
    create policy "reminders: all for owner"
      on public.reminders for all using (auth.uid() = user_id);
  end if;
end $$;

-- ─── LOCAL BUSINESSES ────────────────────────────────────────────────────────
create table if not exists public.local_businesses (
  id           uuid primary key default uuid_generate_v4(),
  name         text not null,
  city         text not null,
  category     text not null check (category in ('veterinaria', 'hotel', 'paseador', 'petshop')),
  address      text,
  phone        text,
  description  text,
  banner_url   text,
  is_promoted  boolean not null default false,
  created_at   timestamptz default now()
);

alter table public.local_businesses enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'local_businesses' and policyname = 'local_businesses: public read'
  ) then
    create policy "local_businesses: public read"
      on public.local_businesses for select using (true);
  end if;
end $$;

-- Seed example businesses (skip duplicates)
insert into public.local_businesses (name, city, category, address, phone, description, is_promoted)
select name, city, category, address, phone, description, is_promoted from (values
  ('VetCare Palermo',    'Buenos Aires', 'veterinaria', 'Av. Santa Fe 3400',   '+54 11 4444-5555', 'Clínica veterinaria 24 horas.',    true),
  ('Happy Paws Hotel',   'Buenos Aires', 'hotel',       'Av. Corrientes 1234', '+54 11 5555-6666', 'Hotel boutique para mascotas.',    false),
  ('RunDog Paseadores',  'Buenos Aires', 'paseador',    'Palermo Soho',        '+54 11 6666-7777', 'Paseos grupales e individuales.',  false),
  ('PetShop Milanesita', 'Córdoba',      'petshop',     'Bv. San Juan 500',    '+54 351 444-3333', 'Todo para tu mascota.',            true)
) as v(name, city, category, address, phone, description, is_promoted)
where not exists (
  select 1 from public.local_businesses lb where lb.name = v.name and lb.city = v.city
);

-- ─── PET EXTENDED FIELDS (migration, idempotent) ──────────────────────────────
alter table public.pets add column if not exists animal_type   text;
alter table public.pets add column if not exists sex           text check (sex in ('male', 'female'));
alter table public.pets add column if not exists weight        numeric(5,2);
alter table public.pets add column if not exists color_description text;
alter table public.pets add column if not exists estimated_age text;
alter table public.pets add column if not exists diseases      text;
alter table public.pets add column if not exists medication    text;
alter table public.pets add column if not exists photo_urls    text[];

-- ─── PLACES ──────────────────────────────────────────────────────────────────
create table if not exists public.places (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references public.users(id) on delete set null,
  service_type  text not null check (service_type in ('veterinaria', 'paseador', 'hotel_canino', 'pet_shop')),
  name          text not null,
  address       text,
  city          text not null,
  phone         text,
  instagram     text,
  description   text,
  price_range   text,
  rating        numeric(3,1) not null default 0,
  review_count  integer not null default 0,
  photo_urls    text[],
  created_at    timestamptz default now()
);

alter table public.places enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'places' and policyname = 'places: public read'
  ) then
    create policy "places: public read"
      on public.places for select using (true);
  end if;
  if not exists (
    select 1 from pg_policies where tablename = 'places' and policyname = 'places: authenticated insert'
  ) then
    create policy "places: authenticated insert"
      on public.places for insert with check (auth.uid() is not null);
  end if;
end $$;
