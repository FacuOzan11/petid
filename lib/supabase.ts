import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// ─── Storage adapter for Supabase session ─────────────────────────────────────
// On native: uses expo-secure-store (encrypted).
// On web:    uses localStorage — required so Supabase's getSession() can read
//            the session back for every REST API call. Without this, getSession()
//            always returns null on web, making ALL authenticated REST calls fail
//            with 401 (requests go out with the anon key only).
//
// Key encoding: SecureStore only allows [A-Za-z0-9._-], so special chars
// (colons, etc.) are replaced with _hex_ sequences.
const encodeKey = (key: string) =>
  key.replace(/[^A-Za-z0-9._-]/g, (c) => `_${c.charCodeAt(0).toString(16)}_`);

const ExpoSecureStoreAdapter = {
  getItem: (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      try {
        return Promise.resolve(localStorage.getItem(encodeKey(key)));
      } catch {
        return Promise.resolve(null);
      }
    }
    return SecureStore.getItemAsync(encodeKey(key));
  },
  setItem: (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(encodeKey(key), value);
      } catch {
        // Private-browsing / storage-full — session won't persist but will still
        // work in memory for the current page lifetime.
      }
      return Promise.resolve();
    }
    return SecureStore.setItemAsync(encodeKey(key), value);
  },
  removeItem: (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(encodeKey(key));
      } catch {
        // Ignore
      }
      return Promise.resolve();
    }
    return SecureStore.deleteItemAsync(encodeKey(key));
  },
};

// ─── Supabase client ───────────────────────────────────────────────────────────
// Fallback to a valid placeholder so createClient doesn't throw at bundle time
// when env vars are missing (e.g. CI or first clone). All API calls will fail
// gracefully via try/catch in each service.
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://placeholder.supabase.co';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'placeholder-anon-key';

if (__DEV__ && !process.env.EXPO_PUBLIC_SUPABASE_URL) {
  console.error(
    '[PetID] ⚠️  EXPO_PUBLIC_SUPABASE_URL is not set.\n' +
      'Copy .env.example → .env and add your Supabase project credentials.',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Pre-warm the session on module load (handles Fast Refresh in dev).
// On native: reads session from SecureStore.
// On web:    reads session from localStorage (now that it's wired up).
supabase.auth.getSession().catch(() => {});
