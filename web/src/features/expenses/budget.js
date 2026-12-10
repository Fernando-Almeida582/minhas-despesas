import { expenseMonth } from './expenseUtils.js';

function monthIndex(key) {
  const [year, month] = key.split('-').map(Number);
  return year * 12 + month - 1;
}

export function budgetForMonth(expenses, entries, month) {
  const ordinary = expenses.filter(expense => expenseMonth(expense) === month);
  const incomes = [];
  const scheduled = [];
  const excluded = [];
  const excludedIds = new Set(entries.filter(entry =>
    entry.kind === 'exclusion' && entry.month === month).map(entry => entry.entryId));

  function addOccurrence(entry) {
    (excludedIds.has(entry.id) ? excluded : scheduled).push(entry);
  }
  for (const entry of entries) {
    const offset = monthIndex(month) - monthIndex(entry.month);
    if (entry.kind === 'income' && offset === 0) incomes.push(entry);
    if (entry.kind === 'recurring' && offset >= 0 && (!entry.endMonth || month <= entry.endMonth)) {
      addOccurrence(entry);
    }
    if (entry.kind === 'installment' && offset >= 0 && offset < entry.total) {
      addOccurrence({ ...entry, number: offset + 1 });
    }
  }
  const income = incomes.reduce((sum, entry) => sum + entry.cents, 0);
  const spending = [...ordinary, ...scheduled].reduce((sum, entry) => sum + entry.cents, 0);
  return { ordinary, incomes, scheduled, excluded, income, spending, balance: income - spending };
}
