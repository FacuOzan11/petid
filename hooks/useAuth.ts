import { Session, User } from '@supabase/supabase-js';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';

// ─── Context shape ─────────────────────────────────────────────────────────────

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  userProfile: null,
  loading: true,
});

// ─── Fetch user profile ────────────────────────────────────────────────────────
// Uses maybeSingle() so 0 rows returns { data: null, error: null } (no 406 noise).

async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) return null;
    return data as UserProfile;
  } catch {
    return null;
  }
}

// ─── AuthProvider ──────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // NOTE: The upsert that ensures public.users row exists is done in
  // auth.service.ts (signIn / signUp) where the session is 100% set in the
  // Supabase client at the point of the call. Doing it here (onAuthStateChange)
  // caused 401 errors on web because the client's internal session state has
  // timing-dependent behaviour across platforms.
  const handleSession = useCallback(async (newSession: Session | null) => {
    setSession(newSession);
    setUser(newSession?.user ?? null);

    if (newSession?.user) {
      const profile = await fetchUserProfile(newSession.user.id);
      setUserProfile(profile);
    } else {
      setUserProfile(null);
    }
  }, []);

  useEffect(() => {
    // Hydrate session on mount
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      handleSession(initialSession).finally(() => setLoading(false));
    });

    // Subscribe to auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, updatedSession) => {
      handleSession(updatedSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [handleSession]);

  const value: AuthContextValue = { session, user, userProfile, loading };

  return React.createElement(AuthContext.Provider, { value }, children);
}

// ─── useAuth ───────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
