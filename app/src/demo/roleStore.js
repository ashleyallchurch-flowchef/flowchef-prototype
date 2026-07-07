// Tiny pub-sub so the fixed demo banner (outside React's normal tree)
// can flip "which person am I looking at this as" without a page
// reload — a reload would work too, but would also wipe every in-memory
// edit made during the demo (new recipes, menu changes, etc.), which
// would make clicking around feel broken.
let role = 'manager';
const listeners = new Set();

export function getDemoRole() {
  return role;
}
export function setDemoRole(next) {
  role = next;
  listeners.forEach((fn) => fn(role));
}
export function subscribeDemoRole(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
