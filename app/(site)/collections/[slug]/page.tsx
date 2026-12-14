import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CatalogGrid from '@/components/site/CatalogGrid';
import { getCategories, getProducts, getSettings } from '@/lib/data';

export const revalidate = 60;

const VIRTUAL: Record<string, { name: string; description: string; filter: { is_new?: boolean; is_best_seller?: boolean } }> = {
  'new-arrivals': { name: 'New arrivals', description: 'The latest pieces, just added.', filter: { is_new: true } },
  'best-sellers': { name: 'Best sellers', description: 'The pieces our customers wear most.', filter: { is_best_seller: true } },
};

async function load(slug: string) {
  if (VIRTUAL[slug]) return { title: VIRTUAL[slug].name, description: VIRTUAL[slug].description, filter: VIRTUAL[slug].filter, category: null };
  const cat = (await getCategories()).find((c) => c.slug === slug);
  if (!cat) return null;
  return { title: cat.name, description: cat.description ?? '', filter: { category_id: cat.id }, category: cat };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = await load(params.slug);
  if (!c) return {};
  return { title: c.title, description: c.description || `Shop ${c.title}.`, alternates: { canonical: `/collections/${params.slug}` } };
}

export default async function Collection({ params }: { params: { slug: string } }) {
  const c = await load(params.slug);
  if (!c) notFound();
  const [settings, products] = await Promise.all([getSettings(), getProducts(c.filter)]);
  return (
    <>
      <header className="container-x pb-10 pt-14 md:pt-20">
        <h1 className="h-display text-5xl md:text-7xl">{c.title}</h1>
        {c.description && <p className="mt-4 max-w-lg text-lg text-graphite">{c.description}</p>}
      </header>
      <CatalogGrid products={products} currency={settings.currency} />
    </>
  );
}
