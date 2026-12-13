import Link from 'next/link';
import Img from './Img';
import { money } from '@/lib/format';
import type { Product } from '@/lib/types';

export default function ProductCard({ p, currency, priority = false }: { p: Product; currency: string; priority?: boolean }) {
  const badge = p.is_new ? 'New' : p.is_best_seller ? 'Best seller' : null;
  const onSale = p.compare_at_price && p.compare_at_price > p.price;
  return (
    <Link href={`/products/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-fog">
        <Img src={p.images[0]} alt={p.name} eager={priority} className="absolute inset-0 h-full w-full object-cover" />
        {p.images[1] && <Img src={p.images[1]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />}
        {badge && <span className="absolute left-3 top-3 bg-paper px-2.5 py-1 text-xs tracking-wide">{badge}</span>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[15px] leading-snug">{p.name}</h3>
          {p.colors.length > 1 && (
            <div className="mt-2 flex gap-1.5" aria-label={`${p.colors.length} colors`}>
              {p.colors.slice(0, 5).map((c) => (<span key={c.name} title={c.name} className="h-3 w-3 rounded-full border border-stone" style={{ background: c.hex }} />))}
            </div>
          )}
        </div>
        <p className="shrink-0 text-[15px]">
          {onSale && <span className="mr-2 text-graphite line-through">{money(p.compare_at_price!, currency)}</span>}
          {money(p.price, currency)}
        </p>
      </div>
    </Link>
  );
}
