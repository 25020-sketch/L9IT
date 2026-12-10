import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

/** Dev-only: fall back to local mock data when Supabase env vars are missing. */
export const isMockMode = !isSupabaseConfigured && import.meta.env.DEV;

export const supabase = isSupabaseConfigured
  ? createClient(url, publishableKey, { auth: { persistSession: false } })
  : null;
