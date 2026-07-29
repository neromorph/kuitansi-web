// Session module — source of truth for auth state + profile + isPro.
// Factory + types only; no supabase dependency at module level.
// Tests import createSession with a fake backend.
// Prod singleton lives in useSession.ts (client-only).

export interface SessionState {
  user: Record<string, any> | null;
  profile: Record<string, any> | null;
  isPro: boolean;
  loading: boolean;
}

export type Unsubscribe = () => void;

export interface SessionBackend {
  ensureLoaded: () => Promise<{ user: Record<string, any> | null }>;
  onAuthChange: (cb: (user: Record<string, any> | null) => void) => Unsubscribe;
  fetchProfile: (userId: string) => Promise<Record<string, any> | null>;
  fetchIsPro: (userId: string) => Promise<boolean>;
}

export function createSession(backend: SessionBackend) {
  let state: SessionState = {
    user: null,
    profile: null,
    isPro: false,
    loading: true,
  };
  const listeners = new Set<() => void>();
  let unsub: Unsubscribe | null = null;
  let started = false;
  let resolveReady: (() => void) | null = null;
  let readyPromise: Promise<void> | null = null;

  function notify() {
    listeners.forEach((l) => l());
  }

  async function loadFromSession(user: Record<string, any> | null) {
    if (!user) {
      state = { user: null, profile: null, isPro: false, loading: false };
      resolveReady?.();
      resolveReady = null;
      notify();
      return;
    }
    state = { ...state, user, loading: true };
    notify();

    try {
      const profile = await backend.fetchProfile(user.id);
      const isPro = await backend.fetchIsPro(user.id);
      state = { user, profile, isPro, loading: false };
    } catch {
      state = { user, profile: null, isPro: false, loading: false };
    }
    resolveReady?.();
    resolveReady = null;
    notify();
  }

  function boot() {
    if (started) return;
    started = true;
    // Subscribe to future auth changes first, then ensure initial load.
    unsub = backend.onAuthChange((user) => {
      loadFromSession(user);
    });
    ensureLoaded();
  }

  function ensureLoaded(): Promise<void> {
    if (!readyPromise) {
      readyPromise = new Promise((resolve) => {
        resolveReady = resolve;
      });
      backend.ensureLoaded().then(({ user }) => {
        loadFromSession(user);
      });
    }
    return readyPromise;
  }

  function refresh(): Promise<void> {
    if (!state.user) return Promise.resolve();
    const promise = (async () => {
      state = { ...state, loading: true };
      notify();
      try {
        const profile = await backend.fetchProfile(state.user!.id);
        const isPro = await backend.fetchIsPro(state.user!.id);
        state = { ...state, profile, isPro, loading: false };
      } catch {
        state = { ...state, loading: false };
      }
      notify();
    })();
    return promise;
  }

  function getSnapshot(): SessionState {
    return state;
  }

  function subscribe(listener: () => void): Unsubscribe {
    boot();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && unsub) {
        // ponytail: teardown the supabase subscription when no React islands observe.
        // For Astro this is fine; if a re-mount fires, boot() re-creates it.
        unsub();
        unsub = null;
        started = false;
      }
    };
  }

  return { getSnapshot, subscribe, ensureLoaded, refresh };
}

export type Session = ReturnType<typeof createSession>;
