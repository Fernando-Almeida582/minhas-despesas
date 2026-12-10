import { useEffect, useRef, useState } from 'react';
import { budgetStore } from '../../services/budgetStore.js';
import { ExcelImport } from '../import/ExcelImport.jsx';
import { budgetForMonth } from './budget.js';
import { BalanceSummary, BudgetEntries, BudgetForm } from './BudgetPanels.jsx';
import { expenseStore } from '../../services/expenseStore.js';
import { CurrencyInput } from './CurrencyInput.jsx';
import { EditExpenseDialog } from './EditExpenseDialog.jsx';
import { ExpenseList, ExpenseSummary } from './ExpenseList.jsx';
import { MonthSelector } from './MonthSelector.jsx';
import { amountCents, maxCents } from './expenseUtils.js';
import { useExpenses } from './useExpenses.js';

const totalLimit = 'O total ultrapassa o limite permitido.';

export function ExpensesPage({ uid, month, setMonth }) {
  const { items, ready, status, error, saving, retry, mutate } = useExpenses(uid);
  const [formError, setFormError] = useState('');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const timer = useRef(null);
  const draftRevision = useRef(0);
  const finances = useExpenses(uid, budgetStore, 'Proventos e contas programadas sincronizados.');
  const [view, setView] = useState('expenses');
  const budget = budgetForMonth(items, finances.items, month);
  const visible = budget.ordinary;
  const views = [['expenses', 'Despesas'], ['income', 'Proventos'], ['balance', 'Saldo do mês'], ['import', 'Importar Excel']];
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
    <nav aria-label="Visões do mês" className="budget-tabs">
      {views.map(([key, label]) => <button key={key} type="button"
        className={view === key ? 'primary' : 'secondary'} aria-pressed={view === key}
        onClick={() => setView(key)}>{label}</button>)}
    </nav>
    {!finances.ready && <div>
      <p className="hint" role="status">{finances.status}</p>
      <button className="secondary" disabled={finances.saving} onClick={finances.retry}>Reconectar proventos e contas</button>
    </div>}
    {finances.error && <div className="error" role="alert">{finances.error}</div>}
    <div hidden={view !== 'import'}>
      <ExcelImport uid={uid} month={month} expenses={items} incomes={finances.items} ready={ready && finances.ready} />
    </div>
    {view === 'income' && finances.ready && <div className="grid">
      <BudgetForm key="income" income month={month} saving={finances.saving} mutate={finances.mutate} />
      <BudgetEntries income entries={budget.incomes} saving={finances.saving} mutate={finances.mutate} />
    </div>}
    {view === 'balance' && ready && finances.ready && <BalanceSummary budget={budget} />}
    {view === 'expenses' && <div className="grid">
      <section className="expense-stack">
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
        {finances.ready && <>
          <BudgetForm key="scheduled" month={month} saving={finances.saving} mutate={finances.mutate} />
          <BudgetEntries entries={budget.scheduled} excluded={budget.excluded} month={month} saving={finances.saving} mutate={finances.mutate} />
        </>}
      </section>
      <ExpenseSummary month={month} items={[...visible, ...budget.scheduled]} />
    </div>}
    <footer>◉ &nbsp;Suas despesas ficam no Firestore, vinculadas à sua conta e sincronizadas entre site e aplicativo.</footer>
    {editing && <EditExpenseDialog expense={editing} saving={saving} onSave={save} onClose={() => setEditing(null)} />}
    {notice && <div className="toast" role="status">{notice}</div>}
  </main>;
}
