import type { MetadataRoute } from 'next';
import { getCategories, getProducts } from '@/lib/data';
import { siteUrl } from '@/lib/format';
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, products] = await Promise.all([getCategories(), getProducts()]);
  const base = siteUrl();
  return [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/collections/new-arrivals`, changeFrequency: 'daily' },
    { url: `${base}/collections/best-sellers`, changeFrequency: 'daily' },
    { url: `${base}/about` },
    ...cats.map((c) => ({ url: `${base}/collections/${c.slug}`, changeFrequency: 'weekly' as const })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.created_at, changeFrequency: 'weekly' as const })),
  ];
}
