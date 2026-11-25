ALTER TABLE equipment ADD COLUMN IF NOT EXISTS owner_user_id TEXT REFERENCES fx_app_users(id) ON DELETE SET NULL;
ALTER TABLE equipment ADD COLUMN IF NOT EXISTS image_key TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS farmer_user_id TEXT REFERENCES fx_app_users(id) ON DELETE SET NULL;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS owner_user_id TEXT REFERENCES fx_app_users(id) ON DELETE SET NULL;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS owner_user_id TEXT REFERENCES fx_app_users(id) ON DELETE SET NULL;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS sender_user_id TEXT REFERENCES fx_app_users(id) ON DELETE SET NULL;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reviewer_user_id TEXT REFERENCES fx_app_users(id) ON DELETE SET NULL;
ALTER TABLE payouts ADD COLUMN IF NOT EXISTS owner_user_id TEXT REFERENCES fx_app_users(id) ON DELETE SET NULL;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES fx_app_users(id) ON DELETE CASCADE;
CREATE TABLE IF NOT EXISTS payment_attempts (
 id BIGSERIAL PRIMARY KEY,
 booking_id BIGINT NOT NULL REFERENCES bookings(id),
 farmer_user_id TEXT NOT NULL REFERENCES fx_app_users(id),
 razorpay_order_id TEXT NOT NULL UNIQUE,
 razorpay_payment_id TEXT UNIQUE,
 amount_paise BIGINT NOT NULL,
 currency TEXT NOT NULL DEFAULT 'INR',
 status TEXT NOT NULL DEFAULT 'Created' CHECK (status IN ('Created','Paid','Failed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 paid_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_booking ON payment_attempts(booking_id);