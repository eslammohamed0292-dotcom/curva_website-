'use client';
import { useRef, useState } from 'react';
import Img from './Img';
import { money, sortSizes } from '@/lib/format';
import type { Product, Settings } from '@/lib/types';

function Acc({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-stone py-1">
      <summary className="flex h-14 cursor-pointer list-none items-center justify-between text-[15px] [&::-webkit-details-marker]:hidden">
        {title}<span aria-hidden className="text-xl font-light transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6 text-[15px] leading-relaxed text-graphite">{children}</div>
    </details>
  );
}

export default function ProductView({ p, settings }: { p: Product; settings: Settings }) {
  const [color, setColor] = useState(p.colors[0]?.name ?? '');
  const [size, setSize] = useState('');
  const [slide, setSlide] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const imgs = p.images.length ? p.images : [''];
  const onSale = p.compare_at_price && p.compare_at_price > p.price;
  const sizes = sortSizes(p.sizes);

  const subject = encodeURIComponent(`Enquiry: ${p.name}`);
  const text = `Hello, I would like to know more about ${p.name}${color ? ` in ${color}` : ''}${size ? `, size ${size}` : ''}.`;
  const mail = settings.contact_email ? `mailto:${settings.contact_email}?subject=${subject}&body=${encodeURIComponent(text)}` : '';
  const wa = settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : '';

  return (
    <div className="container-x grid gap-10 pb-8 pt-6 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:pt-10">
      {/* Gallery: swipe carousel on small screens, stacked images on large */}
      <div>
        <div ref={track} onScroll={(e) => { const el = e.currentTarget; setSlide(Math.round(el.scrollLeft / el.clientWidth)); }} className="no-scrollbar -mx-5 flex snap-x snap-mandatory overflow-x-auto md:-mx-8 lg:hidden">
          {imgs.map((src, i) => (<div key={i} className="aspect-[4/5] w-full shrink-0 snap-center bg-fog"><Img src={src} alt={`${p.name}, image ${i + 1}`} eager={i === 0} className="h-full w-full object-cover" /></div>))}
        </div>
        {imgs.length > 1 && (
          <div className="mt-4 flex justify-center gap-2 lg:hidden" aria-hidden>{imgs.map((_, i) => (<span key={i} className={`h-1.5 w-1.5 rounded-full ${i === slide ? 'bg-ink' : 'bg-stone'}`} />))}</div>
        )}
        <div className="hidden grid-cols-2 gap-3 lg:grid">
          {imgs.map((src, i) => (<div key={i} className={`aspect-[4/5] bg-fog ${imgs.length % 2 && i === 0 ? 'col-span-2 !aspect-[8/9]' : ''}`}><Img src={src} alt={`${p.name}, image ${i + 1}`} eager={i < 2} className="h-full w-full object-cover" /></div>))}
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        {p.category && <p className="text-sm text-graphite">{p.category.name}</p>}
        <h1 className="h-display mt-2 text-4xl leading-[1.1] md:text-5xl">{p.name}</h1>
        <p className="mt-4 text-xl">
          {onSale && <span className="mr-3 text-graphite line-through">{money(p.compare_at_price!, settings.currency)}</span>}
          {money(p.price, settings.currency)}
        </p>

        {p.colors.length > 0 && (
          <fieldset className="mt-8">
            <legend className="text-sm">Color: <span className="text-graphite">{color}</span></legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {p.colors.map((c) => (
                <button key={c.name} type="button" title={c.name} aria-label={c.name} aria-pressed={color === c.name} onClick={() => setColor(c.name)}
                  className={`h-9 w-9 rounded-full border border-stone transition-shadow ${color === c.name ? 'shadow-[0_0_0_2px_#fff,0_0_0_3px_#000]' : ''}`} style={{ background: c.hex }} />
              ))}
            </div>
          </fieldset>
        )}
        {sizes.length > 0 && (
          <fieldset className="mt-8">
            <legend className="text-sm">Size{size && <>: <span className="text-graphite">{size}</span></>}</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((s) => (<button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={`h-12 min-w-[56px] border px-4 text-[15px] transition-colors ${size === s ? 'border-ink bg-ink text-paper' : 'border-stone hover:border-ink'}`}>{s}</button>))}
            </div>
          </fieldset>
        )}

        <div className="mt-8 flex flex-col gap-3">
          {mail && <a href={mail} className="btn">Enquire by email</a>}
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost">Enquire on WhatsApp</a>}
          {!mail && !wa && <p className="border border-stone p-4 text-[15px] text-graphite">Contact details for this item are coming soon.</p>}
        </div>

        <div className="mt-10 border-t border-stone">
          {p.description && <Acc title="Description" open><p className="whitespace-pre-line">{p.description}</p></Acc>}
          {(p.details.length > 0 || p.fabric) && (
            <Acc title="Details and fabric">
              {p.fabric && <p className="mb-3 text-ink">{p.fabric}</p>}
              {p.details.length > 0 && <ul className="list-disc space-y-1.5 pl-5">{p.details.map((d, i) => <li key={i}>{d}</li>)}</ul>}
            </Acc>
          )}
          {p.care && <Acc title="Care"><p className="whitespace-pre-line">{p.care}</p></Acc>}
        </div>
      </div>
    </div>
  );
}
