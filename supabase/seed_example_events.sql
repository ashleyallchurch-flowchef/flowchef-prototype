-- Optional. Loads the same 2 example events the original prototype
-- started with. Run supabase/seed_example_dishes.sql FIRST — these
-- events reference those dishes by name and will silently match zero
-- dishes if the library is empty. Safe to skip entirely.

with e as (
  insert into public.events (name, date, time, covers, dietary, unmatched)
  values ('Harcourt Wedding', '2026-07-04', '18:30', 90, '{"2x vegan","1x nut allergy"}', '{}')
  returning id
)
insert into public.event_dishes (event_id, dish_id)
select e.id, d.id from e, public.dishes d
where d.name in ('Slow-roast lamb shoulder', 'Wild mushroom risotto', 'Dark chocolate delice');

with e as (
  insert into public.events (name, date, time, covers, dietary, unmatched)
  values ('Lindfield Corporate Dinner', '2026-07-02', '19:00', 45, '{"Gluten free x3"}', '{"Cheese board"}')
  returning id
)
insert into public.event_dishes (event_id, dish_id)
select e.id, d.id from e, public.dishes d
where d.name in ('Heritage tomato salad', 'Pan-seared sea bream', 'Burnt Basque cheesecake');
