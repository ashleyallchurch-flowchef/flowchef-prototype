// Demo stand-in for lib/contracts.js, seeded with one example rotating
// contract so Contracts looks good immediately.
let nextId = 100;
let CONTRACTS = [
  {
    id: 'contract-1',
    name: 'Acme Corp canteen',
    defaultCovers: 120,
    notes: 'Deliveries via loading bay, 7am.',
    cycleLengthDays: 7,
    cycleStartDate: '2024-01-01',
    cycleDays: [
      { dayIndex: 0, menuId: 'menu-1', menuName: 'Sunday lunch' },
      { dayIndex: 3, menuId: 'menu-2', menuName: 'Bar snacks' },
    ],
  },
];

export async function fetchContracts() {
  return JSON.parse(JSON.stringify(CONTRACTS));
}

export async function createContract({ name, defaultCovers, notes, cycleLengthDays, cycleStartDate }) {
  const contract = {
    id: 'contract-' + nextId++,
    name,
    defaultCovers: parseInt(defaultCovers) || 0,
    notes: notes || '',
    cycleLengthDays: parseInt(cycleLengthDays) || 7,
    cycleStartDate: cycleStartDate || '2024-01-01',
    cycleDays: [],
  };
  CONTRACTS.push(contract);
  return contract;
}

export async function updateContract(id, { name, defaultCovers, notes, cycleLengthDays, cycleStartDate }) {
  CONTRACTS = CONTRACTS.map((c) => (c.id === id ? {
    ...c,
    name,
    defaultCovers: parseInt(defaultCovers) || 0,
    notes: notes || '',
    cycleLengthDays: parseInt(cycleLengthDays) || 7,
    cycleStartDate: cycleStartDate || '2024-01-01',
  } : c));
}

export async function deleteContract(id) {
  CONTRACTS = CONTRACTS.filter((c) => c.id !== id);
}

export async function setCycleDay(contractId, dayIndex, menuId) {
  CONTRACTS.forEach((c) => {
    if (c.id !== contractId) return;
    c.cycleDays = c.cycleDays.filter((d) => d.dayIndex !== dayIndex);
    c.cycleDays.push({ dayIndex, menuId, menuName: undefined });
  });
}

export async function clearCycleDay(contractId, dayIndex) {
  CONTRACTS.forEach((c) => {
    if (c.id === contractId) c.cycleDays = c.cycleDays.filter((d) => d.dayIndex !== dayIndex);
  });
}
