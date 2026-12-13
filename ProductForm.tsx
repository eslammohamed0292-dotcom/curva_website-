'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import ImageUploader from './ImageUploader';
import { Card, Field, Notice, Toggle } from './ui';
import { browserDb } from '@/lib/supabase/browser';
import { area, inp, publishChanges } from '@/lib/admin';
import { slugify, sortSizes } from '@/lib/format';
import type { Category, ColorOpt, Product } from '@/lib/types';

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter(); const edit = !!product;
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? ''); const [slugTouched, setSlugTouched] = useState(edit);
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [compare, setCompare] = useState(product?.compare_at_price ? String(product.compare_at_price) : '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [fabric, setFabric] = useState(product?.fabric ?? '');
  const [details, setDetails] = useState((product?.details ?? []).join('\n'));
  const [care, setCare] = useState(product?.care ?? '');
  const [sizes, setSizes] = useState<string[]>(product?.sizes ?? ['S', 'M', 'L', 'XL', 'XXL']);
  const [customSize, setCustomSize] = useState('');
  const [colors, setColors] = useState<ColorOpt[]>(product?.colors ?? []);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [isNew, setIsNew] = useState(product?.is_new ?? false);
  const [best, setBest] = useState(product?.is_best_seller ?? false);
  const [home, setHome] = useState(product?.show_on_home ?? true);
  const [live, setLive] = useState(product?.is_published ?? true);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);

  useEffect(() => { browserDb().from('categories').select('*').order('sort_order').then(({ data }) => setCats((data ?? []) as Category[])); }, []);
  useEffect(() => { if (!slugTouched) setSlug(slugify(name)); }, [name, slugTouched]);

  const toggleSize = (s: string) => setSizes((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));
  const addSize = () => { const s = customSize.trim().toUpperCase(); if (s && !sizes.includes(s)) setSizes([...sizes, s]); setCustomSize(''); };

  async function save(e: React.FormEvent) {
    e.preventDefault(); setError('');
    const p = Number(price), cmp = compare ? Number(compare) : null;
    if (!name.trim()) return setError('Enter a product name.');
    if (!slug) return setError('Enter a web address for this product.');
    if (price === '' || Number.isNaN(p) || p < 0) return setError('Enter a valid price, for example 89 or 89.50.');
    if (cmp !== null && (Number.isNaN(cmp) || cmp <= p)) return setError('The original price must be higher than the current price, or left empty.');
    if (colors.some((c) => !c.name.trim())) return setError('Give every color a name, or remove it.');
    setBusy(true);
    const row = {
      name: name.trim(), slug, category_id: categoryId || null, price: p, compare_at_price: cmp,
      description: description.trim() || null, fabric: fabric.trim() || null, care: care.trim() || null,
      details: details.split('\n').map((d) => d.trim()).filter(Boolean), sizes: sortSizes(sizes),
      colors: colors.map((c) => ({ name: c.name.trim(), hex: c.hex })), images,
      is_new: isNew, is_best_seller: best, show_on_home: home, is_published: live,
    };
    const db = browserDb();
    const { error: err } = edit ? await db.from('products').update(row).eq('id', product!.id) : await db.from('products').insert(row);
    if (err) {
      setBusy(false);
      return setError(err.code === '23505' ? 'Another product already uses this web address. Change the address field below the name.' : err.message);
    }
    await publishChanges(); router.push('/admin/products'); router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-display text-4xl">{edit ? 'Edit product' : 'New product'}</h1>
        <Link href="/admin/products" className="link-u text-[15px]">Back to products</Link>
      </div>
      {error && <Notice kind="error">{error}</Notice>}

      <Card title="Basics">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2"><Field label="Product name" htmlFor="name"><input id="name" className={inp} value={name} onChange={(e) => setName(e.target.value)} placeholder="Heavyweight Hoodie" /></Field></div>
          <Field label="Web address" htmlFor="slug" hint={`Shown as /products/${slug || '…'}`}><input id="slug" className={inp} value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} /></Field>
          <Field label="Category" htmlFor="cat">
            <select id="cat" className={inp} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">No category</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Price" htmlFor="price"><input id="price" inputMode="decimal" className={inp} value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ''))} placeholder="89.00" /></Field>
          <Field label="Original price (optional)" htmlFor="cmp" hint="Fill this in to show a crossed-out price."><input id="cmp" inputMode="decimal" className={inp} value={compare} onChange={(e) => setCompare(e.target.value.replace(/[^\d.]/g, ''))} /></Field>
        </div>
      </Card>

      <Card title="Photos"><ImageUploader value={images} onChange={setImages} /><p className="mt-3 text-sm text-graphite">The first photo is the main image. The second appears when someone hovers over the product. Portrait photos (4:5) look best.</p></Card>

      <Card title="Description">
        <div className="space-y-5">
          <Field label="Description" htmlFor="desc"><textarea id="desc" rows={5} className={area} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <Field label="Fabric" htmlFor="fab"><input id="fab" className={inp} value={fabric} onChange={(e) => setFabric(e.target.value)} placeholder="100% organic cotton, 450 gsm" /></Field>
          <Field label="Details" htmlFor="det" hint="One detail per line. Each becomes a bullet point."><textarea id="det" rows={4} className={area} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={'Relaxed fit\nDropped shoulders\nMade in Portugal'} /></Field>
          <Field label="Care instructions" htmlFor="care"><textarea id="care" rows={2} className={area} value={care} onChange={(e) => setCare(e.target.value)} /></Field>
        </div>
      </Card>

      <Card title="Sizes">
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set([...PRESET_SIZES, ...sizes])).map((s) => (<button type="button" key={s} aria-pressed={sizes.includes(s)} onClick={() => toggleSize(s)} className={`h-11 min-w-[56px] border px-4 text-[15px] ${sizes.includes(s) ? 'border-ink bg-ink text-paper' : 'border-stone text-graphite hover:border-ink'}`}>{s}</button>))}
        </div>
        <div className="mt-4 flex max-w-xs gap-2">
          <input aria-label="Custom size" value={customSize} onChange={(e) => setCustomSize(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSize(); } }} className={inp} placeholder="Add a size, e.g. 3XL or 32" />
          <button type="button" onClick={addSize} className="btn-ghost h-11 px-5">Add</button>
        </div>
      </Card>

      <Card title="Colors">
        <ul className="space-y-3">
          {colors.map((c, i) => (
            <li key={i} className="flex items-center gap-3">
              <input type="color" aria-label="Color swatch" value={c.hex} onChange={(e) => setColors(colors.map((x, k) => (k === i ? { ...x, hex: e.target.value } : x)))} className="h-11 w-14 cursor-pointer border border-stone bg-paper p-1" />
              <input aria-label="Color name" value={c.name} onChange={(e) => setColors(colors.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} className={inp} placeholder="Color name, e.g. Black" />
              <button type="button" onClick={() => setColors(colors.filter((_, k) => k !== i))} className="h-11 px-2 text-danger">Remove</button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setColors([...colors, { name: '', hex: '#000000' }])} className="btn-ghost mt-4 h-11">Add a color</button>
      </Card>

      <Card title="Visibility">
        <Toggle checked={live} onChange={setLive} label="Live on the website" hint="Turn off to keep this product as a draft." />
        <Toggle checked={isNew} onChange={setIsNew} label="New arrival" hint="Appears in New arrivals." />
        <Toggle checked={best} onChange={setBest} label="Best seller" hint="Appears in Best sellers." />
        <Toggle checked={home} onChange={setHome} label="Show on homepage" hint="Shown in the homepage rows for New arrivals, Best sellers or Featured." />
      </Card>

      <div className="sticky bottom-0 -mx-5 flex items-center justify-end gap-3 border-t border-stone bg-fog/95 px-5 py-4 backdrop-blur md:mx-0 md:px-0">
        <Link href="/admin/products" className="btn-ghost">Cancel</Link>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : edit ? 'Save changes' : 'Add product'}</button>
      </div>
    </form>
  );
}
