import { expenseMonth } from './expenseUtils.js';

function monthIndex(key) {
  const [year, month] = key.split('-').map(Number);
  return year * 12 + month - 1;
}

export function budgetForMonth(expenses, entries, month) {
  const ordinary = expenses.filter(expense => expenseMonth(expense) === month);
  const incomes = [];
  const scheduled = [];
  for (const entry of entries) {
    const offset = monthIndex(month) - monthIndex(entry.month);
    if (entry.kind === 'income' && offset === 0) incomes.push(entry);
    if (entry.kind === 'recurring' && offset >= 0 && (!entry.endMonth || month <= entry.endMonth)) {
      scheduled.push(entry);
    }
    if (entry.kind === 'installment' && offset >= 0 && offset < entry.total) {
      scheduled.push({ ...entry, number: offset + 1 });
    }
  }
  const income = incomes.reduce((sum, entry) => sum + entry.cents, 0);
  const spending = [...ordinary, ...scheduled].reduce((sum, entry) => sum + entry.cents, 0);
  return { ordinary, incomes, scheduled, income, spending, balance: income - spending };
}
