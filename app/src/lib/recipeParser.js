// Ported line-for-line from the prototype's recipe-import logic. This is
// a deliberately simple heuristic parser (keyword lists + a regex for
// "quantity unit ingredient" lines) — not a real NLP/OCR system. It's
// meant to get a rough first draft that a person then checks and fixes
// in the review screen, not to be perfect.

const DESSERT_WORDS = ['cake', 'tart', 'cheesecake', 'pudding', 'ice cream', 'sorbet', 'chocolate', 'mousse', 'crumble', 'pastry', 'custard', 'brulee', 'delice'];
const STARTER_WORDS = ['salad', 'soup', 'carpaccio', 'bruschetta', 'terrine', 'tartare', 'ceviche', 'amuse'];
const ALLERGEN_WORDS = {
  Gluten: ['flour', 'bread', 'pasta', 'wheat', 'breadcrumb'],
  Dairy: ['cream', 'butter', 'cheese', 'milk', 'parmesan', 'burrata'],
  Egg: ['egg'],
  Fish: ['fish', 'salmon', 'bream', 'cod', 'bass', 'anchov'],
  Shellfish: ['prawn', 'shrimp', 'crab', 'lobster', 'mussel'],
  Nuts: ['almond', 'hazelnut', 'walnut', 'pistachio', 'pecan'],
};

export function guessCourse(name, body) {
  const t = (name + ' ' + body).toLowerCase();
  if (DESSERT_WORDS.some((w) => t.includes(w))) return 'Dessert';
  if (STARTER_WORDS.some((w) => t.includes(w))) return 'Starter';
  return 'Main';
}
export function guessStation(course) {
  if (course === 'Dessert') return 'Pastry';
  if (course === 'Starter') return 'Cold larder';
  return 'Hot pass';
}
export function guessAllergens(body) {
  const t = body.toLowerCase();
  return Object.keys(ALLERGEN_WORDS).filter((a) => ALLERGEN_WORDS[a].some((w) => t.includes(w)));
}

export function parseRecipeText(raw, sourceName) {
  const lines = raw.split('\n').map((l) => l.trim()).filter((l) => l.length);
  if (!lines.length) return null;
  const name = lines[0].replace(/^#+\s*/, '');

  let ingStart = lines.findIndex((l) => /ingredients/i.test(l));
  let ingredients = [];
  if (ingStart !== -1) {
    for (let i = ingStart + 1; i < lines.length; i++) {
      const l = lines[i];
      if (/^(method|steps|directions|instructions)/i.test(l)) break;
      const clean = l.replace(/^[-*•]\s*/, '');
      const m = clean.match(/^([\d.\/]+)\s*(g|kg|ml|l|tsp|tbsp|cup|pc|pcs|cloves|cl)?\s+(.*)$/i);
      if (m) {
        ingredients.push({ n: m[3], q: parseFloat(m[1]) || 1, u: (m[2] || 'pc').toLowerCase() });
      } else if (clean.length) {
        ingredients.push({ n: clean, q: 1, u: 'pc' });
      }
    }
  }
  if (!ingredients.length) {
    ingredients = lines.slice(1, 6).map((l) => ({ n: l.replace(/^[-*•]\s*/, ''), q: 1, u: 'pc' }));
  }

  let compStart = lines.findIndex((l) => /^(elements|components|breakdown)/i.test(l));
  let components = [];
  if (compStart !== -1) {
    for (let i = compStart + 1; i < lines.length; i++) {
      const l = lines[i];
      if (/^(ingredients|method|steps|directions|instructions)/i.test(l)) break;
      const clean = l.replace(/^[-*•]\s*/, '');
      if (clean.length) components.push(clean);
    }
  }
  if (!components.length) components = [name];

  const body = lines.join(' ');
  const course = guessCourse(name, body);
  return {
    name,
    course,
    station: guessStation(course),
    allergens: guessAllergens(body),
    prepMins: 20,
    season: 'Year-round',
    cost: +(1.5 + ingredients.length * 0.6).toFixed(2),
    ingredients,
    components,
    source: sourceName,
  };
}
