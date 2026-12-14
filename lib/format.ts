export const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
export const sortSizes = (s: string[]) =>
  [...s].sort((a, b) => (SIZE_ORDER.indexOf(a) + 100 * +(SIZE_ORDER.indexOf(a) < 0)) - (SIZE_ORDER.indexOf(b) + 100 * +(SIZE_ORDER.indexOf(b) < 0)));
export function money(n: number, currency = 'USD') {
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); }
  catch { return `${n}`; }
}
export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const abs = (u: string) => (u.startsWith('http') ? u : siteUrl() + u);
