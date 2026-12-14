'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from '@/components/site/Logo';
import { browserDb } from '@/lib/supabase/browser';

const NAV = [
  { href: '/admin', label: 'Dashboard' }, { href: '/admin/products', label: 'Products' },
  { href: '/admin/categories', label: 'Categories' }, { href: '/admin/settings', label: 'Site settings' },
];
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  if (path === '/admin/login') return <>{children}</>;
  const active = (h: string) => (h === '/admin' ? path === h : path.startsWith(h));
  return (
    <div className="min-h-screen bg-fog">
      <header className="border-b border-stone bg-paper">
        <div className="container-x flex h-16 items-center justify-between">
          <div className="flex items-center gap-4"><Link href="/admin" aria-label="Dashboard"><Logo className="h-4 w-auto" /></Link><span className="hidden text-sm text-graphite sm:inline">Admin</span></div>
          <div className="flex items-center gap-5 text-[15px]">
            <a href="/" target="_blank" rel="noopener noreferrer" className="link-u">View site</a>
            <button onClick={async () => { await browserDb().auth.signOut(); router.push('/admin/login'); router.refresh(); }} className="h-10">Sign out</button>
          </div>
        </div>
        <nav aria-label="Admin" className="container-x no-scrollbar flex gap-7 overflow-x-auto">
          {NAV.map((n) => (<Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined} className={`whitespace-nowrap border-b-2 py-3 text-[15px] ${active(n.href) ? 'border-ink' : 'border-transparent text-graphite hover:text-ink'}`}>{n.label}</Link>))}
        </nav>
      </header>
      <div className="container-x max-w-5xl py-8 md:py-10">{children}</div>
    </div>
  );
}
