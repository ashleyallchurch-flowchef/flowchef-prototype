import { createClient } from '@supabase/supabase-js';

// These two values come from your Supabase project (Project Settings ->
// API) and live in a local .env file that is never committed to git —
// see .env.example and SETUP.md for how to fill it in.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase config. Copy app/.env.example to app/.env and fill in ' +
    'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from your Supabase project settings.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
