'use client';
import { useCallback, useEffect, useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';
import { area, inp, publishChanges } from '@/lib/admin';
import { slugify } from '@/lib/format';
import ImageUploader from '@/components/admin/ImageUploader';
import { Card, Field, Notice, Toast, Toggle } from '@/components/admin/ui';
import type { Category } from '@/lib/types';

const RESERVED = ['new-arrivals', 'best-sellers'];
type Draft = Partial<Category> & { name: string };

function Editor({ cat, onSaved, onCancel, onError }: { cat: Draft; onSaved: () => void; onCancel: () => void; onError: (m: string) => void }) {
  const [c, setC] = useState<Draft>(cat); const [touched, setTouched] = useState(!!cat.id); const [busy, setBusy] = useState(false);
  const set = (p: Partial<Draft>) => setC((x) => ({ ...x, ...p }));
  async function save() {
    onError('');
    const slug = c.slug || slugify(c.name);
    if (!c.name.trim()) return onError('Enter a category name.');
    if (!slug || RESERVED.includes(slug)) return onError('Choose a different web address. “new-arrivals” and “best-sellers” are used by the site.');
    setBusy(true);
    const row = { name: c.name.trim(), slug, description: c.description?.trim() || null, image_url: c.image_url || null, sort_order: Number(c.sort_order) || 0, show_on_home: c.show_on_home ?? true, show_in_menu: c.show_in_menu ?? true };
    const db = browserDb();
    const { error } = c.id ? await db.from('categories').update(row).eq('id', c.id) : await db.from('categories').insert(row);
    setBusy(false);
    if (error) return onError(error.code === '23505' ? 'Another category already uses this web address.' : error.message);
    await publishChanges(); onSaved();
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Name" htmlFor="n"><input id="n" className={inp} value={c.name} onChange={(e) => { set({ name: e.target.value }); if (!touched) set({ slug: slugify(e.target.value) }); }} /></Field>
        <Field label="Web address" htmlFor="s" hint={`/collections/${c.slug || '…'}`}><input id="s" className={inp} value={c.slug ?? ''} onChange={(e) => { setTouched(true); set({ slug: slugify(e.target.value) }); }} /></Field>
        <div className="md:col-span-2"><Field label="Short description" htmlFor="d"><textarea id="d" rows={2} className={area} value={c.description ?? ''} onChange={(e) => set({ description: e.target.value })} /></Field></div>
        <Field label="Display order" htmlFor="o" hint="Lower numbers appear first."><input id="o" inputMode="numeric" className={inp} value={c.sort_order ?? 0} onChange={(e) => set({ sort_order: Number(e.target.value.replace(/\D/g, '')) })} /></Field>
      </div>
      <Field label="Photo for the homepage tile"><ImageUploader single folder="categories" value={c.image_url ? [c.image_url] : []} onChange={(v) => set({ image_url: v[0] ?? null })} /></Field>
      <div><Toggle checked={c.show_on_home ?? true} onChange={(v) => set({ show_on_home: v })} label="Show on homepage" /><Toggle checked={c.show_in_menu ?? true} onChange={(v) => set({ show_in_menu: v })} label="Show in menu and footer" /></div>
      <div className="flex gap-3"><button onClick={save} disabled={busy} className="btn">{busy ? 'Saving…' : 'Save category'}</button><button onClick={onCancel} className="btn-ghost">Cancel</button></div>
    </div>
  );
}

export default function Categories() {
  const [list, setList] = useState<Category[] | null>(null); const [edit, setEdit] = useState<string | 'new' | null>(null);
  const [error, setError] = useState(''); const [toast, setToast] = useState(''); const [del, setDel] = useState<string | null>(null);
  const clear = useCallback(() => setToast(''), []);
  const load = useCallback(async () => { const { data, error: e } = await browserDb().from('categories').select('*').order('sort_order').order('name'); if (e) setError(e.message); else setList(data as Category[]); }, []);
  useEffect(() => { load(); }, [load]);
  async function remove(c: Category) {
    const { error: e } = await browserDb().from('categories').delete().eq('id', c.id);
    if (e) return setError(e.message);
    setDel(null); setToast('Category deleted'); await publishChanges(); load();
  }
  const done = () => { setEdit(null); setError(''); setToast('Saved'); load(); };
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="h-display text-4xl">Categories</h1>{edit !== 'new' && <button className="btn" onClick={() => { setEdit('new'); setError(''); }}>New category</button>}</div>
      <p className="max-w-xl text-[15px] text-graphite">Categories group your products and appear as collections on the site. New arrivals and Best sellers are created automatically from your product settings.</p>
      {error && <Notice kind="error">{error}</Notice>}
      {edit === 'new' && <Card title="New category"><Editor cat={{ name: '', sort_order: (list?.length ?? 0) + 1 }} onSaved={done} onCancel={() => setEdit(null)} onError={setError} /></Card>}
      <ul className="space-y-3">
        {list?.map((c) => (
          <li key={c.id} className="border border-stone bg-paper p-4 md:p-5">
            {edit === c.id ? <Editor cat={c} onSaved={done} onCancel={() => setEdit(null)} onError={setError} /> : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-[17px]">{c.name}</p><p className="text-sm text-graphite">/collections/{c.slug}{!c.show_on_home && ' · Hidden on homepage'}{!c.show_in_menu && ' · Hidden in menu'}</p></div>
                <div className="flex items-center gap-5 text-[15px]">
                  <button className="link-u" onClick={() => { setEdit(c.id); setError(''); }}>Edit</button>
                  {del === c.id ? <span className="flex gap-3">Products stay, uncategorized. <button className="text-danger underline" onClick={() => remove(c)}>Delete</button><button className="underline" onClick={() => setDel(null)}>Cancel</button></span> : <button className="text-danger" onClick={() => setDel(c.id)}>Delete</button>}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      <Toast msg={toast} clear={clear} />
    </div>
  );
}
