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

test('remove a ocorrência só no mês escolhido, inclusive em uma recorrência encerrada', () => {
  const entries = [
    { id: 'r', kind: 'recurring', name: 'Conta', month: '2026-11', endMonth: '2026-12', cents: 1000 },
    { id: 'p', kind: 'installment', name: 'Compra', month: '2026-12', total: 2, paid: 1, cents: 500 },
    { id: 'i', kind: 'income', month: '2026-12', cents: 2000 },
    { kind: 'exclusion', entryId: 'r', month: '2026-12' },
    { kind: 'exclusion', entryId: 'p', month: '2026-12' },
  ];
  const december = budgetForMonth([], entries, '2026-12');
  assert.equal(december.spending, 0);
  assert.equal(december.balance, 2000);
  assert.deepEqual(december.excluded.map(row => row.id), ['r', 'p']);
  assert.equal(budgetForMonth([], entries, '2026-11').spending, 1000);
  const january = budgetForMonth([], entries, '2027-01');
  assert.equal(january.spending, 500);
  assert.equal(january.scheduled[0].number, 2);
});
