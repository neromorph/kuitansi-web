import { useSyncExternalStore, useCallback } from 'react';
import type { Session, SessionState } from './session';
import { createSession } from './session';
import { supabase } from './supabase';

// Singleton session instance used by the hook.
// Created at module scope so it survives island re-mounts.
// Uses useSyncExternalStore so the hook gets the current snapshot even during SSR.
let sessionSingleton: Session | null = null;

function getSession(): Session {
  if (!sessionSingleton) {
    sessionSingleton = createSession({
      ensureLoaded: () =>
        supabase.auth.getSession().then(({ data: { session } }) => ({
          user: (session?.user as Record<string, any>) ?? null,
        })),
      onAuthChange: (cb) => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          cb((session?.user as Record<string, any>) ?? null);
        });
        return () => subscription.unsubscribe();
      },
      fetchProfile: async (userId) => {
        const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
        return data ?? null;
      },
      fetchIsPro: async (userId) => {
        const { data } = await supabase.rpc('is_pro', { user_id: userId });
        return data ?? false;
      },
    });
  }
  return sessionSingleton;
}

export function useSession(): SessionState & { refresh: () => Promise<void> } {
  const instance = getSession();

  const snapshot = useSyncExternalStore(
    useCallback((cb: () => void) => instance.subscribe(cb), [instance]),
    useCallback(() => instance.getSnapshot(), [instance]),
    // SSR / server-side: return loading state; client will hydrate
    useCallback(() => instance.getSnapshot(), [instance]),
  );

  return { ...snapshot, refresh: instance.refresh };
}
