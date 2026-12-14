import type { Metadata } from 'next';
import CatalogGrid from '@/components/site/CatalogGrid';
import { getCategories, getProducts, getSettings } from '@/lib/data';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Shop all', description: 'Browse every piece in the collection.' };

export default async function Shop({ searchParams }: { searchParams: { q?: string } }) {
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  return (
    <>
      <header className="container-x pb-10 pt-14 md:pt-20">
        <h1 className="h-display text-5xl md:text-7xl">Shop all</h1>
      </header>
      <CatalogGrid products={products} categories={categories} currency={settings.currency} initialQuery={searchParams.q ?? ''} />
    </>
  );
}
