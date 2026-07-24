-- FlowChef database schema
--
-- How to use this file: open your Supabase project, go to the SQL Editor,
-- paste this whole file in, and click "Run". It is safe to run once on a
-- brand new project. See SETUP.md in the repo root for the full walkthrough.
--
-- The tables below map directly onto the sections of the app:
--   profiles                 -> every person who can log in (managers + team members)
--   dishes / dish_ingredients -> the recipe library
--   events / event_dishes     -> one-off events (weddings, private dinners, etc.)
--   menus / menu_sections / menu_section_dishes -> reusable, named menus
--   contracts / contract_cycle_days -> ongoing sites fed off a rotating menu cycle
--   shifts                   -> the weekly rota
--   holidays                 -> time-off requests

-- ============================================================
-- 1. PROFILES
-- One row per person who can log in. This table extends Supabase's
-- built-in auth.users table with the extra info FlowChef needs:
-- their name, whether they're a manager or team member, and their
-- kitchen skills/station.
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'team_member' check (role in ('manager', 'team_member')),
  station text not null default '',
  skills text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Whenever someone new signs up in Supabase Auth, automatically give them
-- a profiles row so the app has somewhere to store their name/role.
-- New accounts default to "team_member" — promote someone to manager by
-- editing their row in Table Editor (Supabase dashboard) and changing
-- role to 'manager'.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper used by the access rules below: "is the current logged-in user a
-- manager?" It's marked "security definer" so it can check the profiles
-- table without getting tangled up in the profiles table's own access
-- rules (otherwise checking a rule would trigger the same rule again).
create function public.is_manager()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'manager'
  );
$$;

-- ============================================================
-- 2. RECIPE LIBRARY
-- ============================================================
create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  course text not null check (course in ('Starter', 'Main', 'Dessert')),
  station text not null default '',
  allergens text[] not null default '{}',
  cost numeric(10,2) not null default 0,
  prep_mins integer not null default 0,
  season text not null default 'Year-round',
  components text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- A dish's ingredient list. Kept as its own table (rather than a column of
-- text) because ingredient quantities need to be scaled by cover count and
-- totalled up across dishes for the station views and supplier orders.
create table public.dish_ingredients (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.dishes(id) on delete cascade,
  name text not null,
  qty numeric(10,3) not null default 0,
  unit text not null default 'pc'
);

-- ============================================================
-- 3. MENUS, CONTRACTS & EVENTS
-- ============================================================

-- A named, reusable menu — build it once, use it whenever (an everyday
-- kitchen menu), or as the building block for a contract's rotation
-- below. menu_type is a soft hint for the UI (a "set" menu expects one
-- dish per section; "a_la_carte" allows several) — nothing in the
-- database enforces it.
create table public.menus (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  menu_type text not null default 'set' check (menu_type in ('set', 'a_la_carte')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Ordered, freely-named sections within a menu (e.g. "Starter", "Sides",
-- "Sandwiches") — however many a menu actually needs.
create table public.menu_sections (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.menus(id) on delete cascade,
  name text not null,
  position integer not null default 0
);

-- The dish(es) within a section — one for a set menu, several for
-- à la carte.
create table public.menu_section_dishes (
  section_id uuid not null references public.menu_sections(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  position integer not null default 0,
  primary key (section_id, dish_id)
);

-- An ongoing client/site relationship (a canteen, a corporate contract,
-- a care home), fed off a rotating menu cycle (e.g. a 4-week rotation).
-- Its rotation lives directly on this row — one active rotation per
-- contract at a time, not a history of past ones — to keep this simple
-- to reason about. FlowChef shows it on the calendar automatically
-- using these defaults; it does NOT create real event rows every day by
-- itself. If you need to change something for one specific date (more
-- covers, a swapped dessert), the app creates a normal event row linked
-- back to this contract via source_contract_id (see below), which
-- overrides the default for that date only.
create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  default_covers integer not null default 0,
  notes text not null default '',
  cycle_length_days integer not null default 7,
  -- Always a Monday by default, so that for the common 7-day-cycle
  -- case, day_index below lines up directly with the day of the week
  -- (0=Mon ... 6=Sun) without needing any date arithmetic to reason
  -- about. Longer cycles (e.g. 28 days for a 4-week rotation) still
  -- count from this same date.
  cycle_start_date date not null default '2024-01-01',
  created_at timestamptz not null default now()
);

-- Which menu plays on which day-position of a contract's rotation.
-- "What's site X serving today" = work out today's day_index from
-- cycle_start_date and cycle_length_days, look it up here.
create table public.contract_cycle_days (
  contract_id uuid not null references public.contracts(id) on delete cascade,
  day_index integer not null,
  menu_id uuid not null references public.menus(id) on delete cascade,
  primary key (contract_id, day_index)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date not null,
  time text not null default '',
  covers integer not null default 0,
  dietary text[] not null default '{}',
  unmatched text[] not null default '{}', -- menu lines from an import that didn't match a known dish
  -- set only when this event is a one-date override of a contract's
  -- rotation; null for an ordinary one-off event
  source_contract_id uuid references public.contracts(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.event_dishes (
  event_id uuid not null references public.events(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  primary key (event_id, dish_id)
);

-- ============================================================
-- 4. ROTA: SHIFTS & HOLIDAYS
-- ============================================================

-- A row here means "this person is working this day, these hours".
-- No row for a given person+date means they're off that day.
create table public.shifts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  unique (profile_id, date)
);

-- A time-off request. Team members create their own (status starts as
-- 'pending'); a manager approves or declines it. An approved holiday that
-- overlaps a work assignment shows up as a conflict, the same way a
-- missing/mismatched shift does today.
create table public.holidays (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  note text not null default '',
  decided_by uuid references public.profiles(id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

-- ============================================================
-- 5. ACCESS RULES (Row Level Security)
-- These are enforced by the database itself, not just hidden in the UI —
-- a team member's login literally cannot fetch another team member's
-- shifts or holidays, even if the app had a bug.
-- ============================================================

alter table public.profiles enable row level security;
alter table public.dishes enable row level security;
alter table public.dish_ingredients enable row level security;
alter table public.events enable row level security;
alter table public.event_dishes enable row level security;
alter table public.menus enable row level security;
alter table public.menu_sections enable row level security;
alter table public.menu_section_dishes enable row level security;
alter table public.contracts enable row level security;
alter table public.contract_cycle_days enable row level security;
alter table public.shifts enable row level security;
alter table public.holidays enable row level security;

-- Profiles: any logged-in user can read the whole team roster (same
-- read-for-everyone pattern as dishes/events below). This isn't just
-- convenience — the brigade plan is computed independently on whatever
-- device is looking at it (see brigadePlan.js), by matching every
-- event's required stations against every staff member's skills. A
-- team member's "My week" has to see the exact same input list of staff
-- the manager's screen does, or it would compute a different, wrong
-- answer for who's assigned what. Only managers can create/edit/delete
-- profiles (new logins are handled by the trigger above).
create policy "profiles_select" on public.profiles
  for select using (auth.uid() is not null);
create policy "profiles_write" on public.profiles
  for all using (public.is_manager()) with check (public.is_manager());

-- Shared reference data: any logged-in user can read it, only managers
-- can change it.
create policy "dishes_select" on public.dishes for select using (auth.uid() is not null);
create policy "dishes_write" on public.dishes for all using (public.is_manager()) with check (public.is_manager());

create policy "dish_ingredients_select" on public.dish_ingredients for select using (auth.uid() is not null);
create policy "dish_ingredients_write" on public.dish_ingredients for all using (public.is_manager()) with check (public.is_manager());

create policy "events_select" on public.events for select using (auth.uid() is not null);
create policy "events_write" on public.events for all using (public.is_manager()) with check (public.is_manager());

create policy "event_dishes_select" on public.event_dishes for select using (auth.uid() is not null);
create policy "event_dishes_write" on public.event_dishes for all using (public.is_manager()) with check (public.is_manager());

create policy "menus_select" on public.menus for select using (auth.uid() is not null);
create policy "menus_write" on public.menus for all using (public.is_manager()) with check (public.is_manager());

create policy "menu_sections_select" on public.menu_sections for select using (auth.uid() is not null);
create policy "menu_sections_write" on public.menu_sections for all using (public.is_manager()) with check (public.is_manager());

create policy "menu_section_dishes_select" on public.menu_section_dishes for select using (auth.uid() is not null);
create policy "menu_section_dishes_write" on public.menu_section_dishes for all using (public.is_manager()) with check (public.is_manager());

create policy "contracts_select" on public.contracts for select using (auth.uid() is not null);
create policy "contracts_write" on public.contracts for all using (public.is_manager()) with check (public.is_manager());

create policy "contract_cycle_days_select" on public.contract_cycle_days for select using (auth.uid() is not null);
create policy "contract_cycle_days_write" on public.contract_cycle_days for all using (public.is_manager()) with check (public.is_manager());

-- Shifts: managers see/edit everyone's; a team member can only ever see
-- their own. Only managers build the rota.
create policy "shifts_select" on public.shifts
  for select using (public.is_manager() or profile_id = auth.uid());
create policy "shifts_write" on public.shifts
  for all using (public.is_manager()) with check (public.is_manager());

-- Holidays: managers see/decide everyone's. A team member can see their
-- own, create their own request, and edit/withdraw it while it's still
-- pending (once approved or declined, only a manager can change it).
create policy "holidays_select" on public.holidays
  for select using (public.is_manager() or profile_id = auth.uid());
create policy "holidays_insert" on public.holidays
  for insert with check (public.is_manager() or profile_id = auth.uid());
create policy "holidays_update" on public.holidays
  for update using (public.is_manager() or (profile_id = auth.uid() and status = 'pending'));
create policy "holidays_delete" on public.holidays
  for delete using (public.is_manager() or (profile_id = auth.uid() and status = 'pending'));
