import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Optional Supabase client. Blockchain remains the source of truth for all
 * financial state; Supabase stores profiles, invites, notifications and an
 * indexed cache of on-chain events. Returns null until configured.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
