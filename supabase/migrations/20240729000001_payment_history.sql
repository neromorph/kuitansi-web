-- Tabel riwayat pembayaran Pro Tier
CREATE TABLE IF NOT EXISTS payment_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    order_id TEXT NOT NULL,
    transaction_id TEXT,
    gross_amount NUMERIC(15,2) NOT NULL,
    payment_type TEXT,
    transaction_status TEXT NOT NULL,
    status_code TEXT,
    payment_method TEXT,
    paid_at TIMESTAMPTZ,
    raw_response JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Index untuk lookup cepat
CREATE INDEX IF NOT EXISTS idx_payment_user_id ON payment_history(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_order_id ON payment_history(order_id);

-- RLS
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;

-- User hanya bisa lihat data pembayaran sendiri
CREATE POLICY "Users can view own payments" 
ON payment_history FOR SELECT 
USING (auth.uid() = user_id);
