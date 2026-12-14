import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const configured = Boolean(url?.startsWith('https://') && !url.includes('YOUR_PROJECT')
  && key?.startsWith('sb_publishable_') && !key.includes('REPLACE'));
export const db = configured ? createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false }
}) : null;
