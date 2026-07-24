// Demo stand-in for lib/menus.js, seeded with two example menus so Menu
// builder looks good immediately. Replaces demo/menuDraft.js, which stood
// in for the old single-draft builder that this feature superseded.
import { DISHES } from './dishes';

function mapDish(d) {
  return { id: d.id, name: d.name, cost: d.cost, components: d.components, course: d.course, station: d.station };
}

let nextId = 100;
let MENUS = [
  {
    id: 'menu-1',
    name: 'Sunday lunch',
    menuType: 'set',
    sections: [
      { id: 'sec-1', name: 'Starter', position: 0, dishes: [mapDish(DISHES.find((d) => d.id === 2))] },
      { id: 'sec-2', name: 'Main', position: 1, dishes: [mapDish(DISHES.find((d) => d.id === 1))] },
      { id: 'sec-3', name: 'Dessert', position: 2, dishes: [mapDish(DISHES.find((d) => d.id === 4))] },
    ],
  },
  {
    id: 'menu-2',
    name: 'Bar snacks',
    menuType: 'a_la_carte',
    sections: [
      { id: 'sec-4', name: 'Small plates', position: 0, dishes: [mapDish(DISHES.find((d) => d.id === 5)), mapDish(DISHES.find((d) => d.id === 6))] },
    ],
  },
];

export async function fetchMenus() {
  return JSON.parse(JSON.stringify(MENUS));
}

export async function createMenu({ name, menuType }) {
  const menu = { id: 'menu-' + nextId++, name, menuType: menuType || 'set', sections: [] };
  MENUS.push(menu);
  return menu;
}

export async function updateMenu(id, { name, menuType }) {
  MENUS = MENUS.map((m) => (m.id === id ? { ...m, name, menuType } : m));
}

export async function deleteMenu(id) {
  MENUS = MENUS.filter((m) => m.id !== id);
}

export async function addSection(menuId, name, position) {
  const menu = MENUS.find((m) => m.id === menuId);
  if (menu) menu.sections.push({ id: 'sec-' + nextId++, name, position, dishes: [] });
}

export async function renameSection(sectionId, name) {
  MENUS.forEach((m) => m.sections.forEach((s) => { if (s.id === sectionId) s.name = name; }));
}

export async function deleteSection(sectionId) {
  MENUS.forEach((m) => { m.sections = m.sections.filter((s) => s.id !== sectionId); });
}

export async function addDishToSection(sectionId, dishId) {
  const dish = DISHES.find((d) => d.id === dishId);
  if (!dish) return;
  MENUS.forEach((m) => m.sections.forEach((s) => { if (s.id === sectionId) s.dishes.push(mapDish(dish)); }));
}

export async function removeDishFromSection(sectionId, dishId) {
  MENUS.forEach((m) => m.sections.forEach((s) => { if (s.id === sectionId) s.dishes = s.dishes.filter((d) => d.id !== dishId); }));
}
