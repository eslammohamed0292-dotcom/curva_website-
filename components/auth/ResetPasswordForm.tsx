'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { browserDb } from '@/lib/supabase/browser';
import { inp } from '@/lib/admin';

const MIN_LENGTH = 8;

export default function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < MIN_LENGTH) { setError(`Password must be at least ${MIN_LENGTH} characters.`); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    setError('');
    const db = browserDb();
    const { error: err } = await db.auth.updateUser({ password });
    if (err) {
      setError(err.message);
      setBusy(false);
      return;
    }
    await db.auth.signOut();
    router.replace('/login?status=password-updated');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm">New password</label>
        <input id="password" type="password" autoComplete="new-password" required minLength={MIN_LENGTH} value={password} onChange={(e) => setPassword(e.target.value)} className={inp} />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-1.5 block text-sm">Confirm new password</label>
        <input id="confirm" type="password" autoComplete="new-password" required minLength={MIN_LENGTH} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inp} />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
    </form>
  );
}
