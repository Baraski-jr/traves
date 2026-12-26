import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import c2 from '../assets/c2.webp';
import stat1 from '../assets/stat1.webp';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAction } from '../hooks/useAction.js';
import { login, register as createAccount } from '../services/auth.js';

// returns one message per wrong field
function check({ name, email, password, confirm }, register) {
  const errors = {};
  if (register && !name.trim()) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Enter your password.';
  else if (register && password.length < 8) errors.password = 'Use at least 8 characters.';
  if (register && confirm !== password) errors.confirm = 'The two passwords do not match.';
  return errors;
}

// one screen for both "log in" and "create account"
export default function AuthPage({ register = false }) {
  const { user, isAdmin, signIn } = useAuth();
  const { state } = useLocation();
  const { busy, error, run } = useAction();
  const [invalid, setInvalid] = useState({});

  // also covers the moment right after signing in
  if (user) return <Navigate replace to={state?.from ?? (isAdmin ? '/admin' : '/packages')} />;

  const submit = (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const errors = check(values, register);
    setInvalid(errors);
    if (Object.keys(errors).length) return;

    const { confirm, ...body } = values;
    run(async () => signIn(await (register ? createAccount(body) : login(body))));
  };
  const field = (name) => ({ name, error: invalid[name] ?? error?.errors?.[name] });

  return (
    <div className="flex min-h-screen flex-wrap">
      <div
        role="img"
        aria-label={register ? 'Country road lined with trees' : 'Desert landscape'}
        className="flex items-end p-12"
        style={{ flex: '1 1 480px', minHeight: 280, background: `linear-gradient(transparent 45%, #0f1b1ecc), url(${register ? c2 : stat1}) center / cover` }}
      >
        <p className="font-semibold text-balance" style={{ fontSize: 34, letterSpacing: '-.03em', lineHeight: 1.2, maxWidth: 480 }}>
          River islands and nature reserves, booked in one place.
        </p>
      </div>
      <main className="flex items-center justify-center px-6 py-12" style={{ flex: '1 1 480px' }}>
        <form noValidate onSubmit={submit} className="col w-full" style={{ maxWidth: 400 }}>
          <Link to="/" className="text-xl font-bold">
            Gambia Tours
          </Link>
          <div>
            <h1 style={{ fontSize: 48 }}>{register ? 'Create account' : 'Welcome back'}</h1>
            <p className="muted">{register ? 'It takes less than a minute.' : 'Log in to book and follow your tours.'}</p>
          </div>
          <Alert>{error?.message}</Alert>
          {register && <Field label="Full name" autoComplete="name" maxLength="80" {...field('name')} />}
          <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} />
          <Field label="Password" type="password" autoComplete={register ? 'new-password' : 'current-password'} {...field('password')} />
          {register && <Field label="Confirm password" type="password" autoComplete="new-password" {...field('confirm')} />}
          <button className="btn sq" disabled={busy}>
            {busy ? 'Please wait...' : register ? 'Register' : 'Log in'}
          </button>
          <p className="muted text-center text-sm">
            {register ? 'Have an account? ' : 'New here? '}
            <Link className="u" to={register ? '/login' : '/register'} state={state}>
              {register ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}
