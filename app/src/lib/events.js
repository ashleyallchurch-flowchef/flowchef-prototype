import { supabase } from '../supabaseClient';

function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    date: row.date,
    time: row.time,
    covers: row.covers,
    dietary: row.dietary || [],
    unmatched: row.unmatched || [],
    sourcePatternId: row.source_pattern_id,
    sourceContractId: row.source_contract_id,
    dishIds: (row.event_dishes || []).map((ed) => ed.dish_id),
  };
}

export async function fetchEvents() {
  const { data, error } = await supabase.from('events').select('*, event_dishes(dish_id)').order('date');
  if (error) throw error;
  return data.map(fromRow);
}

// Saves a parsed/edited event sheet (the review-queue shape) as a real
// event row, plus one event_dishes row per matched dish.
export async function createEvent(parsed) {
  const { data: ev, error } = await supabase
    .from('events')
    .insert({
      name: parsed.name,
      date: parsed.date,
      time: parsed.time,
      covers: parseInt(parsed.covers) || 0,
      dietary: parsed.dietary || [],
      unmatched: parsed.unmatched || [],
    })
    .select()
    .single();
  if (error) throw error;

  if (parsed.dishIds && parsed.dishIds.length) {
    const { error: joinError } = await supabase
      .from('event_dishes')
      .insert(parsed.dishIds.map((dish_id) => ({ event_id: ev.id, dish_id })));
    if (joinError) throw joinError;
  }

  return fromRow({ ...ev, event_dishes: (parsed.dishIds || []).map((dish_id) => ({ dish_id })) });
}

export async function deleteEvent(id) {
  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) throw error;
}
