'use client';
import { useState } from 'react';
import Link from 'next/link';
import { browserDb } from '@/lib/supabase/browser';
import { inp } from '@/lib/admin';

export default function ForgotPasswordForm({ linkExpired = false }: { linkExpired?: boolean }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(linkExpired ? 'That reset link is invalid or has expired. Request a new one.' : '');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`;
    const { error: err } = await browserDb().auth.resetPasswordForEmail(email.trim(), { redirectTo });
    setBusy(false);
    // Rate limits are worth surfacing; anything else shows the same message so account existence is not revealed.
    if (err && err.status === 429) { setError('Too many requests. Please wait a minute and try again.'); return; }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-5">
        <p role="status" className="border border-ink p-3 text-[15px] leading-relaxed">
          If an account exists for {email.trim()}, a reset link is on its way. Open it in this browser to set a new password.
        </p>
        <Link href="/login" className="btn-ghost w-full">Back to sign in</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm">Email</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inp} />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
      <Link href="/login" className="link-u self-center text-sm">Back to sign in</Link>
    </form>
  );
}
