import { supabase } from '../supabaseClient';

// There is only ever one menu draft row (id is always 1 — see
// supabase/schema.sql). This mirrors the prototype's single global
// menuSlots object exactly: everyone looking at the app sees the same
// in-progress draft menu.
const COURSE_FIELD = { Starter: 'starter_dish_id', Main: 'main_dish_id', Dessert: 'dessert_dish_id' };

function mapDish(d) {
  if (!d) return null;
  return { id: d.id, name: d.name, course: d.course, cost: Number(d.cost), components: d.components || [] };
}

export async function fetchMenuDraft() {
  const { data, error } = await supabase
    .from('menu_draft')
    .select(
      'cover_count,' +
      'starter:dishes!starter_dish_id(id,name,course,cost,components),' +
      'main:dishes!main_dish_id(id,name,course,cost,components),' +
      'dessert:dishes!dessert_dish_id(id,name,course,cost,components)'
    )
    .eq('id', 1)
    .single();
  if (error) throw error;
  return {
    coverCount: data.cover_count,
    slots: { Starter: mapDish(data.starter), Main: mapDish(data.main), Dessert: mapDish(data.dessert) },
  };
}

export async function setMenuSlot(course, dishId) {
  const { error } = await supabase
    .from('menu_draft')
    .update({ [COURSE_FIELD[course]]: dishId, updated_at: new Date().toISOString() })
    .eq('id', 1);
  if (error) throw error;
}

export async function setCoverCount(count) {
  const { error } = await supabase
    .from('menu_draft')
    .update({ cover_count: count, updated_at: new Date().toISOString() })
    .eq('id', 1);
  if (error) throw error;
}
