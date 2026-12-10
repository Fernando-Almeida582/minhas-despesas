import { doc, runTransaction } from 'firebase/firestore';
import { auth, db } from './firebase.js';

async function sourceId(row) {
  const bytes = new TextEncoder().encode(JSON.stringify([row.sheet.toLowerCase(), row.address, row.month]));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return 'xlsx-' + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function saveExcelImport(uid, rows) {
  if (!uid || uid !== auth.currentUser?.uid) throw new Error('Sua sessão mudou. Entre novamente.');
  const prepared = await Promise.all(rows.map(async row => {
    const id = await sourceId(row);
    return {
      row, expense: doc(db, 'users', uid, 'expenses', id), income: doc(db, 'users', uid, 'budget', id),
    };
  }));
  return runTransaction(db, async transaction => {
    const snapshots = await Promise.all(prepared.map(({ expense, income }) =>
      Promise.all([transaction.get(expense), transaction.get(income)])));
    let added = 0;
    prepared.forEach(({ row, expense, income }, index) => {
      if (snapshots[index].some(snapshot => snapshot.exists())) return;
      const data = { name: row.name.trim(), cents: row.cents, month: row.month };
      if (row.kind === 'expense') transaction.set(expense, { ...data, date: row.date });
      else transaction.set(income, { ...data, kind: 'income' });
      added++;
    });
    return added;
  });
}
