import { monthDate, monthKey, validMonth } from './expenseUtils.js';

export function MonthSelector({ month, setMonth }) {
  const current = monthKey();
  return <>
    <div className="period-bar">
      <label htmlFor="selected-month">Mês de referência</label>
      <button className="period-nav" aria-label="Mês anterior" disabled={month === '1900-01'}
        onClick={() => setMonth(monthKey(monthDate(month, -1)))}>‹</button>
      <input id="selected-month" type="month" min="1900-01" max="2100-12" required
        value={month} onChange={event => {
          if (validMonth(event.target.value)) setMonth(event.target.value);
        }} />
      <button className="period-nav" aria-label="Próximo mês" disabled={month === '2100-12'}
        onClick={() => setMonth(monthKey(monthDate(month, 1)))}>›</button>
      <button className="textbutton" onClick={() => setMonth(current)}>Mês atual</button>
      <span className="period-tag">{month < current ? 'Mês passado' : month > current ? 'Planejamento futuro' : 'Mês atual'}</span>
    </div>
    <p className="hint">Os novos gastos serão registrados no mês selecionado, inclusive meses passados ou futuros.</p>
  </>;
}
