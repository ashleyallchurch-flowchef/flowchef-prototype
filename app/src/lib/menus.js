import { supabase } from '../supabaseClient';

// A menu is now a reusable, named thing (built once, used whenever) —
// see supabase/migration_3_menus_and_contracts.sql. This replaces the
// old single "current draft" (lib/menuDraft.js, now unused): instead
// of one anonymous in-progress menu, there can be as many named menus
// as you like ("Bar snacks", "Sunday lunch", "Acme Corp week 2"), each
// with its own freely-named sections (not locked to Starter/Main/
// Dessert) holding one dish (a set menu) or several (à la carte).

function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    menuType: row.menu_type,
    isActive: row.is_active,
    sections: (row.menu_sections || [])
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((s) => ({
        id: s.id,
        name: s.name,
        position: s.position,
        dishes: (s.menu_section_dishes || [])
          .slice()
          .sort((a, b) => a.position - b.position)
          .map((sd) => ({
            id: sd.dishes.id,
            name: sd.dishes.name,
            cost: Number(sd.dishes.cost),
            components: sd.dishes.components || [],
            course: sd.dishes.course,
            station: sd.dishes.station,
          })),
      })),
  };
}

const SELECT = 'id, name, menu_type, is_active, created_at,' +
  'menu_sections(id, name, position,' +
  'menu_section_dishes(position, dishes(id, name, cost, components, course, station)))';

export async function fetchMenus() {
  const { data, error } = await supabase.from('menus').select(SELECT).order('name');
  if (error) throw error;
  return data.map(fromRow);
}

export async function createMenu({ name, menuType }) {
  const { data, error } = await supabase
    .from('menus')
    .insert({ name, menu_type: menuType || 'set' })
    .select(SELECT)
    .single();
  if (error) throw error;
  return fromRow(data);
}

export async function updateMenu(id, { name, menuType }) {
  const { error } = await supabase.from('menus').update({ name, menu_type: menuType }).eq('id', id);
  if (error) throw error;
}

export async function deleteMenu(id) {
  const { error } = await supabase.from('menus').delete().eq('id', id);
  if (error) throw error;
}

export async function addSection(menuId, name, position) {
  const { error } = await supabase.from('menu_sections').insert({ menu_id: menuId, name, position });
  if (error) throw error;
}

export async function renameSection(sectionId, name) {
  const { error } = await supabase.from('menu_sections').update({ name }).eq('id', sectionId);
  if (error) throw error;
}

export async function deleteSection(sectionId) {
  const { error } = await supabase.from('menu_sections').delete().eq('id', sectionId);
  if (error) throw error;
}

export async function addDishToSection(sectionId, dishId, position) {
  const { error } = await supabase.from('menu_section_dishes').insert({ section_id: sectionId, dish_id: dishId, position });
  if (error) throw error;
}

export async function removeDishFromSection(sectionId, dishId) {
  const { error } = await supabase.from('menu_section_dishes').delete().eq('section_id', sectionId).eq('dish_id', dishId);
  if (error) throw error;
}
