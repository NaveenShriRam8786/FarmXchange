CREATE TABLE fx_catalog_requests (
 id bigserial PRIMARY KEY, user_id text NOT NULL REFERENCES fx_app_users(id), type_id text NOT NULL REFERENCES fx_types(id),
 rental_day date NOT NULL, hours integer NOT NULL CHECK (hours BETWEEN 1 AND 24), location text NOT NULL,
 hourly_estimate integer NOT NULL, request_key text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id, request_key)
);
CREATE FUNCTION fx_payment_receipt_message() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.payment_status='Paid' AND OLD.payment_status IS DISTINCT FROM 'Paid' AND NEW.status='Confirmed' THEN
 INSERT INTO messages(booking_id,sender_role,sender_name,body) VALUES(NEW.id,'System','FarmXchange',format('Booking FX-%s confirmed. Payment received: INR %s. Your receipt is available in My bookings.',NEW.id,NEW.total_amount));
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER fx_paid_receipt AFTER UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION fx_payment_receipt_message();
CREATE TABLE fx_receipt_delivery(booking_id bigint PRIMARY KEY REFERENCES bookings(id), claimed_at timestamptz NOT NULL DEFAULT now(), sent_at timestamptz);