// Ported from the prototype's event-sheet parser. Same heuristic
// approach as recipeParser.js: keyword/regex guesses for a person to
// check and correct in the review screen, not a perfect parser.

export function guessField(lines, regex) {
  const l = lines.find((x) => regex.test(x));
  if (!l) return '';
  const after = l.split(/[:\-–]/).slice(1).join(':').trim();
  return after || l;
}

// `dishes` is the current recipe library (array of {id, name}) — menu
// lines in the event sheet are matched against dish names the same way
// the prototype matched against its in-memory dishes array.
export function parseEventSheet(raw, sourceName, dishes) {
  const lines = raw.split('\n').map((l) => l.trim()).filter((l) => l.length);
  if (!lines.length) return null;
  const name = lines[0].replace(/^#+\s*/, '');

  // Extracted separately from guessField below: a generic "split on
  // colons and hyphens" approach mangles a hyphenated date like
  // "2026-07-04" into "2026:07:04". That was harmless in the original
  // prototype (dates were just displayed as free text), but a real
  // database date column needs the actual YYYY-MM-DD value.
  const dateLine = lines.find((l) => /date\s*[:\-]/i.test(l));
  const dateMatch = (dateLine || lines.join(' ')).match(/\d{4}-\d{2}-\d{2}/);
  const dateRaw = dateMatch ? dateMatch[0] : '';
  const timeRaw = guessField(lines, /time\s*[:\-]/i) || (lines.join(' ').match(/\b\d{1,2}[:.]\d{2}\s?(am|pm)?\b/i) || [''])[0];
  const coversRaw = guessField(lines, /covers|guests|pax\s*[:\-]/i) || (lines.join(' ').match(/\b\d{1,3}\s?(covers|guests|pax)\b/i) || [''])[0];
  const covers = parseInt((coversRaw.match(/\d+/) || ['0'])[0]) || 0;

  const dietary = [];
  lines.forEach((l) => {
    if (/dietary|allergen|vegan|vegetarian|gluten\s?free|nut\s?free|dairy\s?free/i.test(l)) dietary.push(l.replace(/^[-*•]\s*/, ''));
  });

  let menuStart = lines.findIndex((l) => /^menu/i.test(l));
  let menuLines = [];
  if (menuStart !== -1) {
    for (let i = menuStart + 1; i < lines.length; i++) {
      const l = lines[i];
      if (/^(dietary|timings|timing|date|time|covers|notes)/i.test(l)) break;
      menuLines.push(l.replace(/^[-*•]\s*/, ''));
    }
  }

  const dishIds = [];
  const unmatched = [];
  menuLines.forEach((ml) => {
    const cleaned = ml.toLowerCase();
    const match = dishes.find((d) => cleaned.includes(d.name.toLowerCase()) || d.name.toLowerCase().includes(cleaned));
    if (match) dishIds.push(match.id);
    else if (cleaned.length) unmatched.push(ml);
  });

  // Unlike the prototype (which could store "Date not found" as a plain
  // string), the database needs a real date to save an event — so a
  // missing/unrecognised date is left blank here, and the review screen
  // requires it to be fixed before the event can be added.
  return {
    name,
    date: /^\d{4}-\d{2}-\d{2}$/.test(dateRaw) ? dateRaw : '',
    time: timeRaw || 'Time not found',
    covers,
    dietary,
    dishIds,
    unmatched,
    source: sourceName,
  };
}
