'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';
import { inp, publishChanges } from '@/lib/admin';
import { money } from '@/lib/format';
import { Notice, Toast } from '@/components/admin/ui';
import type { Product } from '@/lib/types';

type Flag = 'is_new' | 'is_best_seller' | 'show_on_home' | 'is_published';
const FLAGS: { k: Flag; label: string }[] = [
  { k: 'is_published', label: 'Live' }, { k: 'is_new', label: 'New' }, { k: 'is_best_seller', label: 'Best seller' }, { k: 'show_on_home', label: 'Homepage' },
];

export default function Products() {
  const [items, setItems] = useState<Product[] | null>(null);
  const [q, setQ] = useState(''); const [error, setError] = useState(''); const [toast, setToast] = useState('');
  const [del, setDel] = useState<string | null>(null);
  const clear = useCallback(() => setToast(''), []);
  const load = useCallback(async () => {
    const { data, error: e } = await browserDb().from('products').select('*, category:categories(id,name,slug)').order('created_at', { ascending: false });
    if (e) setError(e.message); else setItems(data as Product[]);
  }, []);
  useEffect(() => { load(); }, [load]);
  const shown = useMemo(() => (items ?? []).filter((p) => `${p.name} ${p.category?.name ?? ''}`.toLowerCase().includes(q.toLowerCase())), [items, q]);

  async function flip(p: Product, k: Flag) {
    const { error: e } = await browserDb().from('products').update({ [k]: !p[k] }).eq('id', p.id);
    if (e) { setError(e.message); return; }
    setItems((l) => l!.map((x) => (x.id === p.id ? { ...x, [k]: !p[k] } : x))); publishChanges();
  }
  async function remove(p: Product) {
    const db = browserDb();
    const paths = p.images.map((u) => u.split('/product-images/')[1]).filter(Boolean);
    if (paths.length) await db.storage.from('product-images').remove(paths);
    const { error: e } = await db.from('products').delete().eq('id', p.id);
    if (e) { setError(e.message); return; }
    setItems((l) => l!.filter((x) => x.id !== p.id)); setDel(null); setToast('Product deleted'); publishChanges();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="h-display text-4xl">Products</h1>
        <Link href="/admin/products/new" className="btn">Add a product</Link>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className={`${inp} max-w-sm bg-paper`} />
      {items && !items.length && (
        <div className="border border-stone bg-paper p-10 text-center"><p className="h-display text-2xl">No products yet</p><p className="mt-2 text-graphite">Add your first product with photos, sizes, colors and a price.</p><Link href="/admin/products/new" className="btn mt-6">Add a product</Link></div>
      )}
      <ul className="space-y-3">
        {shown.map((p) => (
          <li key={p.id} className="border border-stone bg-paper p-3 md:p-4">
            <div className="flex gap-4">
              <div className="h-24 w-[77px] shrink-0 bg-fog">{p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-x-4">
                  <Link href={`/admin/products/${p.id}`} className="text-[17px] hover:underline">{p.name}</Link>
                  <p>{money(p.price)}</p>
                </div>
                <p className="mt-1 text-sm text-graphite">{p.category?.name ?? 'No category'}{p.is_sample && ' · Sample'}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {FLAGS.map((f) => (<button key={f.k} aria-pressed={p[f.k]} onClick={() => flip(p, f.k)} className={`h-9 border px-3 text-sm transition-colors ${p[f.k] ? 'border-ink bg-ink text-paper' : 'border-stone text-graphite hover:border-ink'}`}>{f.label}</button>))}
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-end gap-5 border-t border-stone pt-3 text-[15px]">
              <a href={`/products/${p.slug}`} target="_blank" rel="noopener noreferrer" className="link-u">View</a>
              <Link href={`/admin/products/${p.id}`} className="link-u">Edit</Link>
              {del === p.id ? (<span className="flex items-center gap-3">Delete for good? <button onClick={() => remove(p)} className="text-danger underline">Delete</button><button onClick={() => setDel(null)} className="underline">Cancel</button></span>)
                : <button onClick={() => setDel(p.id)} className="text-danger">Delete</button>}
            </div>
          </li>
        ))}
      </ul>
      {items && items.length > 0 && !shown.length && <p className="text-graphite">No products match “{q}”.</p>}
      <Toast msg={toast} clear={clear} />
    </div>
  );
}
