import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import ProUpgradeButton from './ui/ProUpgradeButton';
import { useSession } from '../lib/useSession';

interface Profile {
  id: string;
  company_name: string | null;
  address: string | null;
  phone: string | null;
  npwp: string | null;
  logo_url: string | null;
  stempel_url: string | null;
  qris_url: string | null;
}

interface Client { name: string; phone: string; }

export default function SettingsPage() {
  const { profile: sessionProfile, isPro, loading: authLoading, refresh } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [showAddClient, setShowAddClient] = useState(false);
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const initialized = useRef(false);

  useEffect(() => {
    if (sessionProfile && !initialized.current) {
      initialized.current = true;
      setProfile(sessionProfile as Profile);
    }
  }, [sessionProfile]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = localStorage.getItem('invoice_app_clients');
    if (saved) setClients(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('invoice_app_clients', JSON.stringify(clients));
  }, [clients]);

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    setMsg('');
    const { company_name, address, phone, npwp } = profile;
    const { error } = await supabase
      .from('profiles')
      .update({ company_name, address, phone, npwp })
      .eq('id', profile.id);
    setMsg(error ? 'Gagal menyimpan pengaturan. Periksa koneksi lalu coba lagi.' : 'Tersimpan.');
    setSaving(false);
    if (!error) await refresh();
  };

  const uploadAsset = async (type: 'logos' | 'stamps' | 'qris', file: File, column: 'logo_url' | 'stempel_url' | 'qris_url') => {
    if (!profile) return;
    const ext = file.name.split('.').pop() || 'png';
    const path = `${type}/${profile.id}/${type}-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('assets').upload(path, file, { upsert: true });
    if (upErr) { setMsg('Upload gambar gagal. Periksa koneksi lalu coba lagi.'); return; }
    const { data: { publicUrl } } = supabase.storage.from('assets').getPublicUrl(path);
    const { error: updErr } = await supabase.from('profiles').update({ [column]: publicUrl }).eq('id', profile.id);
    if (updErr) { setMsg('Gagal menyimpan gambar. Periksa koneksi lalu coba lagi.'); return; }
    setProfile(p => p ? { ...p, [column]: publicUrl } : p);
    setMsg('Gambar tersimpan.');
    await refresh();
  };

  const addClient = () => {
    const name = newClientName.trim();
    if (!name) return;
    setClients(prev => [...prev, { name, phone: newClientPhone.trim() }]);
    setNewClientName('');
    setNewClientPhone('');
    setShowAddClient(false);
  };

  const deleteClient = (i: number) => {
    setClients(prev => prev.filter((_, idx) => idx !== i));
  };

  if (authLoading || !profile) return <p className="text-muted">Memuat...</p>;

  const ProLockBadge = () => (
    <span className="pro-lock-badge">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      Pro
    </span>
  );

  return (
    <>
      <h2 className="section-title">Pengaturan Toko</h2>

      {msg && <div className="toast show" style={{ position: 'static', transform: 'none', marginBottom: 'var(--space-4)', opacity: 1, pointerEvents: 'auto' }}>{msg}</div>}

      <div className="settings-grid">
        {/* Profil Toko */}
        <div className="settings-section">
          <h3>Profil Toko</h3>
          <div className="avatar-upload">Logo</div>
          <div className="field" style={{ marginBottom: 'var(--space-3)' }}>
            <label htmlFor="set-company">Nama Toko</label>
            <input
              id="set-company"
              type="text"
              value={profile.company_name || ''}
              onChange={e => setProfile(p => p ? { ...p, company_name: e.target.value } : p)}
              placeholder="Nama toko atau brand"
            />
          </div>
          <div className="field" style={{ marginBottom: 'var(--space-3)' }}>
            <label htmlFor="set-address">Alamat</label>
            <textarea
              id="set-address"
              value={profile.address || ''}
              onChange={e => setProfile(p => p ? { ...p, address: e.target.value } : p)}
              rows={2}
              placeholder="Alamat lengkap"
            />
          </div>
          <div className="field">
            <label htmlFor="set-npwp">NPWP</label>
            <input
              id="set-npwp"
              type="text"
              value={profile.npwp || ''}
              onChange={e => setProfile(p => p ? { ...p, npwp: e.target.value } : p)}
              placeholder="09.123.456.7-123.000"
            />
          </div>
        </div>

        {/* Rekening Bank Default */}
        <div className="settings-section">
          <h3>Rekening Bank Default</h3>
          <div className="field" style={{ marginBottom: 'var(--space-3)' }}>
            <label htmlFor="set-bank">Nama Bank</label>
            <input
              id="set-bank"
              type="text"
              value={profile.phone || ''}
              onChange={e => setProfile(p => p ? { ...p, phone: e.target.value } : p)}
              placeholder="BCA, Mandiri, dll"
            />
          </div>
          {/* ponytail: bank fields not in profile schema yet — reusing phone as placeholder for bank_name */}
          <div className="field" style={{ marginBottom: 'var(--space-3)' }}>
            <label htmlFor="set-account">No. Rekening</label>
            <input id="set-account" type="text" placeholder="1234567890" disabled />
          </div>
          <div className="field">
            <label htmlFor="set-holder">A/N Rekening</label>
            <input id="set-holder" type="text" placeholder="Nama pemilik rekening" disabled />
          </div>
          <p className="text-muted text-xs" style={{ marginTop: 'var(--space-2)' }}>Bank detail akan tersedia di update berikutnya.</p>
        </div>

        {/* Status Akun */}
        <div className="settings-section">
          <h3>Status Akun</h3>
          <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-3)' }}>
            Saat ini: <strong>{isPro ? 'Pro Tier' : 'Belum Pro'}</strong>
          </p>
          <div className="field" style={{ marginBottom: 'var(--space-3)' }}>
            <label htmlFor="set-stamp-btn" id="set-stamp-label">Upload Stempel</label>
            <button type="button" id="set-stamp-btn" aria-labelledby="set-stamp-label set-stamp-btn" className="avatar-upload avatar-wide pro-lock"
              disabled={!isPro}
              onClick={() => document.getElementById('stampInput')?.click()}>
              {profile.stempel_url ? <img src={profile.stempel_url} alt="Stempel" style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} /> : 'Stempel / Tanda Tangan'}
              {!isPro && <ProLockBadge />}
            </button>
            {isPro && <input id="stampInput" type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) uploadAsset('stamps', f, 'stempel_url'); }} />}
          </div>
          <div className="field" style={{ marginBottom: 'var(--space-3)' }}>
            <label htmlFor="set-qris-btn" id="set-qris-label">Upload QRIS</label>
            <button type="button" id="set-qris-btn" aria-labelledby="set-qris-label set-qris-btn" className="avatar-upload avatar-wide pro-lock"
              disabled={!isPro}
              onClick={() => document.getElementById('qrisInput')?.click()}>
              {profile.qris_url ? <img src={profile.qris_url} alt="QRIS" style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} /> : 'QRIS Code'}
              {!isPro && <ProLockBadge />}
            </button>
            {isPro && <input id="qrisInput" type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) uploadAsset('qris', f, 'qris_url'); }} />}
          </div>
          {!isPro && <ProUpgradeButton />}
        </div>

        {/* Daftar Klien */}
        <div className="settings-section">
          <h3>Daftar Klien</h3>
          <div className="client-list-stack">
            {clients.map((c, i) => (
              <div className="card-flat" key={i} style={{ padding: 'var(--space-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{c.name}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--muted)' }}>{c.phone || ''}</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => deleteClient(i)}>Hapus</button>
              </div>
            ))}
          </div>
          {showAddClient && (
            <div className="client-add-form">
              <div className="field" style={{ marginBottom: 'var(--space-2)' }}>
                <label htmlFor="set-client-name">Nama Klien</label>
                <input id="set-client-name" type="text" value={newClientName} onChange={e => setNewClientName(e.target.value)} placeholder="Nama klien atau perusahaan" />
              </div>
              <div className="field" style={{ marginBottom: 'var(--space-2)' }}>
                <label htmlFor="set-client-phone">No. WhatsApp</label>
                <input id="set-client-phone" type="tel" value={newClientPhone} onChange={e => setNewClientPhone(e.target.value)} placeholder="6281234567890" />
              </div>
              <div className="client-add-actions">
                <button className="btn btn-primary btn-sm" onClick={addClient}>Simpan</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowAddClient(false)}>Batal</button>
              </div>
            </div>
          )}
          {!showAddClient && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 'var(--space-3)' }} onClick={() => setShowAddClient(true)}>
              + Tambah Klien
            </button>
          )}
        </div>

        {/* Save All */}
        <div className="settings-section settings-save-all">
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={save} disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}
          </button>
        </div>
      </div>
    </>
  );
}
