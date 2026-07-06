import { supabase } from '../supabaseClient';

function fromRow(row) {
  return {
    id: row.id,
    profileId: row.profile_id,
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    note: row.note,
  };
}

export async function fetchHolidays() {
  const { data, error } = await supabase.from('holidays').select('*').order('start_date');
  if (error) throw error;
  return data.map(fromRow);
}

// status: 'pending' when a team member requests their own time off,
// 'approved' when a manager logs one directly on someone's behalf —
// see supabase/schema.sql's holidays_insert policy for why both are
// allowed.
export async function createHoliday({ profileId, startDate, endDate, note, status }) {
  const { data, error } = await supabase
    .from('holidays')
    .insert({ profile_id: profileId, start_date: startDate, end_date: endDate, note: note || '', status })
    .select()
    .single();
  if (error) throw error;
  return fromRow(data);
}

export async function decideHoliday(id, status, decidedBy) {
  const { error } = await supabase
    .from('holidays')
    .update({ status, decided_by: decidedBy, decided_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteHoliday(id) {
  const { error } = await supabase.from('holidays').delete().eq('id', id);
  if (error) throw error;
}

export function isOnApprovedHoliday(holidays, profileId, date) {
  return holidays.some((h) => h.profileId === profileId && h.status === 'approved' && date >= h.startDate && date <= h.endDate);
}
