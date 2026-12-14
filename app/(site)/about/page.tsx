import type { Metadata } from 'next';
import { getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'About' };

export default async function About() {
  const s = await getSettings();
  const paras = s.about_body.split(/\n{2,}/).filter(Boolean);
  return (
    <article className="container-x max-w-3xl pb-8 pt-14 md:pt-24">
      <h1 className="h-display text-5xl md:text-7xl">{s.about_title}</h1>
      <div className="mt-10 space-y-6 text-lg leading-relaxed">{paras.map((t, i) => <p key={i}>{t}</p>)}</div>
      {s.contact_email && <p className="mt-12 text-lg">Questions? <a className="link-u" href={`mailto:${s.contact_email}`}>{s.contact_email}</a></p>}
    </article>
  );
}
