import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './services/firebase.js';
import { AuthPanel } from './features/auth/AuthPanel.jsx';
import { ExpensesPage } from './features/expenses/ExpensesPage.jsx';
import { monthKey } from './features/expenses/expenseUtils.js';

export function App() {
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
