-- ============================================================
-- PetID — Migration 002: backfill missing public.users rows
-- Run this in Supabase → SQL Editor
-- Safe to run multiple times (idempotent)
-- ============================================================

-- If a user signed up before the on_auth_user_created trigger was set up
-- (or via a path that bypassed it), their auth.users row exists but
-- public.users does NOT. This causes FK violations on pets / places inserts.
-- This migration creates the missing rows from auth.users metadata.

insert into public.users (id, full_name, avatar_url)
select
  au.id,
  au.raw_user_meta_data ->> 'full_name',
  au.raw_user_meta_data ->> 'avatar_url'
from auth.users au
where not exists (
  select 1 from public.users pu where pu.id = au.id
);
