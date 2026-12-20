-- =============================================================================
-- İkimiz — Ücretsiz Supabase (PostgreSQL + Realtime + Storage) Şeması
-- Supabase Dashboard > SQL Editor kısmına yapıştırıp çalıştırın.
-- =============================================================================

create extension if not exists pgcrypto;

-- 1. Çift Odası
create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  pairing_code text not null unique,
  relationship_start_date date not null default '2025-10-18',
  streak_days integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Profil & Anlık Durum / Adım / Konum
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  couple_id uuid references public.couples(id) on delete cascade,
  role text not null default 'partner_a' check (role in ('partner_a', 'partner_b')),
  name text not null,
  gender text not null default 'male' check (gender in ('male', 'female')),
  hair_style text not null default 'short' check (hair_style in ('short', 'straight', 'wavy', 'bun', 'curly')),
  hair_color text not null default '#1E1B18',
  shirt_color text not null default '#2B548A',
  glasses text not null default 'none' check (glasses in ('none', 'round', 'square')),
  steps integer not null default 0,
  activity text not null default 'Ders çalışıyor',
  feeling_text text not null default 'Seni özledi',
  lat double precision not null default 36.86644,
  lng double precision not null default 30.63031,
  fcm_token text,
  updated_at timestamptz not null default now(),
  unique (couple_id, role)
);

-- Mevcut veritabanı tablolarına v1.0.3 avatar eklentilerini güvenle ekle
alter table public.profiles
  add column if not exists gender text not null default 'male';
alter table public.profiles
  add column if not exists glasses text not null default 'none';

do $$
begin
  if exists (select 1 from pg_constraint where conname = 'profiles_hair_style_check') then
    alter table public.profiles drop constraint profiles_hair_style_check;
  end if;
  alter table public.profiles
    add constraint profiles_hair_style_check
    check (hair_style in ('short', 'straight', 'wavy', 'bun', 'curly'));
exception when duplicate_object then null;
end $$;

-- 3. Günlük Kalp Serisi
create table if not exists public.daily_hearts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  heart_date date not null default current_date,
  pressed_at timestamptz not null default now(),
  unique (couple_id, user_id, heart_date)
);

-- 4. Ortak Çizim & El Yazısı Not Panosu
create table if not exists public.canvas_notes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade unique,
  author_name text not null,
  strokes_json jsonb not null default '[]'::jsonb,
  texts_json jsonb not null default '[]'::jsonb,
  stamps_json jsonb not null default '[]'::jsonb,
  caption text not null default '',
  updated_at timestamptz not null default now()
);

-- 5. 100 Metre Mesafe Kilitli Zaman Kapsülü
create table if not exists public.time_capsules (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  client_id text,
  author_name text not null,
  kind text not null default 'text' check (kind in ('text', 'photo', 'audio')),
  title text not null,
  body text not null default '',
  media_path text,
  duration_sec integer,
  created_at timestamptz not null default now(),
  unique (couple_id, client_id)
);

alter table public.time_capsules
  add column if not exists client_id text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_couple_role_unique'
  ) then
    begin
      alter table public.profiles add constraint profiles_couple_role_unique unique (couple_id, role);
    exception when duplicate_table or duplicate_object then null;
    end;
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'canvas_notes_couple_unique'
  ) then
    begin
      alter table public.canvas_notes add constraint canvas_notes_couple_unique unique (couple_id);
    exception when duplicate_table or duplicate_object then null;
    end;
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'time_capsules_couple_client_unique'
  ) then
    begin
      alter table public.time_capsules add constraint time_capsules_couple_client_unique unique (couple_id, client_id);
    exception when duplicate_table or duplicate_object then null;
    end;
  end if;
end $$;

-- 6. Geofence Güvenli Varış Bölgeleri (Yurt, Okul, Kütüphane)
create table if not exists public.geofences (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  label text not null,
  lat double precision not null,
  lng double precision not null,
  radius_m integer not null default 150
);

-- 7. Anlık Sevgi Dürtmesi (Nudge)
create table if not exists public.nudges (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- Yardımcı Fonksiyon ve Row Level Security (RLS)
-- =============================================================================

create or replace function public.is_couple_member(target_couple_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.couple_id = target_couple_id
      and p.user_id = auth.uid()
  );
$$;

alter table public.couples enable row level security;
alter table public.profiles enable row level security;
alter table public.daily_hearts enable row level security;
alter table public.canvas_notes enable row level security;
alter table public.time_capsules enable row level security;
alter table public.geofences enable row level security;
alter table public.nudges enable row level security;

create policy "Couple members read couple"
  on public.couples for select
  using (public.is_couple_member(id));

create policy "Authenticated users create couple"
  on public.couples for insert
  with check (auth.uid() is not null);

create policy "Couple members update couple"
  on public.couples for update
  using (public.is_couple_member(id));

create policy "Couple members read profiles"
  on public.profiles for select
  using (user_id = auth.uid() or (couple_id is not null and public.is_couple_member(couple_id)));

create policy "User inserts own profile"
  on public.profiles for insert
  with check (user_id = auth.uid());

create policy "User updates own profile"
  on public.profiles for update
  using (user_id = auth.uid());

create policy "Couple members manage daily hearts"
  on public.daily_hearts for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id) and user_id = auth.uid());

create policy "Couple members manage canvas notes"
  on public.canvas_notes for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

create policy "Couple members manage time capsules"
  on public.time_capsules for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

create policy "Couple members manage geofences"
  on public.geofences for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

create policy "Couple members read and send nudges"
  on public.nudges for all
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id) and sender_id = auth.uid());

-- =============================================================================
-- Faz 2 & v1.0.3: Çift Eşleşme RPC'si (Anonymous Auth + Ön Ayar Aktarımı)
-- =============================================================================

create or replace function public.join_couple_by_code(
  p_pairing_code text,
  p_role text default 'partner_a',
  p_name text default 'Ben',
  p_hair_style text default 'short',
  p_hair_color text default '#1E1B18',
  p_shirt_color text default '#2B548A',
  p_fcm_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_pairing_code, '')));
  v_role text := case when p_role = 'partner_b' then 'partner_b' else 'partner_a' end;
  v_couple public.couples%rowtype;
  v_profile public.profiles%rowtype;
begin
  if v_uid is null then
    raise exception 'Anonymous Auth oturumu gerekli.';
  end if;

  if length(v_code) < 3 then
    raise exception 'Geçersiz eşleşme kodu.';
  end if;

  select * into v_couple
  from public.couples
  where pairing_code = v_code
  limit 1;

  if not found then
    insert into public.couples (pairing_code)
    values (v_code)
    returning * into v_couple;
  end if;

  insert into public.canvas_notes (couple_id, author_name)
  values (v_couple.id, p_name)
  on conflict (couple_id) do nothing;

  insert into public.profiles (
    user_id,
    couple_id,
    role,
    name,
    hair_style,
    hair_color,
    shirt_color,
    fcm_token,
    updated_at
  )
  values (
    v_uid,
    v_couple.id,
    v_role,
    coalesce(nullif(trim(p_name), ''), case when v_role = 'partner_b' then 'Sevgilim' else 'Ben' end),
    p_hair_style,
    p_hair_color,
    p_shirt_color,
    p_fcm_token,
    now()
  )
  on conflict (couple_id, role) do update
  set
    user_id = v_uid,
    name = excluded.name,
    hair_style = excluded.hair_style,
    hair_color = excluded.hair_color,
    shirt_color = excluded.shirt_color,
    fcm_token = coalesce(excluded.fcm_token, public.profiles.fcm_token),
    updated_at = now()
  returning * into v_profile;

  return jsonb_build_object(
    'couple_id', v_couple.id,
    'pairing_code', v_couple.pairing_code,
    'relationship_start_date', v_couple.relationship_start_date,
    'streak_days', v_couple.streak_days,
    'profile_id', v_profile.id,
    'role', v_profile.role
  );
end;
$$;

grant execute on function public.join_couple_by_code(text, text, text, text, text, text, text) to authenticated;

-- =============================================================================
-- Zaman Kapsülü Medya Depolama Bucket'ı (Fotoğraf + Sesli Not)
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('capsules', 'capsules', true)
on conflict (id) do nothing;

drop policy if exists "Couple members view capsule media" on storage.objects;
create policy "Couple members view capsule media"
  on storage.objects for select
  using (bucket_id = 'capsules');

drop policy if exists "Couple members upload capsule media" on storage.objects;
create policy "Couple members upload capsule media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'capsules'
    and exists (
      select 1
      from public.profiles p
      where p.user_id = auth.uid()
        and p.couple_id::text = (storage.foldername(name))[1]
    )
  );

drop policy if exists "Couple members update capsule media" on storage.objects;
create policy "Couple members update capsule media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'capsules'
    and exists (
      select 1
      from public.profiles p
      where p.user_id = auth.uid()
        and p.couple_id::text = (storage.foldername(name))[1]
    )
  );

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.couples,
  public.profiles,
  public.daily_hearts,
  public.canvas_notes,
  public.time_capsules,
  public.geofences,
  public.nudges
to authenticated;
grant execute on function public.is_couple_member(uuid) to authenticated;
grant execute on function public.join_couple_by_code(text, text, text, text, text, text, text) to authenticated;

do $$
declare
  tbl text;
begin
  foreach tbl in array array['couples', 'profiles', 'daily_hearts', 'canvas_notes', 'time_capsules', 'nudges']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;
