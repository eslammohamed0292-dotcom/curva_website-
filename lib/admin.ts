// Tells the live site to refresh its cached pages after an admin change.
export async function publishChanges() {
  try { await fetch('/api/revalidate', { method: 'POST' }); } catch { /* site refreshes itself within a minute anyway */ }
}
export const inp = 'h-11 w-full border border-stone bg-paper px-3 text-[15px] outline-none transition-colors focus:border-ink';
export const area = 'w-full border border-stone bg-paper p-3 text-[15px] leading-relaxed outline-none transition-colors focus:border-ink';
