import { Session } from '@supabase/supabase-js';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '../lib/supabase';
import { ApiResult } from '../types';

// Required for OAuth redirect handling on native
WebBrowser.maybeCompleteAuthSession();

// ─── Ensure public.users row ───────────────────────────────────────────────────
// Called immediately after signIn / signUp, while the session is 100% set in the
// Supabase client's memory (so the request carries the user's JWT and satisfies RLS).
// This is the most reliable way to guarantee the FK on pets/places is satisfied.

async function ensureUserProfile(
  userId: string,
  fullName: string | null,
  avatarUrl: string | null,
): Promise<void> {
  try {
    await supabase
      .from('users')
      .upsert({ id: userId, full_name: fullName, avatar_url: avatarUrl }, { onConflict: 'id' });
  } catch {
    // Non-fatal — the DB trigger may have already created the row.
  }
}

// ─── Sign In ───────────────────────────────────────────────────────────────────

export async function signIn(
  email: string,
  password: string,
): Promise<ApiResult<Session>> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { data: null, error: error.message };

    // Session is NOW set in the supabase client — upsert is safe here.
    if (data.user) {
      await ensureUserProfile(
        data.user.id,
        data.user.user_metadata?.full_name ?? null,
        data.user.user_metadata?.avatar_url ?? null,
      );
    }

    return { data: data.session, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error inesperado al iniciar sesión.';
    return { data: null, error: msg };
  }
}

// ─── Sign Up ───────────────────────────────────────────────────────────────────

export async function signUp(
  email: string,
  password: string,
  fullName: string,
): Promise<ApiResult<Session>> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    if (error) return { data: null, error: error.message };

    // Session is NOW set in the supabase client — upsert is safe here.
    if (data.user && data.session) {
      await ensureUserProfile(
        data.user.id,
        fullName,
        null,
      );
    }

    return { data: data.session, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error inesperado al crear la cuenta.';
    return { data: null, error: msg };
  }
}

// ─── Sign Out ──────────────────────────────────────────────────────────────────

export async function signOut(): Promise<ApiResult<void>> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) return { data: null, error: error.message };
    return { data: undefined, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error inesperado al cerrar sesión.';
    return { data: null, error: msg };
  }
}

// ─── Forgot Password ───────────────────────────────────────────────────────────

export async function forgotPassword(email: string): Promise<ApiResult<void>> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'petid://auth/reset-password',
    });
    if (error) return { data: null, error: error.message };
    return { data: undefined, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al enviar el email de recuperación.';
    return { data: null, error: msg };
  }
}

// ─── Sign In with Google ───────────────────────────────────────────────────────

export async function signInWithGoogle(): Promise<ApiResult<void>> {
  try {
    const redirectUri = makeRedirectUri({
      scheme: 'petid',
      path: 'auth/callback',
    });

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        skipBrowserRedirect: true,
        redirectTo: redirectUri,
      },
    });

    if (error) return { data: null, error: error.message };
    if (!data.url) return { data: null, error: 'No se pudo obtener la URL de Google.' };

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);

    if (result.type === 'cancel') {
      return { data: null, error: 'Inicio de sesión cancelado.' };
    }

    if (result.type !== 'success') {
      return { data: null, error: 'El inicio de sesión con Google no se completó.' };
    }

    // Exchange the OAuth callback URL for a Supabase session
    const { error: sessionError } = await supabase.auth.exchangeCodeForSession(result.url);
    if (sessionError) return { data: null, error: sessionError.message };

    return { data: undefined, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error inesperado al iniciar sesión con Google.';
    return { data: null, error: msg };
  }
}

// ─── Get Session ───────────────────────────────────────────────────────────────

export async function getSession(): Promise<ApiResult<Session | null>> {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return { data: null, error: error.message };
    return { data: data.session, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al recuperar la sesión.';
    return { data: null, error: msg };
  }
}
