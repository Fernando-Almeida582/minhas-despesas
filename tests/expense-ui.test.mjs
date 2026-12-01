import assert from 'node:assert/strict';
import { test } from 'node:test';
import { amountCents, expenseMonth, formatCurrencyInput, monthDate, monthKey, validMonth }
  from '../src/features/expenses/expenseUtils.js';

test('digitação, colagem e exclusão usam centavos', () => {
  const cases = [
    ['1', '0,01'], ['1234', '12,34'], ['R$ 1.234,56', '1.234,56'],
    ['000', '0,00'], ['99999999999', '999.999.999,99'], ['', ''],
  ];
  for (const [raw, expected] of cases) {
    assert.equal(formatCurrencyInput(raw, raw.length).value, expected);
  }
  assert.equal(amountCents('999.999.999,99'), 99999999999);
});

test('a máscara preserva o valor anterior no limite e reposiciona o cursor', () => {
  const previous = { value: '12,34', caret: 5 };
  assert.deepEqual(formatCurrencyInput('123456789012', 12, previous), previous);
  assert.deepEqual(formatCurrencyInput('1293,45', 3), { value: '1.293,45', caret: 4 });
});

test('o mês de referência prevalece e datas legadas continuam legíveis', () => {
  assert.equal(expenseMonth({ month: '2026-11', date: '01/12/2026' }), '2026-11');
  assert.equal(expenseMonth({ date: '01/12/2026' }), '2026-12');
  assert.equal(monthKey(monthDate('2026-12', 1)), '2027-01');
  assert.equal(validMonth('1899-12'), false);
  assert.equal(validMonth('2101-01'), false);
});
