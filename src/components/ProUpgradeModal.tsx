import { useState, useEffect, useRef } from "react";
import { injectSnapScript, runUpgradeFlow } from "../lib/upgrade";

export default function ProUpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const cleanupScript = injectSnapScript();
    prevFocus.current = document.activeElement as HTMLElement | null;
    const overlay = overlayRef.current;
    const focusables = () =>
      overlay
        ? Array.from(overlay.querySelectorAll<HTMLElement>('button:not([disabled])')).filter(el => el.offsetParent !== null)
        : [];
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onCloseRef.current(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      cleanupScript();
      prevFocus.current?.focus();
    };
  }, [open]);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      await runUpgradeFlow(() => setLoading(false));
    } catch (err: any) {
      console.error(err);
      alert('Gagal memproses pembayaran. Periksa koneksi lalu coba lagi.');
      setLoading(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      className={`modal-overlay ${open ? 'active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pro-upgrade-title">
        <h3 id="pro-upgrade-title">Upgrade ke Pro</h3>
        <p>Hilangkan footer branding, simpan riwayat tak terbatas, upload stempel &amp; QRIS, dan auto-fill data toko.</p>
        <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-4)' }}>Rp 10.000 — pembayaran satu kali, akses seumur hidup.</p>
        <div className="modal-actions">
          <button className="btn btn-primary" onClick={handleUpgrade} disabled={loading}>
            {loading ? "Memproses..." : "Bayar Rp 10.000"}
          </button>
          <button className="btn btn-ghost" onClick={onClose}>
            Nanti Saja
          </button>
        </div>
      </div>
    </div>
  );
}
