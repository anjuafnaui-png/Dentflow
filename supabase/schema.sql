-- DentFlow · Supabase schema for receptionist sign-in + onboarding
-- Run this once in Supabase → SQL Editor → New query → Run.
-- Safe to re-run: it uses "if not exists" / "or replace" everywhere.

-- ─────────────────────────────────────────────────────────────
-- 1. Tables
-- ─────────────────────────────────────────────────────────────

-- A dental clinic (one row per clinic using DentFlow)
create table if not exists public.clinics (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

-- Invites: the clinic admin adds an email + role here BEFORE the receptionist signs up.
-- Onboarding shows this role/email as "Locked" (set by your clinic).
create table if not exists public.invites (
  email       text primary key,                 -- always stored lower-case
  clinic_id   uuid not null references public.clinics(id) on delete cascade,
  role        text not null default 'Receptionist'
              check (role in ('Admin','Receptionist','Doctor','Assistant')),
  invited_at  timestamptz not null default now(),
  accepted_at timestamptz
);

-- One profile per signed-in user (id = auth.users.id)
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  clinic_id       uuid references public.clinics(id) on delete set null,
  email           text not null,
  role            text not null default 'Receptionist',
  full_name       text,
  phone           text,                          -- 10-digit Indian mobile, no +91
  avatar_url      text,
  onboarding_step smallint not null default 1,   -- 1 profile · 2 import · 3 demo · 4 done
  onboarded_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint phone_format check (phone is null or phone ~ '^[6-9][0-9]{9}$')
);

-- Patients belong to a clinic
create table if not exists public.patients (
  id          uuid primary key default gen_random_uuid(),
  clinic_id   uuid not null references public.clinics(id) on delete cascade,
  name        text not null,
  phone       text,
  age         smallint,
  gender      text,
  last_visit  date,
  source      text not null default 'manual',    -- manual · import-app · import-scan · import-link
  import_id   uuid,
  created_at  timestamptz not null default now()
);
create index if not exists patients_clinic_phone on public.patients (clinic_id, phone);

-- Each import attempt made during onboarding (step 2)
create table if not exists public.patient_imports (
  id          uuid primary key default gen_random_uuid(),
  clinic_id   uuid not null references public.clinics(id) on delete cascade,
  created_by  uuid not null references auth.users(id) on delete cascade default auth.uid(),
  method      text not null check (method in ('scan','app','link','team')),
  source      text,                               -- file name or Google Sheets link
  file_path   text,                               -- path in the "imports" storage bucket
  status      text not null default 'queued' check (status in ('queued','processing','done','failed')),
  total       int not null default 0,
  duplicates  int not null default 0,
  needs_check int not null default 0,
  created_at  timestamptz not null default now()
);

-- Practice booking from onboarding step 3 (kept separate from real appointments)
create table if not exists public.demo_bookings (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade default auth.uid(),
  patient_name text not null,
  doctor_name  text not null,
  slot_minutes int not null,                      -- minutes after midnight, e.g. 630 = 10:30
  created_at   timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- 2. Helpers + triggers
-- ─────────────────────────────────────────────────────────────

-- The clinic of the signed-in user (used by the security policies below)
create or replace function public.my_clinic_id()
returns uuid language sql stable security definer set search_path = public as $$
  select clinic_id from public.profiles where id = auth.uid()
$$;

-- When someone signs up, create their profile.
-- Invited emails get their invite's clinic + role. TESTING MODE: anyone else joins
-- the first clinic as Receptionist (no invite needed). To require invites again,
-- replace the coalesce(...) below with just inv.clinic_id.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare inv public.invites; v_clinic uuid;
begin
  select * into inv from public.invites where email = lower(new.email);
  v_clinic := coalesce(inv.clinic_id, (select id from public.clinics order by created_at limit 1));
  insert into public.profiles (id, email, clinic_id, role, full_name)
  values (new.id, lower(new.email), v_clinic, coalesce(inv.role, 'Receptionist'),
          new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  if inv.email is not null then
    update public.invites set accepted_at = now() where email = inv.email;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at fresh, and stop users changing their own role / email / clinic
-- (those are "Locked – set by your clinic").
create or replace function public.protect_profile()
returns trigger language plpgsql as $$
begin
  if auth.uid() = old.id then
    new.role := old.role; new.email := old.email; new.clinic_id := old.clinic_id;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_protect on public.profiles;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile();

-- Bulk import with duplicate check by phone (used by onboarding step 2).
-- rows = [{"name":"Anjali Menon","phone":"9876543210","age":32,"gender":"F","last_visit":"2026-10-02"}, ...]
create or replace function public.import_patients(p_import_id uuid, p_rows jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c uuid := public.my_clinic_id();
  r jsonb; n int := 0; dup int := 0; bad int := 0; ph text; v_method text;
begin
  if c is null then raise exception 'Your account is not linked to a clinic yet'; end if;
  select pi.method into v_method from public.patient_imports pi where pi.id = p_import_id and pi.clinic_id = c;
  if v_method is null then raise exception 'Import not found'; end if;

  for r in select * from jsonb_array_elements(p_rows) loop
    ph := right(regexp_replace(coalesce(r->>'phone',''), '\D', '', 'g'), 10);
    if coalesce(trim(r->>'name'),'') = '' then bad := bad + 1; continue; end if;
    if ph <> '' and exists (select 1 from public.patients where clinic_id = c and phone = ph) then
      dup := dup + 1;  -- shared number: keep as a family member, still insert
    end if;
    if ph !~ '^[6-9][0-9]{9}$' then bad := bad + 1; end if;
    insert into public.patients (clinic_id, name, phone, age, gender, last_visit, source, import_id)
    values (c, trim(r->>'name'), nullif(ph,''),
            nullif(r->>'age','')::smallint, nullif(r->>'gender',''),
            nullif(r->>'last_visit','')::date, 'import-' || v_method, p_import_id);
    n := n + 1;
  end loop;

  update public.patient_imports
     set status = 'done', total = n, duplicates = dup, needs_check = bad
   where id = p_import_id;
  return jsonb_build_object('n', n, 'dup', dup, 'check', bad);
end $$;

-- ─────────────────────────────────────────────────────────────
-- 3. Row Level Security: each user only sees their own clinic
-- ─────────────────────────────────────────────────────────────
alter table public.clinics          enable row level security;
alter table public.invites          enable row level security;
alter table public.profiles         enable row level security;
alter table public.patients         enable row level security;
alter table public.patient_imports  enable row level security;
alter table public.demo_bookings    enable row level security;

drop policy if exists "clinic: members read"       on public.clinics;
create policy "clinic: members read" on public.clinics for select using (id = public.my_clinic_id());

drop policy if exists "invites: admins manage"     on public.invites;
create policy "invites: admins manage" on public.invites for all
  using (clinic_id = public.my_clinic_id() and exists (select 1 from public.profiles where id = auth.uid() and role = 'Admin'))
  with check (clinic_id = public.my_clinic_id());

drop policy if exists "profiles: read clinic"      on public.profiles;
create policy "profiles: read clinic" on public.profiles for select using (id = auth.uid() or clinic_id = public.my_clinic_id());
drop policy if exists "profiles: update self"      on public.profiles;
create policy "profiles: update self" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "patients: clinic all"       on public.patients;
create policy "patients: clinic all" on public.patients for all
  using (clinic_id = public.my_clinic_id()) with check (clinic_id = public.my_clinic_id());

drop policy if exists "imports: clinic all"        on public.patient_imports;
create policy "imports: clinic all" on public.patient_imports for all
  using (clinic_id = public.my_clinic_id()) with check (clinic_id = public.my_clinic_id() and created_by = auth.uid());

drop policy if exists "demo: own"                  on public.demo_bookings;
create policy "demo: own" on public.demo_bookings for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ─────────────────────────────────────────────────────────────
-- 4. Storage: profile photos (public) and import files (private)
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/png','image/jpeg'])
on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit)
values ('imports', 'imports', false, 20971520)
on conflict (id) do nothing;

-- files live at  avatars/<user id>/photo.jpg   and   imports/<clinic id>/<file>
drop policy if exists "avatars: own upload"   on storage.objects;
create policy "avatars: own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars: own update"   on storage.objects;
create policy "avatars: own update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "imports: clinic upload" on storage.objects;
create policy "imports: clinic upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'imports' and (storage.foldername(name))[1] = public.my_clinic_id()::text);
drop policy if exists "imports: clinic read"   on storage.objects;
create policy "imports: clinic read" on storage.objects for select to authenticated
  using (bucket_id = 'imports' and (storage.foldername(name))[1] = public.my_clinic_id()::text);

-- ─────────────────────────────────────────────────────────────
-- 5. Table permissions for signed-in users
--    (newer Supabase projects don't grant these automatically;
--     Row Level Security above still limits each user to their own clinic)
-- ─────────────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.my_clinic_id() to authenticated;
grant execute on function public.import_patients(uuid, jsonb) to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;

-- ---------- shared clinic data: one live copy of the day (queue, bookings, bills) per clinic ----------
create table if not exists public.clinic_state (
  clinic_id  uuid primary key references public.clinics(id) on delete cascade,
  state      jsonb not null,
  version    bigint not null default 1,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.clinic_state enable row level security;
create policy "clinic_state: members read" on public.clinic_state for select to authenticated using (clinic_id = (select public.my_clinic_id()));
create policy "clinic_state: members insert" on public.clinic_state for insert to authenticated with check (clinic_id = (select public.my_clinic_id()) and updated_by = (select auth.uid()));
create policy "clinic_state: members update" on public.clinic_state for update to authenticated using (clinic_id = (select public.my_clinic_id())) with check (clinic_id = (select public.my_clinic_id()) and updated_by = (select auth.uid()));
create or replace function public.clinic_state_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); if tg_op = 'UPDATE' then new.version := old.version + 1; end if; return new; end $$;
create trigger clinic_state_touch before insert or update on public.clinic_state for each row execute function public.clinic_state_touch();
alter publication supabase_realtime add table public.clinic_state;

-- ---------- clinic data, one table per group (one row per item; the app writes only what changed) ----------
-- clinic_state above keeps settings and counters. Realtime is on for all of these.
create or replace function public.clinic_row_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
do $$
declare t text;
begin
  foreach t in array array['clinic_doctors','clinic_treatments','clinic_patients','clinic_appointments','clinic_queue','clinic_payments','clinic_followups','clinic_enquiries','clinic_messages','clinic_waitlist'] loop
    execute format($f$
      create table if not exists public.%1$I (
        clinic_id uuid not null references public.clinics(id) on delete cascade, id text not null, pos integer not null default 0,
        data jsonb not null, client text, updated_by uuid references auth.users(id) on delete set null, updated_at timestamptz not null default now(),
        primary key (clinic_id, id));
      alter table public.%1$I enable row level security;
      alter table public.%1$I replica identity full;
      create policy "members read" on public.%1$I for select to authenticated using (clinic_id = (select public.my_clinic_id()));
      create policy "members insert" on public.%1$I for insert to authenticated with check (clinic_id = (select public.my_clinic_id()) and updated_by = (select auth.uid()));
      create policy "members update" on public.%1$I for update to authenticated using (clinic_id = (select public.my_clinic_id())) with check (clinic_id = (select public.my_clinic_id()) and updated_by = (select auth.uid()));
      create policy "members delete" on public.%1$I for delete to authenticated using (clinic_id = (select public.my_clinic_id()));
      create trigger touch before update on public.%1$I for each row execute function public.clinic_row_touch();
    $f$, t);
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
end $$;
