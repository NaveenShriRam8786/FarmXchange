ALTER TABLE fx_employee_cards ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}';
ALTER TABLE fx_checkout_slips ADD COLUMN IF NOT EXISTS preferred_method text;
CREATE OR REPLACE FUNCTION fx_cash_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.payment_channel='cash' AND OLD.payment_status IS DISTINCT FROM NEW.payment_status THEN
 INSERT INTO notifications(user_id,role,title,body)
 SELECT uid,kind,CASE WHEN NEW.payment_status='Paid' THEN 'Cash received' ELSE 'Cash due' END,'#FX-'||NEW.id||' · ₹'||NEW.total_amount
 FROM (VALUES(NEW.farmer_user_id,'Farmer'),(NEW.owner_user_id,'Owner')) AS parties(uid,kind) WHERE uid IS NOT NULL;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER fx_cash_event_trigger AFTER UPDATE OF payment_status ON bookings FOR EACH ROW EXECUTE FUNCTION fx_cash_event();
