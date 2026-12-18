
import { publicDb } from './supabase/public';
import type { Category, Product, Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  brand_name: 'CURVA',
  tagline: 'Considered essentials in heavyweight fabrics.',
  announcement_text: '',
  hero_image: null,
  hero_title: 'New season essentials',
  hero_subtitle: 'Heavyweight fabrics, clean lines, made to last.',
  hero_cta_label: 'Shop new arrivals',
  hero_cta_href: '/collections/new-arrivals',
  banner_enabled: false,
  banner_image: null,
  banner_title: '',
  banner_text: '',
  banner_cta_label: '',
  banner_cta_href: '/shop',
  about_title: 'About CURVA',
  about_body: '',
  contact_email: '',
  whatsapp: '',
  instagram: '',
  tiktok: '',
  facebook: '',
  pinterest: '',
  youtube: '',
  currency: 'EGP',
};

const SELECT = '*, category:categories(id,name,slug)';

export async function getSettings(): Promise<Settings> {
  try {
    const { data } = await publicDb()
      .from('settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    return { ...DEFAULT_SETTINGS, ...(data ?? {}) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const { data } = await publicDb()
      .from('categories')
      .select('*')
      .order('sort_order')
      .order('name');

    return (data ?? []) as Category[];
  } catch {
    return [];
  }
}

type Filter = {
  category_id?: string;
  is_new?: boolean;
  is_best_seller?: boolean;
  show_on_home?: boolean;
  limit?: number;
};

export async function getProducts(f: Filter = {}): Promise<Product[]> {
  try {
    let q = publicDb()
      .from('products')
      .select(SELECT)
      .eq('is_published', true);

    if (f.category_id) q = q.eq('category_id', f.category_id);
    if (f.is_new !== undefined) q = q.eq('is_new', f.is_new);
    if (f.is_best_seller !== undefined) q = q.eq('is_best_seller', f.is_best_seller);
    if (f.show_on_home !== undefined) q = q.eq('show_on_home', f.show_on_home);

    const { data } = await q
      .order('sort_order')
      .order('created_at', { ascending: false })
      .limit(f.limit ?? 500);

    return (data ?? []) as Product[];
  } catch {
    return [];
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  try {
    const { data } = await publicDb()
      .from('products')
      .select(SELECT)
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();

    return (data as Product) ?? null;
  } catch {
    return null;
  }
}
