import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

// Ponytail: Gunakan Web Crypto API bawaan Deno/V8 (tidak perlu import library eksternal)
async function calculateHash(text: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-512", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req) => {
  try {
    const body = await req.json();
    const { order_id, status_code, gross_amount, signature_key, transaction_status } = body;
    const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY") ?? "";

    // 1. Verifikasi Signature Key dari Midtrans
    const rawString = `${order_id}${status_code}${gross_amount}${serverKey}`;
    const hashed = await calculateHash(rawString);

    if (hashed !== signature_key) {
      console.error("Invalid Midtrans signature");
      return new Response("Invalid signature", { status: 400 });
    }

    // 2. Proses status sukses
    if (transaction_status === "capture" || transaction_status === "settlement") {
      // Ekstrak user_id dari order_id. Format: PRO-{user_id}-{timestamp}
      // user_id adalah UUID ber-hyphen, jadi gunakan greedy match sampai timestamp terakhir.
      const match = order_id.match(/^PRO-(.+)-\d+$/);
      if (match && match[1]) {
        const userId = match[1];

        // Bypass RLS menggunakan Service Role Key
        const supabaseAdmin = createClient(
          Deno.env.get("SUPABASE_URL") ?? "",
          Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
        );

        const { error } = await supabaseAdmin
          .from("profiles")
          .update({ is_pro: true })
          .eq("id", userId);

        if (error) {
          console.error("Failed to update profile", error);
          throw error;
        }
      }
    }

    // 3. Selalu kembalikan 200 OK ke Midtrans agar tidak di-retry terus menerus
    return new Response(JSON.stringify({ status: "ok" }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(err.message, { status: 500 });
  }
});
