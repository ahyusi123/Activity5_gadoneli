import React, { useState } from 'react';
import api from '../api/axios';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await api.post('/login', { email, password });
      localStorage.setItem('myspace_token', response.data.token);
      localStorage.setItem('myspace_user', JSON.stringify(response.data.user));
      onLogin(response.data.user);
    } catch (err) {
      const message = err.response?.data?.message
        || Object.values(err.response?.data?.errors || {}).flat()[0]
        || 'Unable to log in. Check your connection and try again.';
      setError(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand"><span className="brand-mark">M</span><span>MySpace</span></div>
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Log in to your account</h1>
        <p className="login-subtitle">Connect with your community and share what's happening.</p>
        <form onSubmit={submit} className="login-form">
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" autoComplete="username" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
          {error && <div className="login-error" role="alert">{error}</div>}
          <button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="login-note">Use an account that already exists in your MySpace database.</p>
      </section>
    </main>
  );
}
