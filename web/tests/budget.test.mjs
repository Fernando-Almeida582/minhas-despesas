import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budgetForMonth } from '../src/features/expenses/budget.js';

test('combina despesas existentes, proventos, recorrências e parcelas pelo mês', () => {
  const expenses = [{ month: '2027-01', cents: 100 }, { month: '2027-02', cents: 400 }];
  const entries = [
    { id: 'a', kind: 'recurring', month: '2026-12', endMonth: '2027-01', cents: 200 },
    { id: 'b', kind: 'installment', month: '2026-12', total: 2, paid: 1, cents: 500 },
    { id: 'c', kind: 'income', month: '2027-01', cents: 1000 },
  ];
  const january = budgetForMonth(expenses, entries, '2027-01');
  assert.equal(january.income, 1000);
  assert.equal(january.spending, 800);
  assert.equal(january.balance, 200);
  assert.equal(january.scheduled.find(entry => entry.id === 'b').number, 2);
  assert.equal(budgetForMonth(expenses, entries, '2027-02').balance, -400);
  assert.equal(budgetForMonth(expenses, entries, '2026-11').scheduled.length, 0);
});
