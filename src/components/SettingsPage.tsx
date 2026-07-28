import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import ProUpgradeButton from './ui/ProUpgradeButton';

interface Profile {
  id: string;
  company_name: string | null;
  address: string | null;
  phone: string | null;
  logo_url: string | null;
  stempel_url: string | null;
  qris_url: string | null;
  is_pro: boolean;
}

const emptyProfile: Profile = {
  id: '', company_name: '', address: '', phone: '',
  logo_url: '', stempel_url: '', qris_url: '', is_pro: false,
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session?.user) { setLoading(false); return; }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();
      if (data) {
        setProfile(data as Profile);
        setIsPro((data as Profile).is_pro);
      }
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    setMsg('');
    const { company_name, address, phone } = profile;
    const { error } = await supabase
      .from('profiles')
      .update({ company_name, address, phone })
      .eq('id', profile.id);
    setMsg(error ? `Gagal: ${error.message}` : 'Tersimpan.');
    setSaving(false);
  };

  // Upload file ke storage bucket 'assets' di folder {type}/{user_id}/.
  // RLS policy: (storage.foldername(name))[2] = user_id → path harus {prefix}/{user_id}/file.
  const uploadAsset = async (type: 'logos' | 'stamps' | 'qris', file: File, column: 'logo_url' | 'stempel_url' | 'qris_url') => {
    const ext = file.name.split('.').pop() || 'png';
    const path = `${type}/${profile.id}/${type}-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('assets').upload(path, file, { upsert: true });
    if (upErr) { setMsg(`Upload gagal: ${upErr.message}`); return; }
    const { data: { publicUrl } } = supabase.storage.from('assets').getPublicUrl(path);
    const { error: updErr } = await supabase.from('profiles').update({ [column]: publicUrl }).eq('id', profile.id);
    if (updErr) { setMsg(`Update gagal: ${updErr.message}`); return; }
    setProfile(p => ({ ...p, [column]: publicUrl }));
    setMsg('Gambar tersimpan.');
  };

  if (loading) return <p className="text-muted">Memuat...</p>;

  const LockedCard = ({ title, desc, img, onUpload }: { title: string; desc: string; img: string | null; onUpload: (f: File) => void }) => (
    <div className="settings-section">
      <h3>{title} {!isPro && <span className="badge badge-unpaid">Pro 🔒</span>}</h3>
      <div className="avatar-upload avatar-wide">
        {img ? <img src={img} alt={title} style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} /> : title}
      </div>
      <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-3)' }}>{desc}</p>
      {isPro ? (
        <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) onUpload(f); }} />
      ) : (
        <ProUpgradeButton />
      )}
    </div>
  );

  return (
    <>
      {msg && <div className="toast show" style={{ position: 'static', transform: 'none', marginBottom: 'var(--space-4)' }}>{msg}</div>}

      <div className="settings-grid">
        <div className="settings-section">
          <h3>Profil Toko</h3>
          <div className="field" style={{ marginBottom: 'var(--space-4)' }}>
            <label>Nama Usaha</label>
            <input type="text" value={profile.company_name || ''} onChange={e => setProfile(p => ({ ...p, company_name: e.target.value }))} placeholder="Nama toko atau brand" />
          </div>
          <div className="field" style={{ marginBottom: 'var(--space-4)' }}>
            <label>Alamat</label>
            <textarea value={profile.address || ''} onChange={e => setProfile(p => ({ ...p, address: e.target.value }))} rows={2} placeholder="Alamat lengkap" />
          </div>
          <div className="field">
            <label>Telepon</label>
            <input type="text" value={profile.phone || ''} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="08..." />
          </div>
        </div>

        <LockedCard
          title="Logo"
          desc="Logo toko tampil di header invoice."
          img={profile.logo_url}
          onUpload={f => uploadAsset('logos', f, 'logo_url')}
        />
        <LockedCard
          title="Stempel / Tanda Tangan"
          desc="Stempel atau tanda tangan digital di footer invoice."
          img={profile.stempel_url}
          onUpload={f => uploadAsset('stamps', f, 'stempel_url')}
        />
        <LockedCard
          title="QRIS"
          desc="Kode QRIS untuk pembayaran cepat."
          img={profile.qris_url}
          onUpload={f => uploadAsset('qris', f, 'qris_url')}
        />
        <div className="settings-section">
          <h3>Template & Warna</h3>
          <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-3)' }}>Kustomisasi tampilan invoice.</p>
          {!isPro ? <ProUpgradeButton /> : <p className="text-muted text-sm">Coming soon.</p>}
        </div>

        <div className="settings-save-all">
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </div>
    </>
  );
}
