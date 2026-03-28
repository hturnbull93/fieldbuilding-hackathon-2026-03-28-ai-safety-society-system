-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================
create type public.user_role as enum ('committee_member');

-- ============================================================
-- PROFILES
-- Mirrors auth.users. Created automatically via trigger.
-- ============================================================
create table public.profiles (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null unique references auth.users(id) on delete cascade,
  display_name  text not null,
  role          public.user_role not null default 'committee_member',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.email),
    'committee_member'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- SOCIETY INFO (singleton — always exactly one row)
-- ============================================================
create table public.society_info (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null default 'My Society',
  purpose_text  text not null default '',
  updated_at    timestamptz not null default now(),
  updated_by    uuid references public.profiles(id) on delete set null
);

-- Seed the singleton row
insert into public.society_info (name, purpose_text)
values ('My Society', '');

-- ============================================================
-- COMMITTEE ROLES
-- ============================================================
create table public.committee_roles (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  description   text not null default '',
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- MEMBERS
-- ============================================================
create table public.members (
  id                uuid primary key default uuid_generate_v4(),
  profile_id        uuid not null references public.profiles(id) on delete cascade,
  committee_role_id uuid not null references public.committee_roles(id) on delete restrict,
  year              integer not null,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now()
);

-- ============================================================
-- PROCESSES
-- ============================================================
create table public.processes (
  id                    uuid primary key default uuid_generate_v4(),
  title                 text not null,
  description           text not null default '',
  frequency             text not null default '',
  instructions_markdown text not null default '',
  display_order         integer not null default 0,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table public.process_role_assignments (
  process_id        uuid not null references public.processes(id) on delete cascade,
  committee_role_id uuid not null references public.committee_roles(id) on delete cascade,
  primary key (process_id, committee_role_id)
);

-- ============================================================
-- EVENT TYPES
-- ============================================================
create table public.event_types (
  id            uuid primary key default uuid_generate_v4(),
  title         text not null,
  description   text not null default '',
  cadence       text not null default '',
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.event_type_role_instructions (
  id                    uuid primary key default uuid_generate_v4(),
  event_type_id         uuid not null references public.event_types(id) on delete cascade,
  committee_role_id     uuid not null references public.committee_roles(id) on delete cascade,
  instructions_markdown text not null default '',
  unique (event_type_id, committee_role_id)
);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger set_society_info_updated_at
  before update on public.society_info
  for each row execute procedure public.set_updated_at();

create trigger set_processes_updated_at
  before update on public.processes
  for each row execute procedure public.set_updated_at();

create trigger set_event_types_updated_at
  before update on public.event_types
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles                     enable row level security;
alter table public.society_info                 enable row level security;
alter table public.committee_roles              enable row level security;
alter table public.members                      enable row level security;
alter table public.processes                    enable row level security;
alter table public.process_role_assignments     enable row level security;
alter table public.event_types                  enable row level security;
alter table public.event_type_role_instructions enable row level security;

-- ============================================================
-- RLS POLICIES — all authenticated users can read/write
-- ============================================================

-- PROFILES
create policy "Authenticated users can read profiles"
  on public.profiles for select
  using (auth.uid() is not null);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = user_id);

-- SOCIETY INFO
create policy "Authenticated users can read society_info"
  on public.society_info for select
  using (auth.uid() is not null);

create policy "Authenticated users can update society_info"
  on public.society_info for update
  using (auth.uid() is not null);

-- COMMITTEE ROLES
create policy "Authenticated read committee_roles"
  on public.committee_roles for select using (auth.uid() is not null);
create policy "Authenticated insert committee_roles"
  on public.committee_roles for insert with check (auth.uid() is not null);
create policy "Authenticated update committee_roles"
  on public.committee_roles for update using (auth.uid() is not null);
create policy "Authenticated delete committee_roles"
  on public.committee_roles for delete using (auth.uid() is not null);

-- MEMBERS
create policy "Authenticated read members"
  on public.members for select using (auth.uid() is not null);
create policy "Authenticated insert members"
  on public.members for insert with check (auth.uid() is not null);
create policy "Authenticated update members"
  on public.members for update using (auth.uid() is not null);
create policy "Authenticated delete members"
  on public.members for delete using (auth.uid() is not null);

-- PROCESSES
create policy "Authenticated read processes"
  on public.processes for select using (auth.uid() is not null);
create policy "Authenticated insert processes"
  on public.processes for insert with check (auth.uid() is not null);
create policy "Authenticated update processes"
  on public.processes for update using (auth.uid() is not null);
create policy "Authenticated delete processes"
  on public.processes for delete using (auth.uid() is not null);

-- PROCESS ROLE ASSIGNMENTS
create policy "Authenticated read process_role_assignments"
  on public.process_role_assignments for select using (auth.uid() is not null);
create policy "Authenticated insert process_role_assignments"
  on public.process_role_assignments for insert with check (auth.uid() is not null);
create policy "Authenticated delete process_role_assignments"
  on public.process_role_assignments for delete using (auth.uid() is not null);

-- EVENT TYPES
create policy "Authenticated read event_types"
  on public.event_types for select using (auth.uid() is not null);
create policy "Authenticated insert event_types"
  on public.event_types for insert with check (auth.uid() is not null);
create policy "Authenticated update event_types"
  on public.event_types for update using (auth.uid() is not null);
create policy "Authenticated delete event_types"
  on public.event_types for delete using (auth.uid() is not null);

-- EVENT TYPE ROLE INSTRUCTIONS
create policy "Authenticated read event_type_role_instructions"
  on public.event_type_role_instructions for select using (auth.uid() is not null);
create policy "Authenticated insert event_type_role_instructions"
  on public.event_type_role_instructions for insert with check (auth.uid() is not null);
create policy "Authenticated update event_type_role_instructions"
  on public.event_type_role_instructions for update using (auth.uid() is not null);
create policy "Authenticated delete event_type_role_instructions"
  on public.event_type_role_instructions for delete using (auth.uid() is not null);
