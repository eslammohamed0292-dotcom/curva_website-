import { redirect } from 'next/navigation';

// Kept so existing bookmarks to /admin/login still work.
export default function LegacyAdminLogin({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) if (typeof v === 'string') qs.set(k, v);
  const query = qs.toString();
  redirect(`/login${query ? `?${query}` : ''}`);
}
