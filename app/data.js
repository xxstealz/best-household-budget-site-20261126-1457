// Home Ledger — sample household data and the pure functions that summarise it.
// All figures are a realistic example household (two earners, one child) for
// November 2026, plus monthly totals for June–October 2026. Nothing here is
// fetched: the site works entirely from its own files.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Maya & Jordan, + one child',
  currency: 'USD',
  month: 'November 2026',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2e6f57', icon: '⌂' },
  { id: 'utilities', label: 'Utilities', color: '#4d7ea8', icon: '◐' },
  { id: 'groceries', label: 'Groceries', color: '#7a9e3f', icon: '❋' },
  { id: 'dining', label: 'Dining out', color: '#c26d3d', icon: '✦' },
  { id: 'transport', label: 'Transport', color: '#8a6fb8', icon: '➤' },
  { id: 'entertainment', label: 'Entertainment', color: '#b8456b', icon: '♪' },
  { id: 'shopping', label: 'Shopping', color: '#3d8a8a', icon: '▣' },
  { id: 'health', label: 'Health', color: '#a85638', icon: '+' },
  { id: 'other', label: 'Other', color: '#8a8a7a', icon: '•' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Budgets are monthly targets the household set at the start of November.
// Housing covers rent + home insurance; transport covers petrol + the car loan.
export const BUDGETS = {
  housing: 1900,
  utilities: 420,
  groceries: 700,
  dining: 200,
  transport: 540,
  entertainment: 120,
  shopping: 150,
  health: 100,
  other: 60,
};

// Every transaction of November 2026. Amounts are positive numbers; `kind`
// says whether money came in or went out. Dates are ISO, all in November.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', name: 'Salary — Maya (design studio)', category: 'other', kind: 'income', amount: 3400, note: 'Monthly pay, 1st' },
  { id: 't02', date: '2026-11-01', name: 'Rent — Maple Court Apt 4B', category: 'housing', kind: 'expense', amount: 1650, note: 'Due on the 1st' },
  { id: 't03', date: '2026-11-02', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 86.4, note: 'Weekly shop' },
  { id: 't04', date: '2026-11-03', name: 'City Power — electricity', category: 'utilities', kind: 'expense', amount: 142, note: 'Oct usage' },
  { id: 't05', date: '2026-11-04', name: 'Taco truck lunch', category: 'dining', kind: 'expense', amount: 42.5, note: 'Maya + Jordan' },
  { id: 't06', date: '2026-11-05', name: 'Shell — petrol', category: 'transport', kind: 'expense', amount: 48, note: 'Full tank' },
  { id: 't07', date: '2026-11-05', name: 'FastNet — internet', category: 'utilities', kind: 'expense', amount: 79, note: 'Monthly' },
  { id: 't08', date: '2026-11-06', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 112.75, note: 'Weekly shop' },
  { id: 't09', date: '2026-11-06', name: 'Corner Pharmacy', category: 'health', kind: 'expense', amount: 28.5, note: 'Vitamins' },
  { id: 't10', date: '2026-11-07', name: 'Mobile — two lines', category: 'utilities', kind: 'expense', amount: 110, note: 'Monthly' },
  { id: 't11', date: '2026-11-08', name: 'StreamFlix subscription', category: 'entertainment', kind: 'expense', amount: 14.99, note: 'Monthly' },
  { id: 't12', date: '2026-11-09', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 74.2, note: 'Weekly shop' },
  { id: 't13', date: '2026-11-10', name: 'Auto loan — Honda Civic', category: 'transport', kind: 'expense', amount: 385, note: 'Monthly' },
  { id: 't14', date: '2026-11-11', name: 'Noodle House dinner', category: 'dining', kind: 'expense', amount: 38.75, note: 'Family dinner' },
  { id: 't15', date: '2026-11-12', name: 'Home insurance', category: 'housing', kind: 'expense', amount: 214, note: 'Monthly premium' },
  { id: 't16', date: '2026-11-13', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 98.5, note: 'Weekly shop' },
  { id: 't17', date: '2026-11-14', name: 'Shell — petrol', category: 'transport', kind: 'expense', amount: 52.5, note: 'Full tank' },
  { id: 't18', date: '2026-11-15', name: 'Salary — Jordan (warehouse)', category: 'other', kind: 'income', amount: 2450, note: 'Monthly pay, 15th' },
  { id: 't19', date: '2026-11-15', name: 'City Water', category: 'utilities', kind: 'expense', amount: 68, note: 'Oct usage' },
  { id: 't20', date: '2026-11-15', name: 'Cinema — family movie', category: 'entertainment', kind: 'expense', amount: 32, note: 'Sunday film' },
  { id: 't21', date: '2026-11-16', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 121.3, note: 'Weekly shop' },
  { id: 't22', date: '2026-11-17', name: 'Kids’ shoes — Shoe Barn', category: 'shopping', kind: 'expense', amount: 64.99, note: 'Winter pair' },
  { id: 't23', date: '2026-11-18', name: 'Bistro dinner', category: 'dining', kind: 'expense', amount: 56.2, note: 'Date night' },
  { id: 't24', date: '2026-11-19', name: 'Dental check-up', category: 'health', kind: 'expense', amount: 45, note: 'Jordan' },
  { id: 't25', date: '2026-11-20', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 88.9, note: 'Weekly shop' },
  { id: 't26', date: '2026-11-21', name: 'Shell — petrol', category: 'transport', kind: 'expense', amount: 45.75, note: 'Full tank' },
  { id: 't27', date: '2026-11-22', name: 'Board game night snacks', category: 'entertainment', kind: 'expense', amount: 18.5, note: 'Friends over' },
  { id: 't28', date: '2026-11-23', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 104.6, note: 'Weekly shop' },
  { id: 't29', date: '2026-11-24', name: 'Pizza night', category: 'dining', kind: 'expense', amount: 47.9, note: 'Takeaway' },
  { id: 't30', date: '2026-11-25', name: 'Winter coat — outlet', category: 'shopping', kind: 'expense', amount: 89, note: 'Black Friday week' },
  { id: 't31', date: '2026-11-26', name: 'Green Mart groceries', category: 'groceries', kind: 'expense', amount: 79.15, note: 'Thanksgiving shop' },
  { id: 't32', date: '2026-11-27', name: 'Hardware store — light bulbs', category: 'other', kind: 'expense', amount: 24.99, note: 'Hallway' },
];

// Monthly income vs spending, June–October 2026 (November is computed live
// from TRANSACTIONS so the chart and the tables can never disagree).
export const PAST_MONTHS = [
  { month: 'Jun 2026', income: 5850, spending: 4920 },
  { month: 'Jul 2026', income: 5850, spending: 5110 },
  { month: 'Aug 2026', income: 5850, spending: 4760 },
  { month: 'Sep 2026', income: 5850, spending: 5240 },
  { month: 'Oct 2026', income: 5850, spending: 4980 },
];

export const money = (n) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money0 = (n) => '$' + Math.round(n).toLocaleString('en-US');

export function sumKind(list, kind) {
  return list.filter((t) => t.kind === kind).reduce((s, t) => s + t.amount, 0);
}

export function spendingByCategory(list) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of list) {
    if (t.kind === 'expense') out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function fixedBills(list) {
  // Bills that repeat every month: rent, utilities, insurance, car loan.
  return list.filter(
    (t) =>
      t.kind === 'expense' &&
      ['housing', 'utilities'].includes(t.category) &&
      /rent|power|internet|mobile|water|insurance/i.test(t.name),
  );
}

export function monthlySeries(list) {
  const nov = {
    month: 'Nov 2026',
    income: sumKind(list, 'income'),
    spending: sumKind(list, 'expense'),
  };
  return [...PAST_MONTHS, nov];
}

export function savingsTips(list, budgets) {
  const spent = spendingByCategory(list);
  const income = sumKind(list, 'income');
  const total = sumKind(list, 'expense');
  const tips = [];
  const rate = income > 0 ? ((income - total) / income) * 100 : 0;
  if (rate >= 20) {
    tips.push({
      title: `You saved ${rate.toFixed(0)}% of income`,
      body: `That is above the 20% rule of thumb. November's surplus is ${money(
        income - total,
      )} — consider moving it to the emergency fund before December spending starts.`,
    });
  } else if (rate >= 0) {
    tips.push({
      title: `You saved ${rate.toFixed(0)}% of income`,
      body: `The usual target is 20%. Closing the gap means finding about ${money(
        income * 0.2 - (income - total),
      )} a month — start with the biggest flexible category below.`,
    });
  }
  const over = Object.entries(budgets)
    .map(([id, target]) => ({ id, target, spent: spent[id] || 0 }))
    .filter((b) => b.spent > b.target)
    .sort((a, b) => b.spent - b.target - (a.spent - a.target));
  for (const b of over) {
    const cat = categoryById(b.id);
    tips.push({
      title: `${cat.label} ran ${money(b.spent - b.target)} over budget`,
      body: `You spent ${money(b.spent)} against a ${money(
        b.target,
      )} target. One skipped trip or a pantry-first shop next week covers most of the gap.`,
    });
  }
  const dining = spent.dining || 0;
  if (dining > 150) {
    tips.push({
      title: `Dining out is ${money(dining)} this month`,
      body: 'Two more home-cooked dinners a week would save roughly $60 a month at your usual order size.',
    });
  }
  const bills = fixedBills(list).reduce((s, t) => s + t.amount, 0);
  tips.push({
    title: `Bills take ${money(bills)} before anything else`,
    body: `That leaves ${money(
      income - bills,
    )} for food, transport and fun. Your "money left after bills" is the number to watch each payday.`,
  });
  return tips;
}
