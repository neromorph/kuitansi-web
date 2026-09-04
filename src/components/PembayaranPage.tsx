import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useSession } from "../lib/useSession";

interface Payment {
  id: string;
  order_id: string;
  transaction_id: string | null;
  gross_amount: number;
  payment_type: string | null;
  transaction_status: string;
  status_code: string | null;
  payment_method: string | null;
  paid_at: string | null;
  created_at: string;
}

const statusLabel: Record<string, string> = {
  capture: "Berhasil",
  settlement: "Berhasil",
  pending: "Menunggu",
  deny: "Ditolak",
  cancel: "Dibatalkan",
  expire: "Kadaluarsa",
  failure: "Gagal",
};

const statusClass: Record<string, string> = {
  capture: "badge-success",
  settlement: "badge-success",
  pending: "badge-warning",
  deny: "badge-error",
  cancel: "badge-error",
  expire: "badge-error",
  failure: "badge-error",
};

export default function PembayaranPage() {
  const { user } = useSession();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("payment_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) console.error(error);
        else setPayments(data ?? []);
        setLoading(false);
      });
  }, [user]);

  const fmtRupiah = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const fmtDate = (s: string) =>
    new Date(s).toLocaleDateString("id-ID", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });

  if (loading) return <p className="text-muted">Memuat...</p>;

  return (
    <>
      <h2 className="section-title">Riwayat Pembayaran</h2>

      {payments.length === 0 && (
        <p className="text-muted">Belum ada riwayat pembayaran. Riwayat muncul setelah Anda membeli Pro Tier.</p>
      )}

      <div className="payment-list">
        {payments.map((p) => (
          <div className="card-flat" key={p.id} style={{ padding: "var(--space-4)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="tabular-nums" style={{ fontWeight: 600, fontSize: "var(--text-sm)", marginBottom: "2px" }}>
                {fmtRupiah(p.gross_amount)}
              </div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--muted)" }}>
                {fmtDate(p.created_at)}
              </div>
              {p.payment_type && (
                <div style={{ fontSize: "var(--text-xs)", color: "var(--muted)", marginTop: "2px" }}>
                  {p.payment_type.toUpperCase()}
                  {p.transaction_id ? ` · ${p.transaction_id.slice(0, 12)}...` : ""}
                </div>
              )}
            </div>
            <span className={`badge ${statusClass[p.transaction_status] ?? "badge-warning"}`}>
              {statusLabel[p.transaction_status] ?? p.transaction_status}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
