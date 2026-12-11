-- BOYSTRIBE 2.0 — secure Supabase starter schema
-- Run in Supabase SQL Editor on a NEW project, or review carefully before merging into an existing DB.
-- This schema intentionally does NOT reuse the old PIN-based authentication table.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  city text not null default 'Pune',
  college_name text,
  course_stream text,
  avatar_url text,
  bio text,
  role text not null default 'student' check (role in ('student','moderator','admin')),
  is_verified_student boolean not null default false,
  is_banned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.accommodation_listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  listing_type text not null check (listing_type in ('boys_pg','boys_hostel','shared_room')),
  area text not null,
  full_address text not null,
  monthly_rent integer not null check (monthly_rent >= 0),
  security_deposit integer not null default 0 check (security_deposit >= 0),
  available_beds integer not null default 1 check (available_beds >= 0),
  amenities text[] not null default '{}',
  description text,
  image_urls text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected','inactive')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_listings (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.accommodation_listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, listing_id)
);

create table if not exists public.student_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  post_type text not null check (post_type in ('lost','found','market','community','notice')),
  title text not null,
  body text not null,
  area text,
  price integer check (price is null or price >= 0),
  status text not null default 'active' check (status in ('active','hidden','resolved','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action_type text not null,
  target_type text,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists accommodation_status_area_idx on public.accommodation_listings(status, area);
create index if not exists accommodation_owner_idx on public.accommodation_listings(owner_id);
create index if not exists student_posts_type_created_idx on public.student_posts(post_type, created_at desc);
create index if not exists reports_status_idx on public.reports(status, created_at desc);

-- Create a profile automatically when a user signs up. Role is always student here.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Helper function: admin/moderator authority is read from the protected profile row.
create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid() and is_banned = false;
$$;

alter table public.profiles enable row level security;
alter table public.accommodation_listings enable row level security;
alter table public.saved_listings enable row level security;
alter table public.student_posts enable row level security;
alter table public.reports enable row level security;
alter table public.activity_logs enable row level security;

-- Profiles: signed-in members can see basic profiles; only owner can update their own row.
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles for select to authenticated
using (is_banned = false or id = auth.uid() or public.current_user_role() = 'admin');
drop policy if exists "profiles_update_owner" on public.profiles;
create policy "profiles_update_owner" on public.profiles for update to authenticated
using (id = auth.uid() and is_banned = false)
with check (id = auth.uid() and role = 'student' and is_banned = false);

-- Accommodation: public visitors may read approved listings only; owners manage their own pending listings.
drop policy if exists "listings_public_approved" on public.accommodation_listings;
create policy "listings_public_approved" on public.accommodation_listings for select to anon, authenticated
using (status = 'approved' or owner_id = auth.uid() or public.current_user_role() in ('moderator','admin'));
drop policy if exists "listings_insert_owner" on public.accommodation_listings;
create policy "listings_insert_owner" on public.accommodation_listings for insert to authenticated
with check (owner_id = auth.uid() and status = 'pending');
drop policy if exists "listings_update_owner_or_admin" on public.accommodation_listings;
create policy "listings_update_owner_or_admin" on public.accommodation_listings for update to authenticated
using (owner_id = auth.uid() or public.current_user_role() in ('moderator','admin'))
with check ((owner_id = auth.uid() and status in ('pending','inactive')) or public.current_user_role() in ('moderator','admin'));
drop policy if exists "listings_delete_owner_or_admin" on public.accommodation_listings;
create policy "listings_delete_owner_or_admin" on public.accommodation_listings for delete to authenticated
using (owner_id = auth.uid() or public.current_user_role() = 'admin');

-- Saved listings are private to the signed-in user.
drop policy if exists "saved_owner_all" on public.saved_listings;
create policy "saved_owner_all" on public.saved_listings for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Student posts: public can read active posts; owner can create/update their own; moderators can moderate.
drop policy if exists "posts_read_active" on public.student_posts;
create policy "posts_read_active" on public.student_posts for select to anon, authenticated
using (status = 'active' or author_id = auth.uid() or public.current_user_role() in ('moderator','admin'));
drop policy if exists "posts_insert_owner" on public.student_posts;
create policy "posts_insert_owner" on public.student_posts for insert to authenticated
with check (author_id = auth.uid() and status = 'active');
drop policy if exists "posts_update_owner_or_mod" on public.student_posts;
create policy "posts_update_owner_or_mod" on public.student_posts for update to authenticated
using (author_id = auth.uid() or public.current_user_role() in ('moderator','admin'))
with check (author_id = auth.uid() or public.current_user_role() in ('moderator','admin'));

-- Reports: users can submit and read their own reports. Moderators/admins can review.
drop policy if exists "reports_insert_self" on public.reports;
create policy "reports_insert_self" on public.reports for insert to authenticated
with check (reporter_id = auth.uid());
drop policy if exists "reports_read_self_or_mod" on public.reports;
create policy "reports_read_self_or_mod" on public.reports for select to authenticated
using (reporter_id = auth.uid() or public.current_user_role() in ('moderator','admin'));
drop policy if exists "reports_update_mod" on public.reports;
create policy "reports_update_mod" on public.reports for update to authenticated
using (public.current_user_role() in ('moderator','admin'))
with check (public.current_user_role() in ('moderator','admin'));

-- Audit logs are private to admins; browser clients cannot write directly.
drop policy if exists "activity_logs_admin_read" on public.activity_logs;
create policy "activity_logs_admin_read" on public.activity_logs for select to authenticated
using (public.current_user_role() = 'admin');

revoke all on public.activity_logs from anon, authenticated;
grant select on public.activity_logs to authenticated;
grant select on public.profiles, public.accommodation_listings, public.student_posts to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.accommodation_listings to authenticated;
grant select, insert, delete on public.saved_listings to authenticated;
grant insert, update on public.student_posts to authenticated;
grant select, insert, update on public.reports to authenticated;

-- IMPORTANT: promote your first admin manually from SQL Editor after creating your account:
-- update public.profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';
-- Never expose a Supabase service_role key in frontend code or GitHub.
