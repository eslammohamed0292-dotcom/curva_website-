export const ADMIN_HOME = '/admin';

// Only same-site paths are allowed as post-login destinations, to prevent open redirects.
export function safeNext(next: string | null | undefined, fallback = ADMIN_HOME) {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}
