import { useState, useEffect } from "react";
import { injectSnapScript, runUpgradeFlow } from "../../lib/upgrade";

export default function ProUpgradeButton() {
  const [isLoading, setIsLoading] = useState(false);

  // Astro is purely static, so Vite import.meta.env applies on the client.
  useEffect(() => injectSnapScript(), []);

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      await runUpgradeFlow(() => setIsLoading(false));
    } catch (err: any) {
      console.error(err);
      alert('Gagal memproses pembayaran. Periksa koneksi lalu coba lagi.');
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleUpgrade}
      disabled={isLoading}
      className="btn btn-primary btn-sm"
    >
      {isLoading ? "Memproses..." : "Upgrade Pro (Rp 10.000)"}
    </button>
  );
}
