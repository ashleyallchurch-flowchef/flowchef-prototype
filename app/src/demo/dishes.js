// Demo stand-in for lib/dishes.js: same function names/shapes, backed by
// an in-memory array instead of Supabase, seeded with the prototype's
// original 7 example dishes.
export const DISHES = [
  { id: 1, name: 'Slow-roast lamb shoulder', course: 'Main', station: 'Hot pass', allergens: ['Gluten'], cost: 6.40, prepMins: 35, season: 'Autumn',
    components: ['Slow-roast lamb shoulder', 'Red wine jus', 'Garlic confit', 'Rosemary oil', 'Charred hispi cabbage'],
    ingredients: [{ n: 'Lamb shoulder', q: 1.2, u: 'kg' }, { n: 'Rosemary', q: 10, u: 'g' }, { n: 'Garlic', q: 4, u: 'cloves' }, { n: 'Red wine jus', q: 120, u: 'ml' }] },
  { id: 2, name: 'Heritage tomato salad', course: 'Starter', station: 'Cold larder', allergens: [], cost: 2.10, prepMins: 12, season: 'Summer',
    components: ['Heritage tomatoes', 'Burrata', 'Basil oil', 'Aged balsamic', 'Sourdough crumb'],
    ingredients: [{ n: 'Heritage tomatoes', q: 300, u: 'g' }, { n: 'Burrata', q: 125, u: 'g' }, { n: 'Basil oil', q: 20, u: 'ml' }] },
  { id: 3, name: 'Wild mushroom risotto', course: 'Main', station: 'Hot pass', allergens: ['Dairy'], cost: 3.80, prepMins: 28, season: 'Winter',
    components: ['Arborio rice base', 'Wild mushroom ragu', 'Parmesan tuile', 'Truffle oil', 'Crispy shallots'],
    ingredients: [{ n: 'Arborio rice', q: 90, u: 'g' }, { n: 'Wild mushrooms', q: 80, u: 'g' }, { n: 'Parmesan', q: 30, u: 'g' }, { n: 'Veg stock', q: 400, u: 'ml' }] },
  { id: 4, name: 'Dark chocolate delice', course: 'Dessert', station: 'Pastry', allergens: ['Dairy', 'Egg', 'Gluten'], cost: 2.90, prepMins: 18, season: 'Year-round',
    components: ['Chocolate delice', 'Salted caramel', 'Honeycomb', 'Chocolate soil', 'Raspberry gel'],
    ingredients: [{ n: 'Dark chocolate', q: 120, u: 'g' }, { n: 'Cream', q: 150, u: 'ml' }, { n: 'Eggs', q: 2, u: 'pc' }] },
  { id: 5, name: 'Pan-seared sea bream', course: 'Main', station: 'Hot pass', allergens: ['Fish'], cost: 5.60, prepMins: 22, season: 'Spring',
    components: ['Pan-seared sea bream', 'Fennel purée', 'Beurre blanc', 'Pickled fennel', 'Sea herbs'],
    ingredients: [{ n: 'Sea bream fillet', q: 180, u: 'g' }, { n: 'Fennel', q: 60, u: 'g' }, { n: 'Beurre blanc', q: 50, u: 'ml' }] },
  { id: 6, name: 'Burnt Basque cheesecake', course: 'Dessert', station: 'Pastry', allergens: ['Dairy', 'Egg'], cost: 2.40, prepMins: 15, season: 'Year-round',
    components: ['Burnt Basque cheesecake', 'Berry compote', 'Shortbread crumb', 'Crème fraîche', 'Mint'],
    ingredients: [{ n: 'Cream cheese', q: 200, u: 'g' }, { n: 'Eggs', q: 2, u: 'pc' }, { n: 'Double cream', q: 100, u: 'ml' }] },
  { id: 7, name: 'Rhubarb & tonka bean panna cotta', course: 'Dessert', station: 'Pastry', allergens: ['Dairy'], cost: 3.20, prepMins: 25, season: 'Spring',
    components: ['Tonka bean panna cotta', 'Poached rhubarb', 'Rhubarb compote', 'Ginger wine jelly', 'Honeycomb', 'Lemon balm'],
    ingredients: [{ n: 'Double cream', q: 200, u: 'ml' }, { n: 'Tonka bean', q: 1, u: 'pc' }, { n: 'Rhubarb', q: 150, u: 'g' }, { n: 'Caster sugar', q: 60, u: 'g' }, { n: 'Gelatine leaf', q: 2, u: 'pc' }, { n: 'Ginger wine', q: 40, u: 'ml' }] },
];
let nextId = 100;

export async function fetchDishes() {
  return DISHES;
}
export async function createDish(parsed) {
  const dish = {
    id: nextId++,
    name: parsed.name,
    course: parsed.course,
    station: parsed.station,
    allergens: parsed.allergens || [],
    cost: parseFloat(parsed.cost) || 0,
    prepMins: parseInt(parsed.prepMins) || 0,
    season: parsed.season || 'Year-round',
    components: parsed.components && parsed.components.length ? parsed.components : [parsed.name],
    ingredients: parsed.ingredients || [],
  };
  DISHES.push(dish);
  return dish;
}
