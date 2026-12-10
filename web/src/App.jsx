import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './services/firebase.js';
import { AuthPanel } from './features/auth/AuthPanel.jsx';
import { ExpensesPage } from './features/expenses/ExpensesPage.jsx';
import { monthKey } from './features/expenses/expenseUtils.js';

import { initialTheme } from './theme.js';

const themeKey = 'minhas-despesas:theme';

function readTheme() {
  let saved = null;
  try { saved = localStorage.getItem(themeKey); }
  catch { /* The system preference also works with storage disabled. */ }
  return initialTheme(saved, window.matchMedia('(prefers-color-scheme: dark)').matches);
}

export function App() {
  const [theme, setTheme] = useState(readTheme);
  const dark = theme === 'dark';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem(themeKey, next); }
    catch { /* The current page still applies the preference. */ }
  }
  const [user, setUser] = useState(undefined);
  const [authError, setAuthError] = useState('');
  const [month, setMonth] = useState(monthKey);

  useEffect(() => onAuthStateChanged(auth, setUser, () => {
    setAuthError('Não foi possível carregar o login. Recarregue a página.');
  }), []);

  async function logout() {
    try {
      await signOut(auth);
    } catch {
      alert('Não foi possível sair. Tente novamente.');
    }
  }

  function showProfile(updatedUser) {
    setUser(current => current?.uid === updatedUser.uid
      ? { uid: updatedUser.uid, displayName: updatedUser.displayName, email: updatedUser.email }
      : current);
  }

  return <>
    <header>
      <img className="logo" src="/app-icon.png" alt="" width="39" height="39" />
      <strong>Minhas despesas</strong>
      <button className="textbutton theme-switch" type="button" aria-pressed={dark}
        onClick={toggleTheme}>Modo escuro</button>
      {user && <div id="account">
        <span id="user-name">{user.displayName || user.email}</span>
        <button className="textbutton" onClick={logout}>Sair</button>
      </div>}
    </header>
    {user
      ? <ExpensesPage key={user.uid} uid={user.uid} month={month} setMonth={setMonth} />
      : <AuthPanel loading={user === undefined} authError={authError} onProfile={showProfile} />}
  </>;
}
