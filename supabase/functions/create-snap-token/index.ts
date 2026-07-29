import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, origin",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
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

    const isProd = Deno.env.get("MIDTRANS_IS_PRODUCTION") === "true";
    const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY");
    if (!serverKey) throw new Error("MIDTRANS_SERVER_KEY not configured");

    const midtransUrl = isProd
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";

    // Format: PRO-{short_id}-{timestamp}
    const shortId = user.id.replace(/-/g, "").slice(0, 24);
    const orderId = `PRO-${shortId}-${Date.now()}`;

    // Insert pending subscription before Snap token — prevents dirty state
    const supabaseAdmin = createClient(
      SUPABASE_URL,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { error: subError } = await supabaseAdmin
      .from("subscriptions")
      .insert({
        user_id: user.id,
        order_id: orderId,
        gross_amount: 10000,
        status: "pending",
      });

    if (subError) {
      console.error("Failed to insert subscription", subError);
      throw new Error("Gagal menyiapkan pembayaran");
    }

    const origin = req.headers.get("Origin") ?? Deno.env.get("SITE_URL") ?? "http://localhost:4321";
    const payload = {
      transaction_details: { order_id: orderId, gross_amount: 10000 },
      customer_details: { email: user.email },
      item_details: [{ id: "PRO_UPGRADE", price: 10000, quantity: 1, name: "Akses Pro kuitansi.web.id (Lifetime)" }],
      callbacks: {
        finish: `${origin}/riwayat`,
        unfinish: `${origin}/dashboard`,
        error: `${origin}/dashboard`,
      },
    };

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
