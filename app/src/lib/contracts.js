import { supabase } from '../supabaseClient';

// A contract is an ongoing client/site fed off a rotating menu cycle
// (e.g. a canteen on a 4-week rotation) — see
// supabase/migration_3_menus_and_contracts.sql. cycleDays maps a
// day-position in the rotation (0-based, counting from cycle_start_date)
// to one of the reusable menus from lib/menus.js. Standing services
// (lib/recurringServices.js) are this idea's single-week-only
// predecessor and are being retired once this replaces them everywhere.
function fromRow(row) {
  return {
    id: row.id,
    name: row.name,
    defaultCovers: row.default_covers,
    notes: row.notes,
    cycleLengthDays: row.cycle_length_days,
    cycleStartDate: row.cycle_start_date,
    cycleDays: (row.contract_cycle_days || [])
      .slice()
      .sort((a, b) => a.day_index - b.day_index)
      .map((d) => ({ dayIndex: d.day_index, menuId: d.menu_id, menuName: d.menus?.name })),
  };
}

const SELECT = 'id, name, default_covers, notes, cycle_length_days, cycle_start_date, created_at,' +
  'contract_cycle_days(day_index, menu_id, menus(name))';

export async function fetchContracts() {
  const { data, error } = await supabase.from('contracts').select(SELECT).order('name');
  if (error) throw error;
  return data.map(fromRow);
}

export async function createContract({ name, defaultCovers, notes, cycleLengthDays, cycleStartDate }) {
  const { data, error } = await supabase
    .from('contracts')
    .insert({
      name,
      default_covers: parseInt(defaultCovers) || 0,
      notes: notes || '',
      cycle_length_days: parseInt(cycleLengthDays) || 7,
      cycle_start_date: cycleStartDate || '2024-01-01',
    })
    .select(SELECT)
    .single();
  if (error) throw error;
  return fromRow(data);
}

export async function updateContract(id, { name, defaultCovers, notes, cycleLengthDays, cycleStartDate }) {
  const { error } = await supabase
    .from('contracts')
    .update({
      name,
      default_covers: parseInt(defaultCovers) || 0,
      notes: notes || '',
      cycle_length_days: parseInt(cycleLengthDays) || 7,
      cycle_start_date: cycleStartDate || '2024-01-01',
    })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteContract(id) {
  const { error } = await supabase.from('contracts').delete().eq('id', id);
  if (error) throw error;
}

export async function setCycleDay(contractId, dayIndex, menuId) {
  const { error } = await supabase
    .from('contract_cycle_days')
    .upsert({ contract_id: contractId, day_index: dayIndex, menu_id: menuId });
  if (error) throw error;
}

export async function clearCycleDay(contractId, dayIndex) {
  const { error } = await supabase
    .from('contract_cycle_days')
    .delete()
    .eq('contract_id', contractId)
    .eq('day_index', dayIndex);
  if (error) throw error;
}
