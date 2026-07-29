import assert from 'node:assert/strict';
import { createSession, type Session, type SessionBackend } from './session';

interface FakeUser {
  id: string;
  email: string;
}

function fakeBackend(init: {
  initialUser?: FakeUser | null;
  profile?: Record<string, any> | null;
  onAuthSub?: (cb: (user: any) => void) => () => void;
}): SessionBackend & { setProfile: (p: Record<string, any> | null) => void; fireAuth: (user: any) => void } {
  let authCb: ((user: any) => void) | null = null;
  let profile = init.profile;
  const hasExplicitProfile = init.profile !== undefined;

  return {
    ensureLoaded: () =>
      Promise.resolve({ user: (init.initialUser as any) ?? null }),
    onAuthChange: (cb) => {
      authCb = cb;
      if (init.onAuthSub) return init.onAuthSub(cb);
      return () => { authCb = null; };
    },
    fetchProfile: async (userId: string) => {
      if (!hasExplicitProfile) {
        return init.initialUser ? { id: userId, is_pro: false } : null;
      }
      return profile;
    },
    fetchIsPro: async (userId: string) => {
      if (!hasExplicitProfile) return init.initialUser ? false : false;
      return profile?.is_pro ?? false;
    },
    setProfile: (p) => { profile = p; },
    fireAuth: (user: any) => {
      authCb?.(user);
    },
  };
}

function awaitIdle(): Promise<void> {
  return new Promise((r) => setTimeout(r, 0));
}

// ─── 1. No session → snapshot shows no user, no profile, not loading ───

{
  const session = createSession(fakeBackend({ initialUser: null }));
  session.ensureLoaded();
  await session.getSnapshot().loading; // wait for settle
  await awaitIdle();

  const s = session.getSnapshot();
  assert.equal(s.user, null, 'user should be null when no session');
  assert.equal(s.profile, null, 'profile should be null when no session');
  assert.equal(s.isPro, false, 'isPro should be false when no session');
  assert.equal(s.loading, false, 'loading should be false after settle');

  console.log('✓ no-session snapshot OK');
}

// ─── 2. With session → snapshot has user + profile + isPro ───

{
  const session = createSession(fakeBackend({
    initialUser: { id: 'u1', email: 'a@b.com' },
    profile: { id: 'u1', is_pro: true, company_name: 'Toko A' },
  }));
  session.ensureLoaded();
  await session.getSnapshot().loading;
  await awaitIdle();

  const s = session.getSnapshot();
  assert.notEqual(s.user, null, 'user should exist');
  assert.equal(s.user!.id, 'u1');
  assert.notEqual(s.profile, null, 'profile should exist');
  assert.equal(s.profile!.company_name, 'Toko A');
  assert.equal(s.isPro, true, 'isPro should be true from profile');
  assert.equal(s.loading, false, 'loading should be false after settle');

  console.log('✓ session+profile snapshot OK');
}

// ─── 3. Auth state change flips isPro ───

{
  const backend = fakeBackend({
    initialUser: { id: 'u1', email: 'a@b.com' },
    profile: { id: 'u1', is_pro: false },
  });
  const session = createSession(backend);
  session.ensureLoaded();
  await session.getSnapshot().loading;
  await awaitIdle();

  assert.equal(session.getSnapshot().isPro, false, 'initial isPro false');

  // Subscribe so auth changes are tracked
  session.subscribe(() => {});

  // Fire auth change that triggers re-fetch with new profile
  backend.setProfile({ id: 'u1', is_pro: true });
  backend.fireAuth({ id: 'u1', email: 'a@b.com' });
  await awaitIdle();

  assert.equal(session.getSnapshot().isPro, true, 'isPro flipped after auth change');
  assert.equal(session.getSnapshot().loading, false);

  console.log('✓ auth-state-change flips isPro OK');
}

// ─── 4. refresh() re-fetches profile ───

{
  const backend4 = fakeBackend({
    initialUser: { id: 'u1', email: 'a@b.com' },
    profile: { id: 'u1', is_pro: false, company_name: 'Old' },
  });
  const session4 = createSession(backend4);
  session4.subscribe(() => {});
  session4.ensureLoaded();
  await session4.getSnapshot().loading;
  await awaitIdle();

  assert.equal(session4.getSnapshot().profile?.company_name, 'Old');

  backend4.setProfile({ id: 'u1', is_pro: false, company_name: 'New' });
  await session4.refresh();
  await awaitIdle();

  assert.equal(session4.getSnapshot().profile?.company_name, 'New');

  console.log('✓ refresh re-fetches profile OK');
}

// ─── 5. Loading state during refresh ───

{
  let resolveFetch: (() => void) | null = null;
  const backend: SessionBackend & { fireAuth: (u: any) => void } = {
    ensureLoaded: () => Promise.resolve({ user: { id: 'u1', email: 'a@b.com' } }),
    onAuthChange: () => () => {},
    fetchProfile: () => new Promise((resolve) => {
      resolveFetch = () => resolve({ id: 'u1', is_pro: true });
    }),
    fetchIsPro: () => Promise.resolve(true),
    fireAuth: () => {},
  };
  const session = createSession(backend);
  session.ensureLoaded();

  // Wait for initial load to complete (resolve the pending fetch)
  resolveFetch?.();
  await awaitIdle();

  // Now refresh with a new pending fetch
  let resolveFetch2: (() => void) | null = null;
  backend.fetchProfile = () => new Promise((resolve) => {
    resolveFetch2 = () => resolve({ id: 'u1', is_pro: true });
  });

  const refreshPromise = session.refresh();
  assert.equal(session.getSnapshot().loading, true, 'loading during refresh');
  resolveFetch2?.();
  await refreshPromise;
  assert.equal(session.getSnapshot().loading, false, 'loading ended after refresh');

  console.log('✓ loading state during refresh OK');
}

console.log('\nAll session tests passed.');
