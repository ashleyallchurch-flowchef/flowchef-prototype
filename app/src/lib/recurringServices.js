import { supabase } from '../supabaseClient';

function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    daysOfWeek: row.days_of_week || [],
    time: row.time,
    defaultCovers: row.default_covers,
    dishIds: (row.recurring_service_dishes || []).map((d) => d.dish_id),
  };
}

export async function fetchRecurringServices() {
  const { data, error } = await supabase
    .from('recurring_services')
    .select('*, recurring_service_dishes(dish_id)')
    .order('name');
  if (error) throw error;
  return data.map(fromRow);
}

export async function createRecurringService({ name, daysOfWeek, time, defaultCovers, dishIds }) {
  const { data: svc, error } = await supabase
    .from('recurring_services')
    .insert({ name, days_of_week: daysOfWeek, time, default_covers: parseInt(defaultCovers) || 0 })
    .select()
    .single();
  if (error) throw error;

  if (dishIds && dishIds.length) {
    const { error: joinError } = await supabase
      .from('recurring_service_dishes')
      .insert(dishIds.map((dish_id) => ({ service_id: svc.id, dish_id })));
    if (joinError) throw joinError;
  }

  return fromRow({ ...svc, recurring_service_dishes: (dishIds || []).map((dish_id) => ({ dish_id })) });
}

export async function deleteRecurringService(id) {
  const { error } = await supabase.from('recurring_services').delete().eq('id', id);
  if (error) throw error;
}
