import { maxCents, validMonth } from '../expenses/expenseUtils.js';

export const importLimit = 300;
const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function sheetMonth(name, fallback) {
  const match = /^(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)(\d{2}|\d{4})$/i.exec(name.trim());
  if (!match) return fallback;
  const year = match[2].length === 2 ? '20' + match[2] : match[2];
  const month = year + '-' + String(months.indexOf(match[1].toLowerCase()) + 1).padStart(2, '0');
  return validMonth(month) ? month : fallback;
}

function cellAddress(column, row) {
  let letters = '';
  for (let index = column + 1; index > 0; index = Math.floor((index - 1) / 26)) {
    letters = String.fromCharCode(65 + (index - 1) % 26) + letters;
  }
  return letters + (row + 1);
}

function cellDate(value) {
  if (value instanceof Date && Number.isFinite(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value !== 'string') return '';
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (match) return [match[3], match[2], match[1]].join('-');
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
}

function label(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function centsFor(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
  const cents = Math.round((value + Number.EPSILON * value) * 100);
  return cents <= maxCents ? cents : 0;
}

function comparable(value) {
  return label(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function annualCells(sheet, rows, fallbackMonth, fileName) {
  const header = rows.findIndex(row => comparable(row[0]) === 'item' && comparable(row[1]) === 'termina');
  if (header < 0) return null;
  const columns = rows[header].flatMap((value, column) => {
    const month = months.indexOf(comparable(value).replace(/\.$/, ''));
    return column >= 2 && month >= 0 ? [{ column, month: String(month + 1).padStart(2, '0') }] : [];
  });
  if (columns.length < 2) return null;
  const yearPattern = /\b(?:19\d{2}|20\d{2}|2100)\b/;
  const year = (yearPattern.exec(sheet) || yearPattern.exec(fileName))?.[0] || fallbackMonth.slice(0, 4);
  let section = '';
  return rows.slice(header + 1).flatMap((row, index) => {
    const name = label(row[0]);
    const category = comparable(name);
    if (category === 'entradas') section = 'income';
    else if (/^(contas fixas|parcelas\b|cartao\b)/.test(category)) section = 'expense';
    else if (category.startsWith('a receber')) section = 'receivable';
    else if (category === 'resumo') section = '';
    else if (name && section && !/^(total\b|subtotal\b|salario liquido\b|saldo\b|sobra\b|reserva acumulada\b)/.test(category)) {
      return columns.flatMap(({ column, month: monthNumber }) => {
        const value = row[column];
        const cents = centsFor(typeof value === 'number' ? Math.abs(value) : value);
        if (!cents) return [];
        const month = year + '-' + monthNumber;
        const review = section === 'receivable' ? 'Valor a receber'
          : value < 0 || /^desconto\b/.test(category) ? 'Desconto' : '';
        return [{
          sheet, address: cellAddress(column, header + 1 + index), month, name, cents,
          kind: review ? 'review' : section,
          date: month + '-01', review, annual: true,
        }];
      });
    }
    return [];
  });
}

export function cellsForSheet(sheet, rows, fallbackMonth, fileName = '') {
  const annual = annualCells(sheet, rows, fallbackMonth, fileName);
  if (annual) return annual;
  const month = sheetMonth(sheet, fallbackMonth);
  const header = rows.findIndex(row => ['valor pgto', 'legenda', 'data vcto']
    .every((value, index) => label(row[index]).toLowerCase() === value));
  return rows.flatMap((row, rowIndex) => row.flatMap((value, column) => {
    const cents = centsFor(value);
    if (!cents) return [];
    const address = cellAddress(column, rowIndex);
    const expense = header >= 0 && rowIndex > header && column === 0 && label(row[1]);
    return [{
      sheet, address, month, cents, name: label(row[column + 1]), kind: expense ? 'expense' : '',
      date: expense ? cellDate(row[2]) : '',
    }];
  }));
}

function expenseDateError(date, month) {
  if (!date) return 'Informe a data de vencimento.';
  const parsed = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return 'Informe uma data válida.';
  }
  const [year, number] = month.split('-').map(Number);
  const [dateYear, dateMonth] = date.split('-').map(Number);
  if (year !== dateYear && Math.abs((year - dateYear) * 12 + number - dateMonth) !== 1) {
    return 'Confira o ano do vencimento.';
  }
  return '';
}

function fingerprint(row, kind) {
  return JSON.stringify([kind, label(row.name).toLowerCase(), row.month, row.cents,
    kind === 'expense' ? (row.date || '').slice(0, 10) : '']);
}

export function reviewImport(entries, expenses, incomes = []) {
  const existing = new Map();
  for (const [kind, records] of [['expense', expenses], ['income', incomes]]) {
    for (const row of records) {
      if (kind === 'income' && row.kind !== 'income') continue;
      const key = fingerprint(row, kind);
      existing.set(key, (existing.get(key) || 0) + 1);
    }
  }
  return entries.filter(row => row.kind).map(row => {
    const key = fingerprint(row, row.kind);
    const count = existing.get(key) || 0;
    const duplicate = count > 0;
    if (duplicate) existing.set(key, count - 1);
    let error = '';
    if (row.kind === 'review') error = 'Classifique ou retire este lançamento.';
    else if (!label(row.name) || row.name.length > 100) error = 'Informe uma descrição de até 100 caracteres.';
    else if (!validMonth(row.month)) error = 'Informe o mês de referência.';
    else if (row.kind === 'expense') error = expenseDateError(row.date, row.month);
    return { ...row, error, duplicate };
  });
}

export function entriesForMonths(entries, months) {
  return entries.filter(row => months.has(row.month));
}
