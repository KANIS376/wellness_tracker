-- ============================================================
-- AI Wellness Tracker — Supabase Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- Step 1: Create the profiles table
-- This stores extra info about each user (name, role)
create table if not exists public.profiles (
  id         uuid primary key,
  full_name  text not null default '',
  role       text not null default 'user', -- 'user' or 'admin'
  created_at timestamptz not null default now()
);

alter table public.profiles drop constraint if exists profiles_id_fkey;

-- Step 2: Create the meals table
-- This stores every meal entry + AI analysis
create table if not exists public.meals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null,
  description     text not null,
  image_url       text,                -- optional photo URL from Supabase storage
  calories        integer,             -- estimated by AI
  protein_g       numeric(6,2),        -- protein in grams, from AI
  carbs_g         numeric(6,2),        -- carbs in grams, from AI
  fat_g           numeric(6,2),        -- fat in grams, from AI
  health_insight  text,                -- short AI-generated health tip
  status          text not null default 'pending',  -- 'pending', 'reviewed', 'flagged'
  admin_comment   text,                -- admin review note
  created_at      timestamptz not null default now()
);

-- Step 3: Enable Row Level Security (RLS)
-- RLS means users can only access their own data by default
alter table public.profiles enable row level security;
alter table public.meals enable row level security;

-- Step 4: RLS Policies for profiles
-- Users can read and update their own profile
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

-- NOTE: No admin profile policy is needed for this app right now.
-- Keeping profile access limited to the authenticated user only.

-- Step 5: RLS Policies for meals
-- Users can see and create their own meals
drop policy if exists "Users can view own meals" on public.meals;
create policy "Users can view own meals"
  on public.meals for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own meals" on public.meals;
create policy "Users can insert own meals"
  on public.meals for insert
  with check (auth.uid() = user_id);

-- Admins can view all meals
drop policy if exists "Admins can view all meals" on public.meals;
create policy "Admins can view all meals"
  on public.meals for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Admins can update any meal (to add comments and change status)
drop policy if exists "Admins can update any meal" on public.meals;
create policy "Admins can update any meal"
  on public.meals for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Ensure meal ownership does not require auth.users permissions
alter table public.meals drop constraint if exists meals_user_id_fkey;

-- Remove legacy auth.users trigger/function if it exists
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop function if exists public.get_my_meals();
drop function if exists public.get_my_meal_stats();

-- Step 6: Optional profile row creation
-- This app does not require automatic profile creation via auth.users.
-- If you want profile rows, create them manually or use Supabase Auth metadata.

-- Step 7: Create RPC helpers for user meal access
create or replace function public.get_my_meal_stats()
returns table(total_count integer, today_count integer)
language sql
security definer
set row_security = off
as $$
  select
    count(*) as total_count,
    count(*) filter (where created_at >= date_trunc('day', timezone('utc', now()))) as today_count
  from public.meals
  where user_id = auth.uid();
$$;

grant execute on function public.get_my_meal_stats() to authenticated;

create or replace function public.get_my_meals()
returns table(
  id uuid,
  user_id uuid,
  description text,
  image_url text,
  calories integer,
  protein_g numeric(6,2),
  carbs_g numeric(6,2),
  fat_g numeric(6,2),
  health_insight text,
  status text,
  admin_comment text,
  created_at timestamptz
)
language sql
security definer
set row_security = off
as $$
  select
    id,
    user_id,
    description,
    image_url,
    calories,
    protein_g,
    carbs_g,
    fat_g,
    health_insight,
    status,
    admin_comment,
    created_at
  from public.meals
  where user_id = auth.uid()
  order by created_at desc;
$$;

grant execute on function public.get_my_meals() to authenticated;

-- Step 8: Create a storage bucket for meal images
-- Run this separately in the Supabase dashboard Storage section
-- OR uncomment if your Supabase version supports it via SQL:
-- insert into storage.buckets (id, name, public) values ('meal-images', 'meal-images', true);

-- Step 8: Storage policies (run after creating the bucket)
-- Allow authenticated users to upload images
-- create policy "Authenticated users can upload meal images"
--   on storage.objects for insert
--   with check (bucket_id = 'meal-images' and auth.role() = 'authenticated');

-- Allow anyone to view meal images (public bucket)
-- create policy "Anyone can view meal images"
--   on storage.objects for select
--   using (bucket_id = 'meal-images');

-- ============================================================
-- DONE! Your database is ready.
-- ============================================================
