import 'react-native-url-polyfill/auto';
import {
  createClient,
  type SupabaseClient,
} from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

function initializeSupabase(): SupabaseClient | null {
  if (!url || !key) {
    console.warn('Supabase configuration missing');
    return null;
  }

  try {
    return createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  } catch (error) {
    console.warn('Supabase initialization:', error);
    return null;
  }
}

export const supabase = initializeSupabase();