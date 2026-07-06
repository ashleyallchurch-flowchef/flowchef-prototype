import { supabase } from '../supabaseClient';

function fromRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    station: row.station,
    skills: row.skills || [],
  };
}

// Every logged-in person is a "staff member" now — the prototype's
// separate staff[] array is just the profiles table.
export async function fetchProfiles() {
  const { data, error } = await supabase.from('profiles').select('*').order('full_name');
  if (error) throw error;
  return data.map(fromRow);
}

// Manager-only (see profiles_write in schema.sql): edits a team member's
// station and skills, which is what the brigade plan matches against
// each event's required stations.
export async function updateProfile(id, { station, skills }) {
  const { error } = await supabase.from('profiles').update({ station, skills }).eq('id', id);
  if (error) throw error;
}
