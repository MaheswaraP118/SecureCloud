
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

// Validate environment configuration.
if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    'Supabase admin configuration is missing. Check server/.env.'
  );
}

// Diagnostic information (never print the actual secret key).
console.log('Supabase admin configuration:', {
  urlLoaded: Boolean(supabaseUrl),
  secretKeyLoaded: Boolean(supabaseSecretKey),
  secretKeyType: supabaseSecretKey.startsWith('sb_secret_')
    ? 'New secret key'
    : 'Legacy or unverified key',
});

// Server-only privileged Supabase client.
// This client bypasses Row Level Security (RLS).
export const adminSupabase = createClient(
  supabaseUrl,
  supabaseSecretKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);
