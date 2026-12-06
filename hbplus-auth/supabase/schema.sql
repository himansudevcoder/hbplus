-- ===== Roles =====
create type public.app_role as enum ('admin', 'user');

-- ===== Allowed domains (server-side source of truth) =====
create table public.allowed_domains (
  domain text primary key check (domain = lower(domain))
);
alter table public.allowed_domains enable row level security; -- no policies = no client access
-- insert into public.allowed_domains (domain) values ('hbplus.fit');
insert into public.allowed_domains (domain) values ('gmail.com');

-- ===== Profiles =====
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  last_login timestamptz
);
alter table public.profiles enable row level security;

-- ===== Helper: is current user an admin? =====
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- ===== RLS: read only. No insert/update/delete policies on purpose =====
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_select_admin" on public.profiles
  for select to authenticated using (public.is_admin());

-- ===== Admin-only role change (cannot change own role) =====
create or replace function public.set_user_role(target uuid, new_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Forbidden' using errcode = '42501';
  end if;
  if target = (select auth.uid()) then
    raise exception 'You cannot change your own role';
  end if;
  update public.profiles set role = new_role where id = target;
end;
$$;
revoke execute on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;

-- ===== DOMAIN GATE: rejects any signup outside allowed domains =====
create or replace function public.enforce_email_domain()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email is null or not exists (
    select 1 from public.allowed_domains d
    where d.domain = lower(split_part(new.email, '@', 2))
  ) then
    raise exception 'Access restricted. Please login using your official domain email.';
  end if;
  return new;
end;
$$;

create trigger enforce_email_domain_trg
  before insert or update of email on auth.users
  for each row execute function public.enforce_email_domain();

-- ===== Auto-create profile on signup =====
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, last_login)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    now()
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== Keep last_login in sync =====
create or replace function public.sync_last_login()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set last_login = new.last_sign_in_at where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_login
  after update of last_sign_in_at on auth.users
  for each row execute function public.sync_last_login();