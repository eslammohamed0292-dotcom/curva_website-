'use client';
import { useEffect, useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';
import { area, inp, publishChanges } from '@/lib/admin';
import ImageUploader from '@/components/admin/ImageUploader';
import { Card, Field, Notice, Toast, Toggle } from '@/components/admin/ui';
import { DEFAULT_SETTINGS } from '@/lib/data';
import type { Settings } from '@/lib/types';

const text = (s: Settings, set: (p: Partial<Settings>) => void, k: keyof Settings, label: string, ph = '', hint = '') => (
  <Field label={label} htmlFor={k} hint={hint}><input id={k} className={inp} placeholder={ph} value={(s[k] as string) ?? ''} onChange={(e) => set({ [k]: e.target.value })} /></Field>
);
const url = (v: string) => !v || /^(https?:\/\/|\/)/.test(v);

export default function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    browserDb().from('settings').select('*').eq('id', 1).maybeSingle().then(({ data, error: e }) => {
      if (e) setError(e.message);
      else setS({ ...DEFAULT_SETTINGS, ...(data ?? {}) });
    });
  }, []);

  if (!s) return error ? <Notice kind="error">{error}</Notice> : <p className="text-graphite">Loading…</p>;

  const set = (p: Partial<Settings>) => setS({ ...s, ...p });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    for (const k of ['instagram', 'tiktok', 'facebook', 'pinterest', 'youtube'] as const)
      if (!url(s![k])) return setError(`The ${k} link must start with https://`);

    if (s!.contact_email && !/^\S+@\S+\.\S+$/.test(s!.contact_email))
      return setError('Enter a valid contact email.');

    setBusy(true);
    const { error: err } = await browserDb().from('settings').upsert({ ...s, id: 1, updated_at: new Date().toISOString() });
    setBusy(false);

    if (err) return setError(err.message);

    await publishChanges();
    setToast('Settings saved. The site is updated.');
  }

  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      <h1 className="h-display text-4xl">Site settings</h1>
      {error && <Notice kind="error">{error}</Notice>}

      <Card title="Homepage hero">
        <div className="space-y-5">
          <Field label="Hero image" hint="A wide, high-quality photo (at least 2000px wide) works best.">
            <ImageUploader single folder="site" value={s.hero_image ? [s.hero_image] : []} onChange={(v) => set({ hero_image: v[0] ?? null })} />
          </Field>
          {text(s, set, 'hero_title', 'Headline')}
          {text(s, set, 'hero_subtitle', 'Subtitle')}
          <div className="grid gap-5 md:grid-cols-2">
            {text(s, set, 'hero_cta_label', 'Button text')}
            {text(s, set, 'hero_cta_href', 'Button link', '/collections/new-arrivals', 'A page on your site, like /shop')}
          </div>
        </div>
      </Card>

      <Card title="Promotional banner">
        <Toggle checked={s.banner_enabled} onChange={(v) => set({ banner_enabled: v })} label="Show the banner on the homepage" />
        <div className="mt-4 space-y-5">
          <Field label="Banner image">
            <ImageUploader single folder="site" value={s.banner_image ? [s.banner_image] : []} onChange={(v) => set({ banner_image: v[0] ?? null })} />
          </Field>
          {text(s, set, 'banner_title', 'Headline')}
          {text(s, set, 'banner_text', 'Text')}
          <div className="grid gap-5 md:grid-cols-2">
            {text(s, set, 'banner_cta_label', 'Button text')}
            {text(s, set, 'banner_cta_href', 'Button link')}
          </div>
        </div>
      </Card>

      <Card title="Announcement bar">
        <Field label="Text above the menu" hint="Leave empty to hide the bar.">
          <input className={inp} value={s.announcement_text} onChange={(e) => set({ announcement_text: e.target.value })} placeholder="Free shipping on orders over EGP 150" />
        </Field>
      </Card>

      <Card title="Brand and contact">
        <div className="grid gap-5 md:grid-cols-2">
          {text(s, set, 'brand_name', 'Brand name')}
          {text(s, set, 'tagline', 'Tagline', '', 'Shown in the footer.')}
          {text(s, set, 'contact_email', 'Contact email', 'hello@yourbrand.com', 'Powers the Enquire button on every product.')}
          {text(s, set, 'whatsapp', 'WhatsApp number (optional)', '+201000000000', 'Adds an Enquire on WhatsApp button.')}

          <Field label="Currency" htmlFor="cur">
            <select id="cur" className={inp} value={s.currency} onChange={(e) => set({ currency: e.target.value })}>
              {['EGP', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'CHF', 'AED', 'SAR', 'TRY', 'JPY'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
      </Card>

      <Card title="Social media">
        <div className="grid gap-5 md:grid-cols-2">
          {text(s, set, 'instagram', 'Instagram', 'https://instagram.com/yourbrand')}
          {text(s, set, 'tiktok', 'TikTok', 'https://tiktok.com/@yourbrand')}
          {text(s, set, 'facebook', 'Facebook')}
          {text(s, set, 'pinterest', 'Pinterest')}
          {text(s, set, 'youtube', 'YouTube')}
        </div>
      </Card>

      <Card title="About page">
        <div className="space-y-5">
          {text(s, set, 'about_title', 'Title')}
          <Field label="Your story" htmlFor="ab" hint="Leave a blank line between paragraphs.">
            <textarea id="ab" rows={8} className={area} value={s.about_body} onChange={(e) => set({ about_body: e.target.value })} />
          </Field>
        </div>
      </Card>

      <div className="sticky bottom-0 -mx-5 flex justify-end border-t border-stone bg-fog/95 px-5 py-4 backdrop-blur md:mx-0 md:px-0">
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
      </div>

      <Toast msg={toast} clear={() => setToast('')} />
    </form>
  );
}
