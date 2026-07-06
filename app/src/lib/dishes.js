import { supabase } from '../supabaseClient';

// Translates between the database's column names (prep_mins, dish_ingredients
// rows with name/qty/unit) and the shape the prototype's UI code expects
// (prepMins, ingredients: [{n, q, u}]) — this keeps the page components
// reading almost identically to the original prototype.
function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    course: row.course,
    station: row.station,
    allergens: row.allergens || [],
    cost: Number(row.cost),
    prepMins: row.prep_mins,
    season: row.season,
    components: row.components || [],
    ingredients: (row.dish_ingredients || []).map((i) => ({ n: i.name, q: Number(i.qty), u: i.unit })),
  };
}

export async function fetchDishes() {
  const { data, error } = await supabase
    .from('dishes')
    .select('*, dish_ingredients(name, qty, unit)')
    .order('name');
  if (error) throw error;
  return data.map(fromRow);
}

// Saves a parsed/edited recipe (the shape used by the review queue) as a
// real dish: one row in dishes, plus one row per ingredient.
export async function createDish(parsed) {
  const { data: dish, error } = await supabase
    .from('dishes')
    .insert({
      name: parsed.name,
      course: parsed.course,
      station: parsed.station,
      allergens: parsed.allergens || [],
      cost: parseFloat(parsed.cost) || 0,
      prep_mins: parseInt(parsed.prepMins) || 0,
      season: parsed.season || 'Year-round',
      components: parsed.components && parsed.components.length ? parsed.components : [parsed.name],
    })
    .select()
    .single();
  if (error) throw error;

  if (parsed.ingredients && parsed.ingredients.length) {
    const { error: ingError } = await supabase.from('dish_ingredients').insert(
      parsed.ingredients.map((ing) => ({ dish_id: dish.id, name: ing.n, qty: ing.q, unit: ing.u }))
    );
    if (ingError) throw ingError;
  }

  return fromRow({ ...dish, dish_ingredients: (parsed.ingredients || []).map((i) => ({ name: i.n, qty: i.q, unit: i.u })) });
}
