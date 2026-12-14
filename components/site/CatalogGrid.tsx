'use client';
import { useMemo, useState } from 'react';
import ProductCard from './ProductCard';
import { sortSizes } from '@/lib/format';
import type { Category, Product } from '@/lib/types';

type Sort = 'featured' | 'newest' | 'price-asc' | 'price-desc';

export default function CatalogGrid({ products, categories = [], currency, initialQuery = '' }: { products: Product[]; categories?: Category[]; currency: string; initialQuery?: string }) {
  const [sort, setSort] = useState<Sort>('featured');
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [cat, setCat] = useState<string>('');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [q, setQ] = useState(initialQuery);
  const [open, setOpen] = useState(false);

  const allSizes = useMemo(() => sortSizes(Array.from(new Set(products.flatMap((p) => p.sizes)))), [products]);
  const allColors = useMemo(() => {
    const m = new Map<string, string>();
    products.forEach((p) => p.colors.forEach((c) => { if (!m.has(c.name.toLowerCase())) m.set(c.name.toLowerCase(), c.hex); }));
    return Array.from(m, ([name, hex]) => ({ name, hex }));
  }, [products]);

  const list = useMemo(() => {
    const lo = min === '' ? -Infinity : Number(min), hi = max === '' ? Infinity : Number(max);
    const term = q.trim().toLowerCase();
    const out = products.filter((p) =>
      (!sizes.length || sizes.some((s) => p.sizes.includes(s))) &&
      (!colors.length || p.colors.some((c) => colors.includes(c.name.toLowerCase()))) &&
      (!cat || p.category?.slug === cat) && p.price >= lo && p.price <= hi &&
      (!term || `${p.name} ${p.description ?? ''} ${p.category?.name ?? ''}`.toLowerCase().includes(term)));
    if (sort === 'price-asc') out.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') out.sort((a, b) => b.price - a.price);
    if (sort === 'newest') out.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    return out;
  }, [products, sizes, colors, cat, min, max, q, sort]);

  const active = sizes.length + colors.length + (cat ? 1 : 0) + (min || max ? 1 : 0) + (q ? 1 : 0);
  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const clear = () => { setSizes([]); setColors([]); setCat(''); setMin(''); setMax(''); setQ(''); };

  const panel = (
    <div className="space-y-8">
      <div>
        <label htmlFor="f-q" className="text-sm text-graphite">Search</label>
        <input id="f-q" value={q} onChange={(e) => setQ(e.target.value)} className="mt-2 h-11 w-full border border-stone bg-paper px-3 text-[15px] outline-none focus:border-ink" placeholder="Name or keyword" />
      </div>
      {categories.length > 0 && (
        <fieldset>
          <legend className="text-sm text-graphite">Category</legend>
          <div className="mt-2 space-y-1">
            {[{ slug: '', name: 'All' }, ...categories].map((c) => (
              <label key={c.slug} className="flex cursor-pointer items-center gap-3 py-1.5 text-[15px]">
                <input type="radio" name="cat" checked={cat === c.slug} onChange={() => setCat(c.slug)} className="h-4 w-4 accent-black" />{c.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {allSizes.length > 0 && (
        <fieldset>
          <legend className="text-sm text-graphite">Size</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {allSizes.map((s) => (
              <button type="button" key={s} aria-pressed={sizes.includes(s)} onClick={() => toggle(sizes, setSizes, s)} className={`h-10 min-w-[48px] border px-3 text-sm transition-colors ${sizes.includes(s) ? 'border-ink bg-ink text-paper' : 'border-stone hover:border-ink'}`}>{s}</button>
            ))}
          </div>
        </fieldset>
      )}
      {allColors.length > 0 && (
        <fieldset>
          <legend className="text-sm text-graphite">Color</legend>
          <div className="mt-2 flex flex-wrap gap-2.5">
            {allColors.map((c) => (
              <button type="button" key={c.name} title={c.name} aria-label={c.name} aria-pressed={colors.includes(c.name)} onClick={() => toggle(colors, setColors, c.name)}
                className={`h-8 w-8 rounded-full border transition-shadow ${colors.includes(c.name) ? 'shadow-[0_0_0_2px_#fff,0_0_0_3px_#000]' : ''} border-stone`} style={{ background: c.hex }} />
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="text-sm text-graphite">Price</legend>
        <div className="mt-2 flex items-center gap-2">
          <input aria-label="Minimum price" inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d.]/g, ''))} placeholder="Min" className="h-11 w-full border border-stone bg-paper px-3 text-[15px] outline-none focus:border-ink" />
          <span className="text-graphite">to</span>
          <input aria-label="Maximum price" inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value.replace(/[^\d.]/g, ''))} placeholder="Max" className="h-11 w-full border border-stone bg-paper px-3 text-[15px] outline-none focus:border-ink" />
        </div>
      </fieldset>
      {active > 0 && <button type="button" onClick={clear} className="link-u text-sm">Clear all filters</button>}
    </div>
  );

  return (
    <div className="container-x">
      <div className="flex items-center justify-between border-y border-stone py-3">
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => setOpen(true)} className="flex h-10 items-center gap-2 text-[15px] lg:hidden">Filters{active > 0 && <span className="grid h-5 min-w-5 place-items-center bg-ink px-1 text-xs text-paper">{active}</span>}</button>
          <p className="text-[15px] text-graphite" aria-live="polite">{list.length} {list.length === 1 ? 'product' : 'products'}</p>
        </div>
        <label className="flex items-center gap-2 text-[15px]">
          <span className="text-graphite">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 border-0 bg-transparent pr-1 outline-none">
            <option value="featured">Featured</option><option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
          </select>
        </label>
      </div>
      <div className="grid gap-12 pt-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-24">{panel}</div></aside>
        <div>
          {list.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
              {list.map((p, i) => <ProductCard key={p.id} p={p} currency={currency} priority={i < 4} />)}
            </div>
          ) : (
            <div className="py-24 text-center">
              <p className="h-display text-3xl">{products.length ? 'Nothing matches those filters' : 'Products are coming soon'}</p>
              {products.length > 0 && <button type="button" onClick={clear} className="btn-ghost mt-8">Clear filters</button>}
            </div>
          )}
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button className="absolute inset-0 bg-ink/40" aria-label="Close filters" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-paper">
            <div className="flex h-16 items-center justify-between border-b border-stone px-5"><p className="h-display text-xl">Filters</p><button onClick={() => setOpen(false)} className="h-11 px-2 text-[15px]">Close</button></div>
            <div className="flex-1 overflow-y-auto p-5">{panel}</div>
            <div className="border-t border-stone p-5"><button className="btn w-full" onClick={() => setOpen(false)}>Show {list.length} {list.length === 1 ? 'product' : 'products'}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
