import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, origin",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // 1. Verifikasi Auth User — langsung pakai Auth API, hindari supabase-js versi lawas
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: authHeader, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" },
    });
    if (!userRes.ok) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }
    const user = await userRes.json();

    // 2. Siapkan Payload Midtrans
    const isProd = Deno.env.get("MIDTRANS_IS_PRODUCTION") === "true";
    const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY");
    if (!serverKey) throw new Error("MIDTRANS_SERVER_KEY not configured");

    const midtransUrl = isProd
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";

    // Format: PRO-{user_id_prefix}-{timestamp} (Midtrans max 50 chars)
    const shortId = user.id.replace(/-/g, "").slice(0, 24);
    const orderId = `PRO-${shortId}-${Date.now()}`;
    // Callback URLs: pakai Origin header supaya bisa beda per lingkungan (prod vs localhost)
    const origin = req.headers.get("Origin") ?? Deno.env.get("SITE_URL") ?? "http://localhost:4321";
    const payload = {
      transaction_details: { order_id: orderId, gross_amount: 49000 },
      customer_details: { email: user.email },
      item_details: [{ id: "PRO_UPGRADE", price: 49000, quantity: 1, name: "Akses Pro kuitansi.web.id (Lifetime)" }],
      callbacks: {
        finish: `${origin}/riwayat`,
        unfinish: `${origin}/dashboard`,
        error: `${origin}/dashboard`,
      },
    };

    // 3. Request ke Midtrans Snap API
    const res = await fetch(midtransUrl, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Basic ${btoa(serverKey + ":")}`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(await res.text());
    const midtransData = await res.json();

    return new Response(JSON.stringify({ snap_token: midtransData.token }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error: any) {
    const msg = error?.message ?? "Internal error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
