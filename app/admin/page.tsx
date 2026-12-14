'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';
import { publishChanges } from '@/lib/admin';
import { Card, Notice, Toast } from '@/components/admin/ui';

type Stats = { total: number; live: number; fresh: number; best: number; sample: number; email: string };

export default function Dashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [toast, setToast] = useState(''); const [error, setError] = useState(''); const [confirm, setConfirm] = useState(false);
  const clear = useCallback(() => setToast(''), []);
  const load = useCallback(async () => {
    const db = browserDb();
    const c = async (f: (q: any) => any) => (await f(db.from('products').select('id', { count: 'exact', head: true }))).count ?? 0; // eslint-disable-line @typescript-eslint/no-explicit-any
    const [total, live, fresh, best, sample, settings] = await Promise.all([
      c((q) => q), c((q) => q.eq('is_published', true)), c((q) => q.eq('is_new', true)), c((q) => q.eq('is_best_seller', true)), c((q) => q.eq('is_sample', true)),
      db.from('settings').select('contact_email').eq('id', 1).maybeSingle(),
    ]);
    setS({ total, live, fresh, best, sample, email: settings.data?.contact_email ?? '' });
  }, []);
  useEffect(() => { load(); }, [load]);

  async function removeSamples() {
    const db = browserDb(); setError('');
    const r = await Promise.all([
      db.from('products').delete().eq('is_sample', true),
      db.from('categories').update({ image_url: null }).like('image_url', '/samples/%'),
      db.from('settings').update({ hero_image: null }).like('hero_image', '/samples/%'),
      db.from('settings').update({ banner_image: null }).like('banner_image', '/samples/%'),
    ]);
    const err = r.find((x) => x.error);
    if (err?.error) { setError(err.error.message); return; }
    await publishChanges(); setConfirm(false); setToast('Sample content removed'); load();
  }

  return (
    <div className="space-y-6">
      <h1 className="h-display text-4xl">Dashboard</h1>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['Products', s?.total], ['Live on site', s?.live], ['New arrivals', s?.fresh], ['Best sellers', s?.best]].map(([l, v]) => (
          <div key={l as string} className="border border-stone bg-paper p-5"><p className="text-sm text-graphite">{l}</p><p className="h-display mt-2 text-4xl">{v ?? '–'}</p></div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/products/new" className="btn">Add a product</Link>
        <Link href="/admin/products" className="btn-ghost">Manage products</Link>
        <Link href="/admin/categories" className="btn-ghost">Categories</Link>
      </div>

      {s && s.sample > 0 && (
        <Card title="Sample content">
          <p className="max-w-xl text-[15px] text-graphite">Your site is showing {s.sample} sample {s.sample === 1 ? 'product' : 'products'} and placeholder images so you can preview the design. Remove them when you are ready to add your own. Your categories and settings are kept.</p>
          {!confirm ? <button onClick={() => setConfirm(true)} className="btn-ghost mt-5">Remove sample content</button> : (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="text-[15px]">Remove all sample products and images?</p>
              <button onClick={removeSamples} className="btn">Yes, remove</button>
              <button onClick={() => setConfirm(false)} className="btn-ghost">Cancel</button>
            </div>
          )}
        </Card>
      )}
      <Card title="Getting ready to launch">
        <ol className="space-y-3 text-[15px]">
          <li>1. Upload a hero image and write your headline in <Link className="link-u" href="/admin/settings">Site settings</Link>.</li>
          <li>2. {s && !s.email ? <>Add a contact email in <Link className="link-u" href="/admin/settings">Site settings</Link> so the Enquire button appears on every product.</> : 'Contact email is set, so the Enquire button is live.'}</li>
          <li>3. Add a photo to each <Link className="link-u" href="/admin/categories">category</Link>. These appear as homepage tiles.</li>
          <li>4. <Link className="link-u" href="/admin/products/new">Add your products</Link> with photos, prices, sizes and colors.</li>
        </ol>
      </Card>
      <Toast msg={toast} clear={clear} />
    </div>
  );
}
