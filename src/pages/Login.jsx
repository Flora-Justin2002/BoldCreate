import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROLES, useStore } from '../store.jsx';

export default function Login() {
  const { setRole } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const entry = Object.entries(ROLES).find(([, r]) => r.email.toLowerCase() === email.trim().toLowerCase());
    if (!entry) {
      setError('No account found for that email. Pick a demo account below.');
      return;
    }
    setRole(entry[0]);
    navigate(entry[1].home, { replace: true });
  };

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit} noValidate>
        <h1>Sign in</h1>
        <p className="login-sub">Welcome to SyncKart. Enter your email to continue.</p>
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email" type="email" autoComplete="email" value={email}
          aria-invalid={!!error} aria-describedby={error ? 'login-error' : undefined}
          onChange={(e) => { setEmail(e.target.value); setError(''); }}
        />
        {error && <div id="login-error" className="login-error" role="alert">{error}</div>}
        <button type="submit" className="login-btn">Sign in</button>
        <div className="login-demo">
          <span>Demo accounts</span>
          {Object.values(ROLES).map((r) => (
            <button type="button" key={r.email} className="login-pick" onClick={() => { setEmail(r.email); setError(''); }}>
              {r.label} · {r.email}
            </button>
          ))}
        </div>
      </form>
    </main>
  );
}
