import { createClient } from '@supabase/supabase-js';
// Cookie-free client for public pages so they can be cached and revalidated.
export const publicDb = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } });
