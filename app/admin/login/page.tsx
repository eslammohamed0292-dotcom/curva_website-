
'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Logo from '@/components/site/Logo';
import { browserDb } from '@/lib/supabase/browser';
import { inp } from '@/lib/admin';

function Form() {
  const router = useRouter();
  const params = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(
    params.get('error') === 'not-admin'
      ? 'This account does not have admin access.'
      : ''
  );
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');

    const { error: err } = await browserDb().auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Email or password is incorrect.'
          : err.message
      );
      setBusy(false);
      return;
    }

    router.push('/admin');
    router.refresh();
  }

  async function sendReset(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    const { error: err } = await browserDb().auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/update-password`,
      }
    );

    if (err) {
      setError(err.message);
    } else {
      setMessage('Password reset link sent. Check your email.');
    }

    setBusy(false);
  }

  return (
    <form
      onSubmit={forgot ? sendReset : submit}
      className="w-full max-w-sm space-y-5 border border-stone bg-paper p-8"
    >
      <h1 className="h-display text-3xl">Sign in</h1>

      <div>
        <label htmlFor="e" className="mb-1.5 block text-sm">
          Email
        </label>
        <input
          id="e"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inp}
        />
      </div>

      {!forgot && (
        <div>
          <label htmlFor="p" className="mb-1.5 block text-sm">
            Password
          </label>
          <input
            id="p"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inp}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {message && (
        <p className="text-sm text-green-700">{message}</p>
      )}

      <button className="btn w-full" disabled={busy}>
        {busy
          ? 'Please wait...'
          : forgot
            ? 'Send Reset Link'
            : 'Sign in'}
      </button>

      {!forgot ? (
        <button
          type="button"
          className="w-full text-sm underline"
          onClick={() => {
            setForgot(true);
            setError('');
            setMessage('');
          }}
        >
          Forgot Password?
        </button>
      ) : (
        <button
          type="button"
          className="w-full text-sm underline"
          onClick={() => {
            setForgot(false);
            setError('');
            setMessage('');
          }}
        >
          Back to Sign in
        </button>
      )}
    </form>
  );
}

export default function Login() {
  return (
    <main className="grid min-h-screen place-items-center bg-fog p-5">
      <div className="flex w-full flex-col items-center gap-8">
        <Logo className="h-5 w-auto" />
        <Suspense>
          <Form />
        </Suspense>
      </div>
    </main>
  );
}
