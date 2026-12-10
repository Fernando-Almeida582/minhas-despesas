import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cellsForSheet, entriesForMonths, reviewImport } from '../src/features/import/excelImport.js';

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

test('lê meses do orçamento anual, exclui agregados e sinaliza descontos e recebíveis', () => {
  const rows = [
    ['Item', 'Termina', 'jan', 'fev'],
    ['ENTRADAS'],
    ['Salário bruto', null, 3000, 3100],
    ['Desconto VT', null, -120, -130],
    ['Salário líquido', null, 2880, 2970],
    ['CONTAS FIXAS'],
    ['Internet', null, 100, 100],
    ['Total fixas', null, 100, 100],
    ['RESUMO'],
    ['Sobra do mês', null, 2780, 2870],
    ['A RECEBER (cartão emprestado)'],
    ['Compra emprestada', null, 50, 60],
    ['Total a receber', null, 50, 60],
  ];
  const result = cellsForSheet('Plan1', rows, '2026-12', 'estimativa orçamento 2027.xlsx');
  assert.deepEqual(result.map(row => [row.address, row.month, row.kind, row.cents]), [
    ['C3', '2027-01', 'income', 300000], ['D3', '2027-02', 'income', 310000],
    ['C4', '2027-01', 'review', 12000], ['D4', '2027-02', 'review', 13000],
    ['C7', '2027-01', 'expense', 10000], ['D7', '2027-02', 'expense', 10000],
    ['C12', '2027-01', 'review', 5000], ['D12', '2027-02', 'review', 6000],
  ]);
  assert.equal(result.find(row => row.address === 'D7').date, '2027-02-01');
  assert.match(reviewImport(result, []).find(row => row.kind === 'review').error, /classifi/i);
});

test('só envia à prévia lançamentos dos meses escolhidos, inclusive os que precisam de revisão', () => {
  const rows = [
    { month: '2027-01', kind: 'expense' },
    { month: '2027-02', kind: 'income' },
    { month: '2027-02', kind: 'review' },
    { month: '2027-03', kind: 'expense' },
  ];
  assert.deepEqual(entriesForMonths(rows, new Set(['2027-02'])), [rows[1], rows[2]]);
  assert.deepEqual(entriesForMonths(rows, new Set()), []);
});
