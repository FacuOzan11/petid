-- ============================================================
-- PetID — Migration 001: new pet fields + places table
-- Run this in Supabase → SQL Editor
-- Safe to run multiple times (idempotent)
-- ============================================================

-- ─── New columns on pets ──────────────────────────────────────────────────────
alter table public.pets add column if not exists animal_type        text;
alter table public.pets add column if not exists sex                text check (sex in ('male', 'female'));
alter table public.pets add column if not exists weight             numeric(5,2);
alter table public.pets add column if not exists color_description  text;
alter table public.pets add column if not exists estimated_age      text;
alter table public.pets add column if not exists diseases           text;
alter table public.pets add column if not exists medication         text;
alter table public.pets add column if not exists photo_urls         text[];

-- ─── Places table ─────────────────────────────────────────────────────────────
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
