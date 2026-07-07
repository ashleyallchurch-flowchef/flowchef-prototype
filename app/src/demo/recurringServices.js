// Demo stand-in for lib/recurringServices.js.
export const SERVICES = [
  { id: 'svc-1', name: 'Sunday lunch service', daysOfWeek: ['Sun'], time: '13:00', defaultCovers: 60, dishIds: [2, 6] },
];
let nextId = 2;

export async function fetchRecurringServices() {
  return SERVICES;
}
export async function createRecurringService(form) {
  const svc = {
    id: 'svc-' + nextId++,
    name: form.name,
    daysOfWeek: form.daysOfWeek,
    time: form.time,
    defaultCovers: parseInt(form.defaultCovers) || 0,
    dishIds: form.dishIds,
  };
  SERVICES.push(svc);
  return svc;
}
export async function deleteRecurringService(id) {
  const i = SERVICES.findIndex((s) => s.id === id);
  if (i !== -1) SERVICES.splice(i, 1);
}
