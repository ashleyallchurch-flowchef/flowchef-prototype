import { supabase } from '../supabaseClient';

// Fetches every shift row that falls within the given list of dates
// (usually the current week). Returned as a lookup:
// shifts[profileId][date] = {start, end}, matching the prototype's
// staff[i].shifts[date] shape closely enough that the rota grid code
// reads almost the same.
export async function fetchShifts(dates) {
  const { data, error } = await supabase.from('shifts').select('*').in('date', dates);
  if (error) throw error;
  const byProfile = {};
  data.forEach((row) => {
    (byProfile[row.profile_id] ||= {})[row.date] = { start: row.start_time.slice(0, 5), end: row.end_time.slice(0, 5) };
  });
  return byProfile;
}

// A row here means "working"; removing it means "off". This mirrors the
// prototype's setShiftOff, which set the day to null.
export async function setShiftOff(profileId, date) {
  const { error } = await supabase.from('shifts').delete().eq('profile_id', profileId).eq('date', date);
  if (error) throw error;
}

export async function setShift(profileId, date, start, end) {
  const { error } = await supabase
    .from('shifts')
    .upsert({ profile_id: profileId, date, start_time: start, end_time: end }, { onConflict: 'profile_id,date' });
  if (error) throw error;
}
