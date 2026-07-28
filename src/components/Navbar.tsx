import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

interface Props {
  currentPath?: string;
}

export default function Navbar({ currentPath = '/' }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription?.unsubscribe();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [dropdownOpen]);

  const isActive = (p: string) => currentPath === p;

  const guestLink = (path: string) =>
    user ? path : `/login?redirectTo=${encodeURIComponent(path)}`;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <nav className="top-nav">
      <div className="top-nav-inner">
        <a href="/" className="brand">BikinKuitansi</a>

        <div className="nav-segments">
          <a href="/" className={`nav-seg${isActive('/') ? ' active' : ''}`}>Buat Invoice</a>
          <a href="/preview" className={`nav-seg${isActive('/preview') ? ' active' : ''}`}>Preview</a>
          <a href={guestLink('/riwayat')} className={`nav-seg${isActive('/riwayat') ? ' active' : ''}`}>Riwayat</a>
          <a href={guestLink('/pengaturan')} className={`nav-seg${isActive('/pengaturan') ? ' active' : ''}`}>Pengaturan</a>
        </div>

        <div className="nav-auth" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          {!loading && !user && (
            <a href="/login" className="btn btn-primary btn-sm">Masuk / Daftar</a>
          )}
          {!loading && user && (
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setDropdownOpen(o => !o)}
                className="btn btn-ghost btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>{user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              {dropdownOpen && (
                <div
                  style={{
                    position: 'absolute', right: 0, top: '100%', marginTop: '4px',
                    background: 'var(--bg)', border: '1px solid var(--border-soft)',
                    borderRadius: 'var(--radius-md)', boxShadow: 'var(--elev-raised)',
                    minWidth: '200px', padding: '4px', zIndex: 100,
                  }}
                >
                  <div style={{ padding: '8px 12px', fontSize: 'var(--text-xs)', color: 'var(--muted)', borderBottom: '1px solid var(--border-soft)' }}>
                    {user.email}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="btn btn-ghost btn-sm"
                    style={{ width: '100%', justifyContent: 'flex-start' }}
                  >
                    Keluar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
