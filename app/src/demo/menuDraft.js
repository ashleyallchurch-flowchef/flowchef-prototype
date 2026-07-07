// Demo stand-in for lib/menuDraft.js, seeded with all 3 courses already
// filled so Menu builder looks good immediately.
import { DISHES } from './dishes';

function mapDish(d) {
  if (!d) return null;
  return { id: d.id, name: d.name, course: d.course, cost: d.cost, components: d.components };
}

const state = {
  coverCount: 80,
  slotIds: { Starter: 2, Main: 1, Dessert: 4 },
};

export async function fetchMenuDraft() {
  return {
    coverCount: state.coverCount,
    slots: {
      Starter: mapDish(DISHES.find((d) => d.id === state.slotIds.Starter)),
      Main: mapDish(DISHES.find((d) => d.id === state.slotIds.Main)),
      Dessert: mapDish(DISHES.find((d) => d.id === state.slotIds.Dessert)),
    },
  };
}
export async function setMenuSlot(course, dishId) {
  state.slotIds[course] = dishId;
}
export async function setCoverCount(count) {
  state.coverCount = count;
}
