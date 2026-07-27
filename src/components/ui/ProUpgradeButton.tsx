import { useState, useEffect } from "react";
// Asumsi client Supabase sudah diinisiasi di lib/supabase
import { supabase } from "../../lib/supabase"; 

// Ekstensi tipe window untuk Snap
declare global {
  interface Window {
    snap: any;
  }
}

export default function ProUpgradeButton() {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Ponytail: Inject script Midtrans secara dinamis.
    // Astro murni static, jadi Vite import.meta.env berlaku di klien.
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
  }, []);

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Anda harus login terlebih dahulu.");

      // 1. Minta Token Snap ke Edge Function
      const { data, error } = await supabase.functions.invoke("create-snap-token");
      if (error) throw error;
      if (!data?.snap_token) throw new Error("Gagal mengambil token pembayaran.");

      // 2. Buka Popup Midtrans
      window.snap.pay(data.snap_token, {
        onSuccess: () => {
          // Webhook di background akan update DB. 
          // Di frontend, cukup beri tahu sukses dan refresh UI.
          alert("Pembayaran Berhasil! Akun Anda kini berstatus Pro.");
          window.location.reload(); // Simple state refresh (lazy way)
        },
        onPending: () => {
          alert("Silakan selesaikan instruksi pembayaran Anda.");
        },
        onError: () => {
          alert("Pembayaran Gagal. Silakan coba lagi.");
        },
        onClose: () => {
          setIsLoading(false);
        }
      });
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Terjadi kesalahan sistem.");
      setIsLoading(false);
    }
  };

  return (
    <button 
      onClick={handleUpgrade} 
      disabled={isLoading}
      className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium disabled:opacity-50 hover:bg-blue-700 transition-colors"
    >
      {isLoading ? "Memproses..." : "Upgrade Pro (Rp 49.000)"}
    </button>
  );
}
