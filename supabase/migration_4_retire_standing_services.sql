-- Retires standing services and the old menu draft, now that
-- contracts (migration_3_menus_and_contracts.sql) and the rebuilt Menu
-- builder fully replace what they did. This is the destructive
-- counterpart migration_3 deliberately deferred: it drops
-- recurring_services, recurring_service_dishes, menu_draft, and
-- events.source_pattern_id.
--
-- Run this LAST, only after:
--   1. migration_3_menus_and_contracts.sql has been run (it migrates
--      any existing standing services / menu draft into contracts /
--      menus before this drops the old tables), and
--   2. you've confirmed in the app that your standing services show up
--      correctly as contracts (Calendar, Brigade plan, Station view all
--      read from contracts now, not recurring_services).
--
-- Run this the same way as the others: Supabase SQL Editor, paste, Run.

alter table public.events drop column if exists source_pattern_id;

drop table if exists public.recurring_service_dishes;
drop table if exists public.recurring_services;
drop table if exists public.menu_draft;
