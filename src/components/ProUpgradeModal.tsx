import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

declare global {
  interface Window {
    snap: any;
  }
}

export default function ProUpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const clientKey = import.meta.env.PUBLIC_MIDTRANS_CLIENT_KEY;
    const isProd = import.meta.env.PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
    const scriptUrl = isProd
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";

    const script = document.createElement("script");
    script.src = scriptUrl;
    script.setAttribute("data-client-key", clientKey);
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [open]);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.refreshSession();
      if (!session) {
        const { data: { session: fallback } } = await supabase.auth.getSession();
        if (!fallback) throw new Error("Anda harus login terlebih dahulu.");
      }

      const invokeRes = await supabase.functions.invoke("create-snap-token");
      if (invokeRes.error) {
        const body = invokeRes.response
          ? await invokeRes.response.json().catch(() => ({}))
          : {};
        throw new Error((body as any)?.error ?? (body as any)?.message ?? invokeRes.error.message);
      }
      const snapToken = (invokeRes.data as any)?.snap_token;
      if (!snapToken) throw new Error("Gagal mengambil token pembayaran.");

      window.snap.pay(snapToken, {
        onSuccess: () => {
          alert("Pembayaran Berhasil! Akun Anda kini berstatus Pro.");
          window.location.reload();
        },
        onPending: () => {
          alert("Silakan selesaikan instruksi pembayaran Anda.");
        },
        onError: () => {
          alert("Pembayaran Gagal. Silakan coba lagi.");
        },
        onClose: () => {
          setLoading(false);
        }
      });
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Terjadi kesalahan sistem.");
      setLoading(false);
    }
  };

  return (
    <div
      className={`modal-overlay ${open ? 'active' : ''}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal">
        <h3>Upgrade ke Pro</h3>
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
