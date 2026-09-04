import { supabase } from './supabase';

declare global {
  interface Window {
    snap: any;
  }
}

// Injects the Midtrans Snap script. Returns a cleanup that removes it.
export function injectSnapScript(): () => void {
  const clientKey = import.meta.env.PUBLIC_MIDTRANS_CLIENT_KEY;
  const isProd = import.meta.env.PUBLIC_MIDTRANS_IS_PRODUCTION === 'true';
  const script = document.createElement('script');
  script.src = isProd
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js';
  script.setAttribute('data-client-key', clientKey);
  script.async = true;
  document.body.appendChild(script);
  return () => {
    document.body.removeChild(script);
  };
}

// Full Pro Tier upgrade flow: session check → snap token → Snap popup.
// Resolves after the popup opens; onClose fires when the popup closes.
export async function runUpgradeFlow(onClose: () => void): Promise<void> {
  // Refresh session before invoking — token may be stale
  const { data: { session } } = await supabase.auth.refreshSession();
  if (!session) {
    const { data: { session: fallback } } = await supabase.auth.getSession();
    if (!fallback) throw new Error('Anda harus login terlebih dahulu.');
  }

  const invokeRes = await supabase.functions.invoke('create-snap-token');
  if (invokeRes.error) {
    console.error(invokeRes.error);
    throw new Error('Gagal memulai pembayaran. Periksa koneksi lalu coba lagi.');
  }
  const snapToken = (invokeRes.data as any)?.snap_token;
  if (!snapToken) throw new Error('Gagal mengambil token pembayaran.');

  window.snap.pay(snapToken, {
    onSuccess: () => {
      // Webhook in background updates DB; just notify and refresh UI.
      alert('Pembayaran Berhasil! Akun Anda kini berstatus Pro.');
      window.location.reload();
    },
    onPending: () => {
      alert('Silakan selesaikan instruksi pembayaran Anda.');
    },
    onError: () => {
      alert('Pembayaran Gagal. Silakan coba lagi.');
    },
    onClose,
  });
}
