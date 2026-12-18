
'use client';

import { useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';

export default function UpdatePassword() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const supabase = browserDb();

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Password updated successfully!');
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-white p-6">
      <form onSubmit={handleUpdate} className="w-full max-w-md space-y-5">
        <h1 className="text-3xl font-bold text-black">
          CURVA
        </h1>

        <h2 className="text-xl font-semibold">
          Create New Password
        </h2>

        <input
          type="password"
          placeholder="Enter new password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="w-full border p-3 rounded"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white p-3 rounded"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>

        {message && <p>{message}</p>}
      </form>
    </main>
  );
}
