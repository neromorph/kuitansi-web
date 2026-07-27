import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // 1. Verifikasi Auth User
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: req.headers.get("Authorization")! } } }
    );
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) throw new Response("Unauthorized", { status: 401 });

    // 2. Siapkan Payload Midtrans
    const isProd = Deno.env.get("MIDTRANS_IS_PRODUCTION") === "true";
    const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY");
    if (!serverKey) throw new Error("MIDTRANS_SERVER_KEY not configured");

    const midtransUrl = isProd
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";

    // Format: PRO-{user_id}-{timestamp} (penting untuk di-parsing di webhook nanti)
    const orderId = `PRO-${user.id}-${Date.now()}`;
    const payload = {
      transaction_details: { order_id: orderId, gross_amount: 49000 },
      customer_details: { email: user.email },
      item_details: [{ id: "PRO_UPGRADE", price: 49000, quantity: 1, name: "Akses Pro kuitansi.web.id (Lifetime)" }]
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
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
