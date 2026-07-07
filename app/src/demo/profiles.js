// Demo stand-in for lib/profiles.js. STAFF is the single shared roster —
// demo/AuthContext.jsx reads from this same array so that skill edits
// made mid-demo show up immediately if you switch "viewing as".
export const STAFF = [
  { id: 'staff-1', fullName: 'Joe Whitfield', email: 'joe@example.com', role: 'manager', station: 'Hot pass', skills: ['Hot pass', 'Sauces'] },
  { id: 'staff-2', fullName: 'Amara Solanke', email: 'amara@example.com', role: 'team_member', station: 'Pastry', skills: ['Pastry'] },
  { id: 'staff-3', fullName: 'Tom Riggs', email: 'tom@example.com', role: 'team_member', station: 'Cold larder', skills: ['Cold larder', 'Garnish'] },
  { id: 'staff-4', fullName: 'Priya Anand', email: 'priya@example.com', role: 'team_member', station: 'Hot pass', skills: ['Prep', 'Hot pass'] },
  { id: 'staff-5', fullName: 'Dan Okafor', email: 'dan@example.com', role: 'team_member', station: '', skills: ['Wash-up', 'Prep'] },
];

export async function fetchProfiles() {
  return STAFF.slice().sort((a, b) => a.fullName.localeCompare(b.fullName));
}
export async function updateProfile(id, { station, skills }) {
  const s = STAFF.find((x) => x.id === id);
  if (s) {
    s.station = station;
    s.skills = skills;
  }
}
