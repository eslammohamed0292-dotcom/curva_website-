'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import type { Category } from '@/lib/types';

export default function Header({ categories }: { categories: Category[] }) {
  const path = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [hover, setHover] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const home = path === '/';
  const solid = !home || scrolled || menu || search || hover;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setMenu(false); setSearch(false); setHover(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); setSearch(false); } };
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [menu]);
  useEffect(() => { if (search) input.current?.focus(); }, [search]);

  const link = 'relative py-2 text-[15px] tracking-wide after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100';
  return (
    <header
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      className={`sticky top-0 z-40 h-16 transition-colors duration-300 ${solid ? 'border-b border-stone bg-paper text-ink' : 'border-b border-transparent bg-transparent text-paper on-dark'}`}
    >
      <div className="container-x grid h-full grid-cols-[1fr_auto_1fr] items-center">
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          <div className="group relative">
            <Link href="/shop" className={link}>Shop</Link>
            <div className="invisible absolute left-0 top-full w-64 pt-4 opacity-0 transition-opacity duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <ul className="border border-stone bg-paper p-5 text-ink">
                <li><Link href="/shop" className="block py-1.5 text-[15px] hover:text-graphite">All products</Link></li>
                {categories.map((c) => (<li key={c.id}><Link href={`/collections/${c.slug}`} className="block py-1.5 text-[15px] hover:text-graphite">{c.name}</Link></li>))}
              </ul>
            </div>
          </div>
          <Link href="/collections/new-arrivals" className={link}>New arrivals</Link>
          <Link href="/collections/best-sellers" className={link}>Best sellers</Link>
          <Link href="/about" className={link}>About</Link>
        </nav>
        <button className="-ml-2 flex h-11 w-11 items-center justify-center lg:hidden" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(!menu)}>
          <span className="relative block h-3 w-6">
            <span className={`absolute left-0 top-0 h-px w-6 bg-current transition-transform duration-300 ${menu ? 'translate-y-[6px] rotate-45' : ''}`} />
            <span className={`absolute left-0 top-[11px] h-px w-6 bg-current transition-transform duration-300 ${menu ? '-translate-y-[5px] -rotate-45' : ''}`} />
          </span>
        </button>
        <Link href="/" aria-label="CURVA home" className="justify-self-center py-3"><Logo className="h-[15px] w-auto md:h-[18px]" /></Link>
        <div className="flex justify-end">
          <button className="flex h-11 items-center gap-2 px-2 text-[15px] tracking-wide" aria-label="Search" aria-expanded={search} onClick={() => setSearch(!search)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <span className="hidden md:inline">Search</span>
          </button>
        </div>
      </div>

      {search && (
        <div className="absolute inset-x-0 top-full border-b border-stone bg-paper text-ink">
          <form className="container-x flex h-20 items-center gap-4" role="search" onSubmit={(e) => { e.preventDefault(); const q = input.current?.value.trim(); router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop'); }}>
            <input ref={input} type="search" placeholder="Search products" aria-label="Search products" className="h-12 flex-1 bg-transparent text-xl font-light outline-none placeholder:text-graphite md:text-2xl" />
            <button className="btn h-11 px-6">Search</button>
          </form>
        </div>
      )}

      <div id="mobile-menu" hidden={!menu} className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-paper text-ink lg:hidden">
        <nav aria-label="Mobile" className="container-x flex flex-col py-8">
          {[{ href: '/collections/new-arrivals', label: 'New arrivals' }, { href: '/collections/best-sellers', label: 'Best sellers' }, { href: '/shop', label: 'All products' }].map((l) => (
            <Link key={l.href} href={l.href} className="h-display border-b border-stone py-4 text-3xl">{l.label}</Link>
          ))}
          <p className="pb-2 pt-8 text-sm text-graphite">Categories</p>
          {categories.map((c) => (<Link key={c.id} href={`/collections/${c.slug}`} className="py-2.5 text-lg">{c.name}</Link>))}
          <Link href="/about" className="mt-6 py-2.5 text-lg">About</Link>
        </nav>
      </div>
    </header>
  );
}
