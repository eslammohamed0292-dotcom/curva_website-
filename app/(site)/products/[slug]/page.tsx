import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductView from '@/components/site/ProductView';
import ProductCard from '@/components/site/ProductCard';
import { getProduct, getProducts, getSettings } from '@/lib/data';
import { abs } from '@/lib/format';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProduct(params.slug);
  if (!p) return {};
  const desc = (p.description ?? `${p.name}.`).slice(0, 160);
  return {
    title: p.name, description: desc, alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: desc, images: p.images[0] ? [abs(p.images[0])] : [] },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const p = await getProduct(params.slug);
  if (!p) notFound();
  const [settings, related] = await Promise.all([getSettings(), p.category_id ? getProducts({ category_id: p.category_id, limit: 5 }) : Promise.resolve([])]);
  const more = related.filter((r) => r.id !== p.id).slice(0, 4);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description ?? undefined,
    image: p.images.map(abs), brand: { '@type': 'Brand', name: settings.brand_name },
    offers: { '@type': 'Offer', priceCurrency: settings.currency, price: p.price, availability: 'https://schema.org/InStock', url: abs(`/products/${p.slug}`) },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="container-x pt-6 text-sm text-graphite">
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        {p.category && <> <span aria-hidden>/</span> <Link href={`/collections/${p.category.slug}`} className="hover:text-ink">{p.category.name}</Link></>}
      </nav>
      <ProductView p={p} settings={settings} />
      {more.length > 0 && (
        <section className="container-x pt-24">
          <h2 className="h-display mb-8 text-3xl md:text-4xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">{more.map((r) => <ProductCard key={r.id} p={r} currency={settings.currency} />)}</div>
        </section>
      )}
    </>
  );
}
