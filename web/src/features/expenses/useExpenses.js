import { useEffect, useRef, useState } from 'react';
import { expenseStore } from '../../services/expenseStore.js';
import { cloudError } from './expenseUtils.js';

const connecting = 'Conectando ao Firestore…';

export function useExpenses(uid, store = expenseStore, synced = 'Despesas sincronizadas com sua conta.') {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState(connecting);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);
  const active = useRef(false);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  useEffect(() => {
    let subscribed = true;
    function fail(cause) {
      if (!subscribed) return;
      const message = cloudError(cause);
      setReady(false);
      setStatus(message);
      setError(message);
    }

    let unsubscribe;
    try {
      unsubscribe = store.subscribe(uid, (expenses, metadata) => {
        if (!subscribed) return;
        expenses.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id));
        setItems(expenses);
        setReady(true);
        setStatus(metadata.hasPendingWrites
          ? 'Alterações aguardando confirmação do servidor…'
          : metadata.fromCache
            ? 'Dados em cache; aguardando conexão com o servidor.'
            : synced);
      }, fail);
    } catch (cause) {
      fail(cause);
    }

    return () => {
      subscribed = false;
      unsubscribe?.();
    };
  }, [uid, attempt, store, synced]);

  function retry() {
    setError('');
    setStatus(connecting);
    setReady(false);
    setAttempt(value => value + 1);
  }

  async function mutate(action) {
    if (pending.current) return false;
    pending.current = true;
    setSaving(true);
    setError('');
    try {
      await action(uid);
      return active.current;
    } catch (cause) {
      if (active.current) {
        setError(cloudError(cause));
        setStatus('A alteração não foi confirmada pelo servidor.');
      }
      return false;
    } finally {
      pending.current = false;
      if (active.current) setSaving(false);
    }
  }

  return { items, ready, status: saving ? 'Salvando… Se estiver sem internet, aguarde a reconexão.' : status,
    error, saving, retry, mutate };
}
