import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { serverDb } from '@/lib/supabase/server';
import { safeNext } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// Handles links from Supabase auth emails: the default PKCE `code` link and the `token_hash` link used by custom email templates.
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') as EmailOtpType | null;
  const next = safeNext(url.searchParams.get('next'));
  const db = serverDb();

  let ok = false;
  if (code) ok = !(await db.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await db.auth.verifyOtp({ token_hash: tokenHash, type })).error;

  if (!ok) {
    const dest = next === '/reset-password' ? '/forgot-password' : '/login';
    return NextResponse.redirect(new URL(`${dest}?error=link-invalid`, url.origin));
  }
  return NextResponse.redirect(new URL(type === 'recovery' ? '/reset-password' : next, url.origin));
}
