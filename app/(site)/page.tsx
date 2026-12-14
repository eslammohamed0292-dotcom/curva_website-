import Link from 'next/link';
import Img from '@/components/site/Img';
import ProductCard from '@/components/site/ProductCard';
import { getCategories, getProducts, getSettings } from '@/lib/data';
import type { Product } from '@/lib/types';

export const revalidate = 60;

function Row({ title, href, items, currency }: { title: string; href?: string; items: Product[]; currency: string }) {
  if (!items.length) return null;
  return (
    <section className="container-x pt-24 md:pt-32">
      <div className="mb-8 flex items-end justify-between">
        <h2 className="h-display text-3xl md:text-4xl">{title}</h2>
        {href && <Link href={href} className="link-u pb-1 text-[15px]">View all</Link>}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {items.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} currency={currency} />)}
      </div>
    </section>
  );
}

export default async function Home() {
  const [settings, categories, home] = await Promise.all([getSettings(), getCategories(), getProducts({ show_on_home: true })]);
  const tiles = categories.filter((c) => c.show_on_home);
  const fresh = home.filter((p) => p.is_new);
  const best = home.filter((p) => p.is_best_seller);
  const featured = home.filter((p) => !p.is_new && !p.is_best_seller);
  return (
    <>
      {/* Hero sits under the sticky header (-mt-16) */}
      <section className="on-dark relative -mt-16 h-[100svh] min-h-[560px] overflow-hidden bg-ink text-paper">
        {settings.hero_image && <Img src={settings.hero_image} alt="" eager className="absolute inset-0 h-full w-full animate-heroIn object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/60" />
        <div className="container-x relative flex h-full flex-col justify-end pb-14 md:pb-20">
          <div className="max-w-2xl animate-rise">
            <h1 className="h-display text-5xl leading-[1.02] md:text-7xl">{settings.hero_title}</h1>
            <p className="mt-5 max-w-md text-lg text-white/85">{settings.hero_subtitle}</p>
            {settings.hero_cta_label && <Link href={settings.hero_cta_href || '/shop'} className="mt-9 inline-flex h-12 items-center border border-paper bg-paper px-9 text-sm tracking-wide text-ink transition-colors hover:bg-transparent hover:text-paper">{settings.hero_cta_label}</Link>}
          </div>
        </div>
      </section>

      {tiles.length > 0 && (
        <section className="container-x pt-24 md:pt-32" aria-labelledby="collections">
          <h2 id="collections" className="h-display mb-8 text-3xl md:text-4xl">Collections</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
            {tiles.map((c, i) => (
              <Link key={c.id} href={`/collections/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-fog">
                <Img src={c.image_url} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" eager={i < 3} />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-4 pt-16 text-paper md:p-6">
                  <p className="h-display text-2xl md:text-3xl">{c.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Row title="New arrivals" href="/collections/new-arrivals" items={fresh} currency={settings.currency} />

      {settings.banner_enabled && settings.banner_title && (
        <section className="container-x pt-24 md:pt-32">
          <div className="on-dark relative grid min-h-[420px] overflow-hidden bg-ink text-paper md:min-h-[520px]">
            {settings.banner_image && <Img src={settings.banner_image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/0" />
            <div className="relative flex max-w-xl flex-col justify-end p-8 md:p-14">
              <h2 className="h-display text-4xl md:text-6xl">{settings.banner_title}</h2>
              {settings.banner_text && <p className="mt-4 text-lg text-white/85">{settings.banner_text}</p>}
              {settings.banner_cta_label && <Link href={settings.banner_cta_href || '/shop'} className="mt-8 inline-flex h-12 w-fit items-center border border-paper px-9 text-sm tracking-wide transition-colors hover:bg-paper hover:text-ink">{settings.banner_cta_label}</Link>}
            </div>
          </div>
        </section>
      )}

      <Row title="Best sellers" href="/collections/best-sellers" items={best} currency={settings.currency} />
      <Row title="Featured" href="/shop" items={featured} currency={settings.currency} />

      {!home.length && (
        <section className="container-x pt-24 text-center md:pt-32">
          <p className="h-display text-3xl">New pieces are on the way</p>
          <Link href="/shop" className="btn mt-8">Browse the catalog</Link>
        </section>
      )}
    </>
  );
}
