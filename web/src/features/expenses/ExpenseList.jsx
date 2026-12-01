import { brl, displayDate, monthDate } from './expenseUtils.js';

export function ExpenseList({ items, saving, onEdit, onRemove }) {
  return <section className="card">
    <div className="listhead">
      <h2>Despesas do mês</h2>
      <span className="badge">{items.length} {items.length === 1 ? 'item' : 'itens'}</span>
    </div>
    {items.length === 0 && <div className="empty">
      <div className="emptyicon">≡</div>
      <strong>Seu controle começa aqui</strong>
      <p>Nenhuma despesa neste mês.<br />Adicione um gasto ou escolha outro mês.</p>
    </div>}
    {items.map(expense => <div className="row" key={expense.id}>
      <div className="initial">{expense.name.charAt(0).toUpperCase()}</div>
      <div className="desc">
        <strong>{expense.name}</strong>
        <small>Registrado em {displayDate(expense.date)}</small>
      </div>
      <span className="money">{brl(expense.cents)}</span>
      <button className="delete" title="Editar despesa" aria-label={'Editar despesa ' + expense.name}
        disabled={saving} onClick={() => onEdit(expense)}>✎</button>
      <button className="delete" title="Excluir despesa" aria-label={'Excluir ' + expense.name}
        disabled={saving} onClick={() => onRemove(expense.id)}>×</button>
    </div>)}
  </section>;
}

export function ExpenseSummary({ month, items }) {
  const total = items.reduce((sum, expense) => sum + expense.cents, 0);
  return <aside className="card summary">
    <div className="eyebrow">Total do mês</div>
    <div className="total" aria-live="polite">{brl(total)}</div>
    <p>{monthDate(month).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })} • somente os lançamentos deste mês.</p>
    <hr />
    <div className="summaryfoot"><span>Despesas adicionadas</span><strong>{items.length}</strong></div>
  </aside>;
}
