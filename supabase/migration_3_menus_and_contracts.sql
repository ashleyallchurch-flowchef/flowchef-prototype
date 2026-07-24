-- Adds reusable, named menus (instead of the single "current draft"),
-- and contracts with rotating menu cycles (for rolling contract
-- catering, e.g. a canteen on a 4-week rotation), generalizing what
-- standing services did (a single weekly slot with one fixed menu).
--
-- Deliberately non-destructive: this ADDS new tables and copies your
-- existing menu draft and standing services into the new shape — it
-- does NOT touch or remove recurring_services, recurring_service_dishes
-- or menu_draft. Those stay exactly as they are, and the app keeps
-- working against them, until the new screens that replace them are
-- built and you've confirmed everything migrated correctly. A later,
-- separate migration will retire them once that's done.
--
-- Run this the same way as the others: Supabase SQL Editor, paste, Run.

-- ============================================================
-- 1. NEW TABLES
-- ============================================================

-- A named, reusable menu — the "normal kitchen menu" case (build it
-- once, use it whenever) and the building block for contract cycles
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

-- Ordered, freely-named sections within a menu — replaces the old
-- fixed Starter/Main/Dessert slots with however many sections a menu
-- actually needs (e.g. "Sandwiches", "Sides", "Mains").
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

-- An ongoing client/site relationship (a canteen, a corporate
-- contract, a care home). Its rotation lives directly on this row —
-- one active rotation per contract at a time, not a history of past
-- ones — to keep this simple to reason about.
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

-- Events can still be a one-date override of what a contract would
-- otherwise serve (more covers on a particular day, a swapped
-- dessert) — same idea the old source_pattern_id gave standing
-- services, now pointing at a contract instead. source_pattern_id
-- itself is untouched for now; a later migration retires it once
-- everything reads from this column instead.
alter table public.events add column source_contract_id uuid references public.contracts(id) on delete set null;

-- ============================================================
-- 2. ACCESS RULES — same read-for-everyone-logged-in,
-- write-for-managers-only pattern as the rest of the schema.
-- ============================================================

alter table public.menus enable row level security;
alter table public.menu_sections enable row level security;
alter table public.menu_section_dishes enable row level security;
alter table public.contracts enable row level security;
alter table public.contract_cycle_days enable row level security;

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

-- ============================================================
-- 3. MIGRATE EXISTING DATA INTO THE NEW SHAPE
-- (the old rows this reads from are left exactly as they are)
-- ============================================================

-- 3a. The current menu draft, if it has anything in it, becomes a
-- named menu called "Draft menu" — so nothing in progress is lost.
do $$
declare
  d record;
  new_menu_id uuid;
  new_section_id uuid;
begin
  select * into d from public.menu_draft where id = 1;
  if d.starter_dish_id is not null or d.main_dish_id is not null or d.dessert_dish_id is not null then
    insert into public.menus (name, menu_type) values ('Draft menu', 'set') returning id into new_menu_id;

    if d.starter_dish_id is not null then
      insert into public.menu_sections (menu_id, name, position) values (new_menu_id, 'Starter', 0) returning id into new_section_id;
      insert into public.menu_section_dishes (section_id, dish_id) values (new_section_id, d.starter_dish_id);
    end if;
    if d.main_dish_id is not null then
      insert into public.menu_sections (menu_id, name, position) values (new_menu_id, 'Main', 1) returning id into new_section_id;
      insert into public.menu_section_dishes (section_id, dish_id) values (new_section_id, d.main_dish_id);
    end if;
    if d.dessert_dish_id is not null then
      insert into public.menu_sections (menu_id, name, position) values (new_menu_id, 'Dessert', 2) returning id into new_section_id;
      insert into public.menu_section_dishes (section_id, dish_id) values (new_section_id, d.dessert_dish_id);
    end if;
  end if;
end $$;

-- 3b. Every standing service becomes a contract with a 7-day cycle:
-- its dishes become a menu (grouped into sections by each dish's
-- course), and its days_of_week become cycle-day assignments pointing
-- at that menu. A temporary table remembers old service -> new
-- contract so step 3c can repoint events correctly; it's dropped
-- automatically at the end of this session.
create temporary table _service_migration_map (
  old_service_id uuid primary key,
  new_contract_id uuid not null
);

do $$
declare
  svc record;
  new_contract_id uuid;
  new_menu_id uuid;
  day_name text;
  v_day_index integer;
  course_name text;
  new_section_id uuid;
  section_position integer;
begin
  for svc in select * from public.recurring_services loop
    insert into public.contracts (name, default_covers, cycle_length_days, cycle_start_date)
    values (svc.name, svc.default_covers, 7, '2024-01-01')
    returning id into new_contract_id;

    insert into _service_migration_map (old_service_id, new_contract_id) values (svc.id, new_contract_id);

    insert into public.menus (name, menu_type) values (svc.name, 'set') returning id into new_menu_id;

    section_position := 0;
    for course_name in
      select distinct d.course
      from public.recurring_service_dishes rsd
      join public.dishes d on d.id = rsd.dish_id
      where rsd.service_id = svc.id
      order by d.course
    loop
      insert into public.menu_sections (menu_id, name, position) values (new_menu_id, course_name, section_position)
      returning id into new_section_id;

      insert into public.menu_section_dishes (section_id, dish_id)
      select new_section_id, rsd.dish_id
      from public.recurring_service_dishes rsd
      join public.dishes d on d.id = rsd.dish_id
      where rsd.service_id = svc.id and d.course = course_name;

      section_position := section_position + 1;
    end loop;

    foreach day_name in array svc.days_of_week loop
      v_day_index := case day_name
        when 'Mon' then 0 when 'Tue' then 1 when 'Wed' then 2 when 'Thu' then 3
        when 'Fri' then 4 when 'Sat' then 5 when 'Sun' then 6
      end;
      if v_day_index is not null then
        insert into public.contract_cycle_days (contract_id, day_index, menu_id)
        values (new_contract_id, v_day_index, new_menu_id)
        on conflict (contract_id, day_index) do nothing;
      end if;
    end loop;
  end loop;
end $$;

-- 3c. Repoint any event that was an override of an old service onto
-- the new contract it became.
update public.events e
set source_contract_id = m.new_contract_id
from _service_migration_map m
where e.source_pattern_id = m.old_service_id;
