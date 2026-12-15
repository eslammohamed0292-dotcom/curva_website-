'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { browserDb } from '@/lib/supabase/browser';
import { inp } from '@/lib/admin';
import { safeNext } from '@/lib/auth';

const MESSAGES: Record<string, string> = {
  'not-admin': 'This account does not have admin access. Follow step 5 in the README to add it.',
  'link-invalid': 'That link is invalid or has expired. Use "Forgot password?" to get a new one.',
};

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(MESSAGES[params.get('error') ?? ''] ?? '');
  const [busy, setBusy] = useState(false);
  const updated = params.get('status') === 'password-updated';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const db = browserDb();
    const { data, error: err } = await db.auth.signInWithPassword({ email: email.trim(), password });
    if (err || !data.user) {
      setError(err?.message === 'Invalid login credentials' ? 'Email or password is incorrect.' : err?.message ?? 'Sign in failed.');
      setBusy(false);
      return;
    }
    const { data: admin } = await db.from('admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
    if (!admin) {
      await db.auth.signOut();
      setError(MESSAGES['not-admin']);
      setBusy(false);
      return;
    }
    router.replace(safeNext(params.get('next')));
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      {updated && <p role="status" className="border border-ink p-3 text-[15px]">Your password was updated. Sign in with your new password.</p>}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm">Email</label>
        <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inp} />
      </div>
      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <label htmlFor="password" className="block text-sm">Password</label>
          <Link href="/forgot-password" className="link-u text-sm">Forgot password?</Link>
        </div>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inp} />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
