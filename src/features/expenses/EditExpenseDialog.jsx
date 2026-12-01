import { useEffect, useRef, useState } from 'react';
import { CurrencyInput } from './CurrencyInput.jsx';
import { amountCents, formatCents, maxCents } from './expenseUtils.js';

export function EditExpenseDialog({ expense, saving, onClose, onSave }) {
  const dialog = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    const amount = element.querySelector('[name="amount"]');
    amount.focus();
    amount.select();
  }, []);

  async function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = data.get('name').trim();
    const cents = amountCents(data.get('amount'));
    if (!name || name.length > 100) {
      setError('Informe o nome da despesa (até 100 caracteres).');
      return;
    }
    if (!cents || cents > maxCents) {
      setError('Informe um valor válido maior que zero.');
      return;
    }
    setError(await onSave(expense.id, name, cents));
  }

  return <dialog id="edit-dialog" ref={dialog} onClose={onClose} aria-labelledby="edit-title"
    onCancel={event => { if (saving) event.preventDefault(); }}>
    <form onSubmit={submit}>
      <h2 id="edit-title">Editar despesa</h2>
      <label htmlFor="edit-name">Nome da despesa</label>
      <input id="edit-name" name="name" defaultValue={expense.name} maxLength={100} required autoComplete="off" />
      <label htmlFor="edit-amount">Novo valor (R$)</label>
      <CurrencyInput id="edit-amount" defaultValue={formatCents(expense.cents)} />
      <p className="error" role="alert">{error}</p>
      <button className="primary" disabled={saving}>Salvar alteração</button>
      <button type="button" className="secondary" disabled={saving} onClick={() => dialog.current.close()}>Cancelar</button>
    </form>
  </dialog>;
}
