import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cellsForSheet, reviewImport } from '../src/features/import/excelImport.js';

test('detecta a tabela mensal e mantém células laterais para seleção manual', () => {
  const rows = [
    ['Janeiro'],
    ['valor pgto', 'legenda', 'data vcto'],
    [200.005, 'Terapia', new Date('2027-01-05Z'), null, 3200, 'salário'],
    [40, 'Táxi', null, null, -50],
  ];
  const cells = cellsForSheet('jan27', rows, '2026-12');
  assert.deepEqual(cells.map(({ address, kind, cents }) => [address, kind, cents]),
    [['A3', 'expense', 20001], ['E3', '', 320000], ['A4', 'expense', 4000]]);
  assert.equal(cells[1].name, 'salário');
  assert.equal(cells[1].month, '2027-01');
  assert.equal(cells[0].date, '2027-01-05');
  assert.equal(cells[2].date, '');
});

test('bloqueia datas ausentes ou inconsistentes e avisa sobre gastos existentes', () => {
  const entries = [
    { kind: 'expense', name: 'Cartão', cents: 100, month: '2027-01', date: '2026-01-05' },
    { kind: 'expense', name: 'Táxi', cents: 200, month: '2027-01', date: '' },
    { kind: 'expense', name: 'Feira', cents: 300, month: '2027-01', date: '2027-01-05' },
    { kind: 'income', name: 'Salário', cents: 500, month: '2027-01', date: '' },
  ];
  const review = reviewImport(entries, [{ ...entries[2], name: ' feira ' }]);
  assert.deepEqual(review.map(row => [Boolean(row.error), row.duplicate]),
    [[true, false], [true, false], [false, true], [false, false]]);
});
