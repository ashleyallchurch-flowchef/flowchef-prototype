-- Optional. Loads the same 7 example dishes the original prototype
-- started with, so you have something to look at while testing rather
-- than an empty library. Safe to skip entirely — the app works fine
-- starting from zero. Run this the same way as schema.sql (SQL Editor,
-- paste, Run) any time after schema.sql. Delete these rows later via
-- Table Editor if you don't want them in your real library.

with d as (
  insert into public.dishes (name, course, station, allergens, cost, prep_mins, season, components)
  values ('Slow-roast lamb shoulder','Main','Hot pass','{Gluten}',6.40,35,'Autumn',
    '{"Slow-roast lamb shoulder","Red wine jus","Garlic confit","Rosemary oil","Charred hispi cabbage"}')
  returning id
)
insert into public.dish_ingredients (dish_id, name, qty, unit)
select id, x.name, x.qty, x.unit from d, (values
  ('Lamb shoulder',1.2,'kg'), ('Rosemary',10,'g'), ('Garlic',4,'cloves'), ('Red wine jus',120,'ml')
) as x(name, qty, unit);

with d as (
  insert into public.dishes (name, course, station, allergens, cost, prep_mins, season, components)
  values ('Heritage tomato salad','Starter','Cold larder','{}',2.10,12,'Summer',
    '{"Heritage tomatoes","Burrata","Basil oil","Aged balsamic","Sourdough crumb"}')
  returning id
)
insert into public.dish_ingredients (dish_id, name, qty, unit)
select id, x.name, x.qty, x.unit from d, (values
  ('Heritage tomatoes',300,'g'), ('Burrata',125,'g'), ('Basil oil',20,'ml')
) as x(name, qty, unit);

with d as (
  insert into public.dishes (name, course, station, allergens, cost, prep_mins, season, components)
  values ('Wild mushroom risotto','Main','Hot pass','{Dairy}',3.80,28,'Winter',
    '{"Arborio rice base","Wild mushroom ragu","Parmesan tuile","Truffle oil","Crispy shallots"}')
  returning id
)
insert into public.dish_ingredients (dish_id, name, qty, unit)
select id, x.name, x.qty, x.unit from d, (values
  ('Arborio rice',90,'g'), ('Wild mushrooms',80,'g'), ('Parmesan',30,'g'), ('Veg stock',400,'ml')
) as x(name, qty, unit);

with d as (
  insert into public.dishes (name, course, station, allergens, cost, prep_mins, season, components)
  values ('Dark chocolate delice','Dessert','Pastry','{Dairy,Egg,Gluten}',2.90,18,'Year-round',
    '{"Chocolate delice","Salted caramel","Honeycomb","Chocolate soil","Raspberry gel"}')
  returning id
)
insert into public.dish_ingredients (dish_id, name, qty, unit)
select id, x.name, x.qty, x.unit from d, (values
  ('Dark chocolate',120,'g'), ('Cream',150,'ml'), ('Eggs',2,'pc')
) as x(name, qty, unit);

with d as (
  insert into public.dishes (name, course, station, allergens, cost, prep_mins, season, components)
  values ('Pan-seared sea bream','Main','Hot pass','{Fish}',5.60,22,'Spring',
    '{"Pan-seared sea bream","Fennel purée","Beurre blanc","Pickled fennel","Sea herbs"}')
  returning id
)
insert into public.dish_ingredients (dish_id, name, qty, unit)
select id, x.name, x.qty, x.unit from d, (values
  ('Sea bream fillet',180,'g'), ('Fennel',60,'g'), ('Beurre blanc',50,'ml')
) as x(name, qty, unit);

with d as (
  insert into public.dishes (name, course, station, allergens, cost, prep_mins, season, components)
  values ('Burnt Basque cheesecake','Dessert','Pastry','{Dairy,Egg}',2.40,15,'Year-round',
    '{"Burnt Basque cheesecake","Berry compote","Shortbread crumb","Crème fraîche","Mint"}')
  returning id
)
insert into public.dish_ingredients (dish_id, name, qty, unit)
select id, x.name, x.qty, x.unit from d, (values
  ('Cream cheese',200,'g'), ('Eggs',2,'pc'), ('Double cream',100,'ml')
) as x(name, qty, unit);

with d as (
  insert into public.dishes (name, course, station, allergens, cost, prep_mins, season, components)
  values ('Rhubarb & tonka bean panna cotta','Dessert','Pastry','{Dairy}',3.20,25,'Spring',
    '{"Tonka bean panna cotta","Poached rhubarb","Rhubarb compote","Ginger wine jelly","Honeycomb","Lemon balm"}')
  returning id
)
insert into public.dish_ingredients (dish_id, name, qty, unit)
select id, x.name, x.qty, x.unit from d, (values
  ('Double cream',200,'ml'), ('Tonka bean',1,'pc'), ('Rhubarb',150,'g'),
  ('Caster sugar',60,'g'), ('Gelatine leaf',2,'pc'), ('Ginger wine',40,'ml')
) as x(name, qty, unit);
