import { useRef, useState } from 'react';
import { saveExcelImport } from '../../services/excelImportStore.js';
import { brl, cloudError } from '../expenses/expenseUtils.js';
import { cellsForSheet, entriesForMonths, importLimit, reviewImport } from './excelImport.js';

function keyFor(row) {
  return JSON.stringify([row.sheet, row.address]);
}

function displayMonth(month) {
  return month.split('-').reverse().join('/');
}

export function ExcelImport({ uid, month, expenses, incomes, ready }) {
  const [sheets, setSheets] = useState([]);
  const [sheet, setSheet] = useState('');
  const [cells, setCells] = useState([]);
  const [months, setMonths] = useState([]);
  const [selectedMonths, setSelectedMonths] = useState(new Set());
  const [showPreview, setShowPreview] = useState(false);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  const selectedCells = entriesForMonths(cells, selectedMonths);
  const rows = reviewImport(selectedCells, expenses, incomes);
  const visibleCells = selectedCells.filter(row => row.sheet === sheet);
  const annual = cells.some(row => row.annual);
  const toSave = rows.filter(row => !row.error && !row.duplicate);
  const pending = new Set(rows.filter(row => row.error && !row.duplicate).map(keyFor));
  const issues = pending.size;
  const duplicates = rows.filter(row => row.duplicate).length;

  async function load(event) {
    const file = event.target.files[0];
    if (!file) return;
    setError('');
    setMessage('');
    setShowPreview(false);
    setSheets([]);
    setCells([]);
    if (!/\.xlsx$/i.test(file.name) || file.size > 10 * 1024 * 1024) {
      setError('Escolha uma planilha .xlsx de até 10 MB.');
      event.target.value = '';
      return;
    }
    setWorking(true);
    try {
      const { default: readExcel } = await import('read-excel-file/browser');
      const workbook = await readExcel(file, { trim: false });
      const grouped = workbook.map(tab => ({
        name: tab.sheet, cells: cellsForSheet(tab.sheet, tab.data, month, file.name),
      })).filter(tab => tab.cells.length);
      if (!grouped.length) {
        setError('Nenhuma célula com valor positivo foi encontrada.');
        return;
      }
      setSheets(grouped.map(tab => tab.name));
      setSheet(grouped[0].name);
      const loaded = grouped.flatMap(tab => tab.cells);
      const available = [...new Set(loaded.map(row => row.month))].sort();
      setMonths(available);
      setSelectedMonths(new Set(available));
      setCells(loaded);
    } catch {
      setError('Não foi possível ler a planilha. Confira se ela abre no Excel e salve uma cópia em .xlsx.');
    } finally {
      setWorking(false);
    }
  }

  function toggleMonth(value) {
    setSelectedMonths(current => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  function update(row, changes) {
    const key = keyFor(row);
    setCells(current => current.map(cell => keyFor(cell) === key ? { ...cell, ...changes } : cell));
  }

  async function confirm() {
    if (!ready || working || issues || !toSave.length || toSave.length > importLimit) return;
    setWorking(true);
    setError('');
    try {
      const count = await saveExcelImport(uid, toSave);
      setMessage(count
        ? count + (count === 1 ? ' lançamento importado.' : ' lançamentos importados.')
        : 'Os lançamentos selecionados já foram importados.');
      setSheets([]);
      setCells([]);
      setShowPreview(false);
      fileInput.current.value = '';
    } catch (cause) {
      setError(cloudError(cause));
    } finally {
      setWorking(false);
    }
  }

  return <section className="card import-card">
    <h2>Importar Excel</h2>
    <label htmlFor="excel-file">Planilha de gastos (.xlsx)</label>
    <input type="file" id="excel-file" ref={fileInput} onChange={load} accept=".xlsx" disabled={working} />
    {message && <p role="status">{message}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {working && <p role="status">Processando a planilha…</p>}
    {sheets.length > 0 && !showPreview && <>
      {annual
        ? <p>Os itens foram distribuídos pelos meses. Confira o ano na prévia e revise descontos e valores a receber.</p>
        : <p>Os gastos da tabela mensal já vêm selecionados. Marque como provento as células de salário e outras entradas que quiser importar.</p>}
      <fieldset className="import-months">
        <legend>Meses para importar</legend>
        <div className="import-month-actions">
          <button type="button" className="textbutton" disabled={selectedMonths.size === months.length}
            onClick={() => setSelectedMonths(new Set(months))}>Selecionar todos</button>
          <button type="button" className="textbutton" disabled={!selectedMonths.size}
            onClick={() => setSelectedMonths(new Set())}>Limpar seleção</button>
        </div>
        <div className="import-month-options">
          {months.map(value => <label key={value}>
            <input type="checkbox" checked={selectedMonths.has(value)} onChange={() => toggleMonth(value)} />
            {displayMonth(value)}
          </label>)}
        </div>
      </fieldset>
      <label htmlFor="excel-sheet">Aba da planilha</label>
      <select id="excel-sheet" value={sheet} onChange={event => setSheet(event.target.value)}>
        {sheets.map(name => <option key={name}>{name}</option>)}
      </select>
      <div className="import-table" role="region" aria-label="Células da planilha" tabIndex={0}>
        <table>
          <thead><tr><th>Célula</th>{annual && <th>Mês</th>}<th>Descrição na planilha</th><th>Valor</th><th>Importar como</th></tr></thead>
          <tbody>{!visibleCells.length && <tr>
            <td colSpan={annual ? 5 : 4}>Esta aba não tem células nos meses selecionados.</td>
          </tr>}
          {visibleCells.map(row => <tr key={keyFor(row)}>
            <th scope="row">{row.address}</th>{annual && <td>{displayMonth(row.month)}</td>}<td>{row.name || '—'}</td><td>{brl(row.cents)}</td>
            <td><select aria-label={'Tipo da célula ' + row.address} value={row.kind}
              onChange={event => update(row, { kind: event.target.value })}>
              {row.review && <option value="review">Revisar · {row.review}</option>}<option value="">Ignorar</option><option value="expense">Gasto</option><option value="income">Provento</option>
            </select></td>
          </tr>)}</tbody>
        </table>
      </div>
      <button className="primary" disabled={!rows.length} onClick={() => setShowPreview(true)}>
        Ver prévia ({rows.length})
      </button>
    </>}
    {showPreview && <>
      <h3>Prévia da importação</h3>
      {annual && <p className="hint">O orçamento anual não informa vencimentos. Os gastos usam o dia 1 de cada mês como data de referência, que você pode editar.</p>}
      <p>Gastos: {brl(toSave.filter(row => row.kind === 'expense').reduce((total, row) => total + row.cents, 0))}
        {' · '}Proventos: {brl(toSave.filter(row => row.kind === 'income').reduce((total, row) => total + row.cents, 0))}</p>
      {duplicates > 0 && <p className="hint">{duplicates} lançamento(s) já existente(s) ficarão de fora.</p>}
      {issues > 0 && <div>
        <p className="error">Corrija ou retire os {issues} lançamento(s) com pendência.</p>
        <button className="textbutton" disabled={working} onClick={() => setCells(current =>
          current.map(row => pending.has(keyFor(row)) ? { ...row, kind: '' } : row))}>
          Retirar todos com pendência
        </button>
      </div>}
      {toSave.length > importLimit && <p className="error">Selecione até {importLimit} lançamentos por importação.</p>}
      <div className="import-table" role="region" aria-label="Prévia dos lançamentos" tabIndex={0}>
        <table>
          <thead><tr><th>Origem</th><th>Descrição</th><th>Valor</th><th>Mês</th><th>Vencimento</th><th>Revisão</th></tr></thead>
          <tbody>{rows.map(row => {
            const source = row.sheet + '!' + row.address;
            return <tr key={keyFor(row)}>
              <th scope="row">{source}<small>{row.kind === 'review' ? row.review : row.kind === 'expense' ? 'Gasto' : 'Provento'}</small></th>
              <td><input aria-label={'Descrição de ' + source} value={row.name} maxLength={100} disabled={working}
                onChange={event => update(row, { name: event.target.value })} /></td>
              <td>{brl(row.cents)}</td>
              <td><select aria-label={'Mês de ' + source} value={row.month} disabled={working}
                onChange={event => update(row, { month: event.target.value })}>
                {months.filter(value => selectedMonths.has(value)).map(value =>
                  <option key={value} value={value}>{displayMonth(value)}</option>)}
              </select></td>
              <td>{row.kind === 'expense' ? <input aria-label={'Vencimento de ' + source} type="date"
                value={row.date} disabled={working} onChange={event => update(row, { date: event.target.value })} /> : '—'}</td>
                            <td><small>{row.duplicate ? 'Já existe' : row.error}</small>
                {row.review && <select aria-label={'Classificação de ' + source} value={row.kind} disabled={working}
                  onChange={event => update(row, { kind: event.target.value })}>
                  <option value="review">Revisar</option><option value="expense">Gasto</option><option value="income">Provento</option>
                </select>}
                <button className="textbutton" disabled={working} onClick={() => update(row, { kind: '' })}>Retirar</button></td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      {!ready && <p className="hint">Aguarde a conexão com o Firestore para concluir a importação.</p>}
      <div className="budget-tabs">
        <button className="secondary" disabled={working} onClick={() => setShowPreview(false)}>Voltar à seleção</button>
        <button className="primary" disabled={!ready || working || Boolean(issues) || !toSave.length || toSave.length > importLimit}
          onClick={confirm}>Importar {toSave.length} lançamento(s)</button>
      </div>
    </>}
  </section>;
}
