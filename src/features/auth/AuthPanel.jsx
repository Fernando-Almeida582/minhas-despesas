import { useState } from 'react';
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, updateProfile,
} from 'firebase/auth';
import { auth } from '../../services/firebase.js';
import { messages } from './messages.js';

export function AuthPanel({ loading, authError, onProfile }) {
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const register = mode === 'register';
  const reset = mode === 'reset';
  const disabled = loading || busy;

  function changeMode(next) {
    setMode(next);
    setMessage('');
  }

  async function run(action, fallback) {
    if (disabled) return;
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(messages[error.code] || (error.code ? fallback : error.message));
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get('email').trim();
    const password = data.get('password');
    return run(async () => {
      if (reset) {
        await sendPasswordResetEmail(auth, email);
        setMessage('Se houver uma conta elegível para este e-mail, você receberá as instruções.');
      } else if (register) {
        const name = data.get('name').trim();
        if (!name) throw new Error('Informe seu nome.');
        if (password.length < 6) throw new Error('Use uma senha com pelo menos 6 caracteres.');
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        try {
          await updateProfile(user, { displayName: name });
          onProfile(user);
        } catch {
          alert('Conta criada, mas não foi possível salvar seu nome agora.');
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    }, 'Não foi possível concluir a solicitação. Tente novamente.');
  }

  return <section className="card auth">
    <div className="eyebrow">Minhas despesas</div>
    <h2>{register ? 'Crie sua conta' : reset ? 'Recuperar senha' : 'Bem-vindo de volta'}</h2>
    <p>Entre para organizar seus gastos.</p>
    <form onSubmit={submit}>
      {register && <div>
        <label htmlFor="auth-name">Nome</label>
        <input id="auth-name" name="name" maxLength={100} autoComplete="name" required disabled={disabled} />
      </div>}
      <label htmlFor="auth-email">E-mail</label>
      <input id="auth-email" name="email" type="email" autoComplete="email" required disabled={disabled} />
      {!reset && <div>
        <label htmlFor="auth-password">Senha</label>
        <input id="auth-password" name="password" type="password"
          autoComplete={register ? 'new-password' : 'current-password'} required disabled={disabled} />
      </div>}
      <button className="primary" disabled={disabled}>
        {register ? 'Criar conta' : reset ? 'Enviar link de recuperação' : 'Entrar'}
      </button>
    </form>
    {!reset && <button className="secondary" disabled={disabled} onClick={() => run(
      () => signInWithPopup(auth, new GoogleAuthProvider()),
      'Não foi possível entrar com Google. Tente novamente.',
    )}>
      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        width="20" height="20" alt="" style={{ verticalAlign: 'middle', marginRight: 10 }} />
      Continuar com Google
    </button>}
    <div id="auth-message" role="status">{authError || (loading ? 'Carregando login…' : message)}</div>
    {mode === 'login' && <button className="textbutton" disabled={disabled}
      onClick={() => changeMode('reset')}>Esqueci minha senha</button>}
    <button className="textbutton" disabled={disabled} onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}>
      {mode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Entrar'}
    </button>
  </section>;
}
