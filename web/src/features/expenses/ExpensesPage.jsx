import { useEffect, useRef, useState } from 'react';
import { expenseStore } from '../../services/expenseStore.js';
import { CurrencyInput } from './CurrencyInput.jsx';
import { EditExpenseDialog } from './EditExpenseDialog.jsx';
import { ExpenseList, ExpenseSummary } from './ExpenseList.jsx';
import { MonthSelector } from './MonthSelector.jsx';
import { amountCents, expenseMonth, maxCents } from './expenseUtils.js';
import { useExpenses } from './useExpenses.js';

const totalLimit = 'O total ultrapassa o limite permitido.';

export function ExpensesPage({ uid, month, setMonth }) {
  const { items, ready, status, error, saving, retry, mutate } = useExpenses(uid);
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const timer = useRef(null);
  const draftRevision = useRef(0);
  const visible = items.filter(expense => expenseMonth(expense) === month);
  const total = items.reduce((sum, expense) => sum + expense.cents, 0);

  useEffect(() => () => clearTimeout(timer.current), []);

  function notify(message) {
    clearTimeout(timer.current);
    setNotice(message);
    timer.current = setTimeout(() => setNotice(''), 2200);
  }

  async function add(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get('name').trim();
    const cents = amountCents(data.get('amount'));
    const revision = draftRevision.current;
    if (!name || name.length > 100 || !cents || cents > maxCents) {
      setFormError('Informe um nome e um valor válido maior que zero (ex.: 125,50).');
      return;
    }
    if (!Number.isSafeInteger(total + cents)) {
      setFormError(totalLimit);
      return;
    }
    setFormError('');
    const expense = { name, cents, month, date: new Date().toISOString() };
    if (await mutate(user => expenseStore.add(user, expense))) {
      if (draftRevision.current === revision) form.reset();
      form.elements.namedItem('name').focus();
      notify('Despesa adicionada');
    }
  }

  async function save(id, name, cents) {
    const original = items.find(expense => expense.id === id);
    if (!original) {
      setEditing(null);
      return '';
    }
    if (!Number.isSafeInteger(total - original.cents + cents)) return totalLimit;
    if (await mutate(user => expenseStore.update(user, id, name, cents))) {
      setEditing(null);
      notify('Despesa atualizada');
      return '';
    }
    return 'Não foi possível salvar a alteração.';
  }

  async function remove(id) {
    setFormError('');
    if (await mutate(user => expenseStore.remove(user, id))) notify('Despesa excluída');
  }

  return <main>
    <div className="eyebrow">Seu dinheiro, com clareza</div>
    <h1>Pequenos gastos. Visão completa.</h1>
    <p>Registre suas despesas e acompanhe tudo em um só lugar.</p>
    <MonthSelector month={month} setMonth={setMonth} />
    <p className="hint" role="status">{status}</p>
    {!ready && <button className="secondary" disabled={saving} onClick={retry}>Tentar conectar novamente</button>}
    <div className="grid">
      <section>
        <div className="card formcard">
          <h2>Adicionar uma despesa</h2>
          <form onSubmit={add} onInput={() => { draftRevision.current++; }}>
            <div className="fields">
              <div>
                <label htmlFor="description">Nome da despesa</label>
                <input id="description" name="name" placeholder="Ex.: Mercado, gasolina, academia"
                  maxLength={100} required autoComplete="off" />
              </div>
              <div>
                <label htmlFor="amount">Valor (R$)</label>
                <CurrencyInput id="amount" />
              </div>
            </div>
            <button className="primary" disabled={saving}><span aria-hidden="true">＋</span> Adicionar despesa</button>
            <div className="error" role="alert">{formError || error}</div>
          </form>
          <p className="hint">Você escolhe o nome. Nós fazemos a soma.</p>
        </div>
        <ExpenseList items={visible} saving={saving} onEdit={setEditing} onRemove={remove} />
      </section>
      <ExpenseSummary month={month} items={visible} />
    </div>
    <footer>◉ &nbsp;Suas despesas ficam no Firestore, vinculadas à sua conta e sincronizadas entre site e aplicativo.</footer>
    {editing && <EditExpenseDialog expense={editing} saving={saving} onSave={save} onClose={() => setEditing(null)} />}
    {notice && <div className="toast" role="status">{notice}</div>}
  </main>;
}
