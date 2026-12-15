import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Refreshes the Supabase session and protects /admin. Only users listed in the admins table get in.
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();

  const redirect = (path: string) => {
    const r = NextResponse.redirect(new URL(path, req.url));
    res.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };
  const isAdmin = async () => {
    if (!user) return false;
    const { data } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
    return !!data;
  };

  if (pathname === '/reset-password') return user ? res : redirect('/forgot-password?error=link-invalid');
  if (pathname === '/login') return (await isAdmin()) ? redirect('/admin') : res;

  // /admin/login is a redirect to /login, so it must stay reachable while signed out.
  if (pathname === '/admin/login') return res;
  if (!user) return redirect(`/login?next=${encodeURIComponent(pathname + search)}`);
  if (!(await isAdmin())) return redirect('/login?error=not-admin');
  return res;
}

export const config = { matcher: ['/admin/:path*', '/login', '/reset-password'] };
