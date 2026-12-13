import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { serverDb } from '@/lib/supabase/server';

// Called by the admin dashboard after every change so the live site updates immediately.
export async function POST() {
  const db = serverDb();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const { data: admin } = await db.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!admin) return NextResponse.json({ ok: false }, { status: 403 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
