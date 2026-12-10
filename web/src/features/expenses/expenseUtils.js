const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const brl = cents => currency.format(cents / 100);
export const maxCents = 99999999999;

export function monthKey(date = new Date()) {
  return String(date.getFullYear()).padStart(4, '0') + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

export function validMonth(value) {
  return typeof value === 'string' && /^(19\d{2}|20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(value);
}

export function monthDate(key, offset = 0) {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1 + offset, 1);
}

export function expenseMonth(expense) {
  if (validMonth(expense.month)) return expense.month;
  const legacy = typeof expense.date === 'string' && expense.date.match(/^\d{2}\/(\d{2})\/(\d{4})$/);
  const candidate = legacy && legacy[2] + '-' + legacy[1];
  return validMonth(candidate) ? candidate : monthKey();
}

export function displayDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Despesa registrada';
  const options = /^\d{4}-\d{2}-\d{2}$/.test(value) ? { timeZone: 'UTC' } : undefined;
  return date.toLocaleDateString('pt-BR', options);
}

export function formatCents(cents) {
  const digits = String(cents).padStart(3, '0');
  return digits.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + digits.slice(-2);
}

export function amountCents(value) {
  return Number(value.replace(/[^0-9]/g, ''));
}

export function formatCurrencyInput(raw, caret, previous) {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return { value: '', caret: 0 };
  const cents = Number(digits);
  if (cents > maxCents) return previous;

  const value = formatCents(cents);
  let remaining = raw.slice(caret).replace(/[^0-9]/g, '').length;
  let offset = value.length;
  while (offset > 0 && remaining > 0) {
    offset--;
    if (/[0-9]/.test(value[offset])) remaining--;
  }
  return { value, caret: value === raw ? caret : offset };
}

export function cloudError(error) {
  const code = String(error?.code || error?.name || 'erro-desconhecido');
  const messages = {
    'permission-denied': 'O Firestore recusou o acesso. Confira as regras publicadas para a sua conta.',
    unavailable: 'Não foi possível conectar ao Firestore. Confira sua conexão.',
    'not-found': 'O recurso solicitado não foi encontrado. Confirme o projeto e o banco (default).',
    unauthenticated: 'A sessão expirou. Saia e entre novamente.',
    'resource-exhausted': 'A cota do banco foi atingida. Aguarde a renovação da cota.',
  };
  const detail = String(error?.message || '').replace(/AIza[0-9A-Za-z_-]+/g, '[chave omitida]').slice(0, 500);
  return (messages[code] || 'Falha ao acessar o Firestore.') + ' Código: ' + code + (detail ? ' — ' + detail : '');
}
