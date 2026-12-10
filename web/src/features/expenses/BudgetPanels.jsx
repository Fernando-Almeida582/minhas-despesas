import { useState } from 'react';
import { budgetStore } from '../../services/budgetStore.js';
import { amountCents, brl, maxCents, monthKey } from './expenseUtils.js';
import { CurrencyInput } from './CurrencyInput.jsx';

export function BudgetForm({ income, month, saving, mutate }) {
  const [kind, setKind] = useState(income ? 'income' : 'recurring');
  const [error, setError] = useState('');

  async function add(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = values.get('name').trim();
    const cents = amountCents(values.get('amount'));
    const total = Number(values.get('total'));
    const paid = Number(values.get('paid'));
    const entry = { kind, month, name, cents };
    if (!name || !cents || cents > maxCents) {
      setError('Informe um nome e um valor válido maior que zero.');
      return;
    }
    if (kind === 'installment') {
      if (!Number.isInteger(total) || total < 2 || total > 600 ||
          !Number.isInteger(paid) || paid < 0 || paid > total) {
        setError('Informe de 2 a 600 parcelas e quantas já foram pagas.');
        return;
      }
      Object.assign(entry, { total, paid });
    }
    setError('');
    if (await mutate(uid => budgetStore.add(uid, entry))) form.reset();
  }

  return <section className="card formcard">
    <h2>{income ? 'Adicionar provento' : 'Adicionar conta recorrente ou parcelada'}</h2>
    <form onSubmit={add}>
      {!income && <>
        <label htmlFor="budget-kind">Tipo de despesa</label>
        <select id="budget-kind" value={kind} onChange={event => setKind(event.target.value)}>
          <option value="recurring">Conta recorrente mensal</option>
          <option value="installment">Compra parcelada</option>
        </select>
      </>}
      <div className="fields">
        <div><label htmlFor="budget-name">Nome</label>
          <input id="budget-name" name="name" maxLength={100} required /></div>
        <div><label htmlFor="budget-amount">{kind === 'installment' ? 'Valor de cada parcela (R$)' : 'Valor (R$)'}</label>
          <CurrencyInput id="budget-amount" /></div>
      </div>
      {kind === 'installment' && <div className="fields">
        <div><label htmlFor="budget-total">Total de parcelas</label>
          <input id="budget-total" name="total" type="number" min="2" max="600" required /></div>
        <div><label htmlFor="budget-paid">Parcelas já pagas</label>
          <input id="budget-paid" name="paid" type="number" min="0" max="600" defaultValue="0" required /></div>
      </div>}
      {!income && <p className="hint">{kind === 'installment'
        ? 'O mês selecionado é o mês da primeira parcela.'
        : 'A conta aparece a partir do mês selecionado e se repete todo mês.'}</p>}
      <button className="primary" disabled={saving}>Adicionar</button>
      <div className="error" role="alert">{error}</div>
    </form>
  </section>;
}

export function BudgetEntries({ income, entries, excluded = [], month, saving, mutate }) {
  const currentMonth = monthKey();
  return <section className="card">
    <h2>{income ? 'Proventos do mês' : 'Contas recorrentes e parcelas'}</h2>
    {entries.length === 0 && excluded.length === 0 && <p className="hint">Nenhum lançamento.</p>}
    {entries.map(entry => <div className="row budget-row" key={entry.id}>
      <div className="desc">
        <strong>{entry.name}</strong>
        {entry.kind === 'installment' && <small>Parcela {entry.number} de {entry.total} · {entry.paid} de {entry.total} pagas</small>}
        {entry.kind === 'recurring' && <small>{entry.endMonth ? 'Último mês: ' + entry.endMonth.split('-').reverse().join('/') : 'Recorrência mensal ativa'}</small>}
      </div>
      <span className="money">{brl(entry.cents)}</span>
      {entry.kind === 'installment' && <div className="budget-actions">
        <button className="secondary" disabled={saving || entry.paid === 0}
          aria-label={'Diminuir parcelas pagas de ' + entry.name}
          onClick={() => mutate(uid => budgetStore.changePaid(uid, entry.id, -1))}>−</button>
        <button className="secondary" disabled={saving || entry.paid === entry.total}
          aria-label={'Aumentar parcelas pagas de ' + entry.name}
          onClick={() => mutate(uid => budgetStore.changePaid(uid, entry.id, 1))}>+</button>
      </div>}
      {entry.kind === 'recurring' && !entry.endMonth && <button className="secondary" disabled={saving}
        onClick={() => mutate(uid => budgetStore.update(uid, entry.id, {
          endMonth: currentMonth,
        }))}>Encerrar recorrência</button>}
      {!income && <button type="button" className="secondary" disabled={saving}
        aria-label={'Remover deste mês: ' + entry.name}
        onClick={() => mutate(uid => budgetStore.excludeMonth(uid, entry.id, month))}>Remover deste mês</button>}
      {entry.kind === 'income' && <button className="delete" disabled={saving}
        aria-label={'Excluir provento ' + entry.name}
        onClick={() => mutate(uid => budgetStore.remove(uid, entry.id))}>×</button>}
    </div>)}
    {excluded.map(entry => <div className="row budget-row" key={entry.id}>
      <div className="desc"><strong>{entry.name}</strong><small>Removido deste mês</small></div>
      <span className="money">{brl(entry.cents)}</span>
      <button type="button" className="secondary" disabled={saving}
        aria-label={'Restaurar neste mês: ' + entry.name}
        onClick={() => mutate(uid => budgetStore.restoreMonth(uid, entry.id, month))}>Restaurar neste mês</button>
    </div>)}
  </section>;
}

export function BalanceSummary({ budget }) {
  return <section className="card summary">
    <h2>Saldo do mês</h2>
    <div className="summaryfoot"><span>Proventos</span><strong>{brl(budget.income)}</strong></div>
    <div className="summaryfoot"><span>Gastos</span><strong>{brl(budget.spending)}</strong></div>
    <hr />
    <div className="total" aria-live="polite">{brl(budget.balance)}</div>
    <p>Proventos menos gastos do mês, incluindo contas recorrentes e parcelas previstas.</p>
  </section>;
}
