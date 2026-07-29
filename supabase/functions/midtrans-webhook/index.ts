import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

async function calculateHash(text: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-512", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req) => {
  try {
    const body = await req.json();
    const { order_id, status_code, gross_amount, signature_key, transaction_status, transaction_id, payment_type, payment_method } = body;
    const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY") ?? "";

    // 1. Verifikasi Signature
    const rawString = `${order_id}${status_code}${gross_amount}${serverKey}`;
    const hashed = await calculateHash(rawString);
    if (hashed !== signature_key) {
      console.error("Invalid Midtrans signature");
      return new Response("Invalid signature", { status: 400 });
    }

    // 2. Map status
    let newStatus = "pending";
    if (transaction_status === "settlement" || transaction_status === "capture") {
      if (body.fraud_status === "accept") newStatus = "active";
    } else if (["cancel", "deny", "expire"].includes(transaction_status)) {
      newStatus = "failed";
    } else if (transaction_status === "refund" || transaction_status === "partial_refund") {
      newStatus = "refunded";
    }

    // 3. Update subscriptions table
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { error } = await supabaseAdmin
      .from("subscriptions")
      .update({
        status: newStatus,
        paid_at: newStatus === "active" ? new Date().toISOString() : null,
      })
      .eq("order_id", order_id);

    if (error) {
      console.error("Failed to update subscription", error);
      throw error;
    }

    return new Response(JSON.stringify({ status: "ok" }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err: any) {
    return new Response(err.message, { status: 500 });
  }
});
