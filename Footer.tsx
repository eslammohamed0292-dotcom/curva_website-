import Link from 'next/link';
import Logo from './Logo';
import type { Category, Settings } from '@/lib/types';

const SOCIALS: { key: keyof Settings; label: string }[] = [
  { key: 'instagram', label: 'Instagram' }, { key: 'tiktok', label: 'TikTok' }, { key: 'facebook', label: 'Facebook' },
  { key: 'pinterest', label: 'Pinterest' }, { key: 'youtube', label: 'YouTube' },
];
export default function Footer({ categories, settings }: { categories: Category[]; settings: Settings }) {
  const socials = SOCIALS.filter((s) => settings[s.key]);
  return (
    <footer className="mt-32 bg-ink text-paper on-dark">
      <div className="container-x grid gap-14 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo className="h-5 w-auto" />
          <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-stone">{settings.tagline}</p>
        </div>
        <div>
          <h2 className="text-sm text-stone">Shop</h2>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            <li><Link href="/collections/new-arrivals" className="hover:text-stone">New arrivals</Link></li>
            <li><Link href="/collections/best-sellers" className="hover:text-stone">Best sellers</Link></li>
            {categories.map((c) => (<li key={c.id}><Link href={`/collections/${c.slug}`} className="hover:text-stone">{c.name}</Link></li>))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm text-stone">Brand</h2>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            <li><Link href="/about" className="hover:text-stone">About</Link></li>
            <li><Link href="/shop" className="hover:text-stone">All products</Link></li>
            {settings.contact_email && <li><a href={`mailto:${settings.contact_email}`} className="hover:text-stone">Contact</a></li>}
          </ul>
        </div>
        <div>
          <h2 className="text-sm text-stone">Follow</h2>
          {socials.length ? (
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {socials.map((s) => (<li key={s.key}><a href={settings[s.key] as string} target="_blank" rel="noopener noreferrer" className="hover:text-stone">{s.label}</a></li>))}
            </ul>
          ) : <p className="mt-4 text-[15px] text-stone">Social links appear here once you add them in the dashboard.</p>}
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="container-x py-6 text-sm text-stone">© {new Date().getFullYear()} {settings.brand_name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
