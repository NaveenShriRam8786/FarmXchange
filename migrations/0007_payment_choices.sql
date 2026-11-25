ALTER TABLE bookings ADD COLUMN payment_channel text;
CREATE TABLE fx_wallet_accounts (user_id text PRIMARY KEY REFERENCES fx_app_users(id), balance_paise bigint NOT NULL DEFAULT 0 CHECK(balance_paise>=0));
CREATE TABLE fx_wallet_entries (id bigserial PRIMARY KEY,user_id text NOT NULL REFERENCES fx_app_users(id),booking_id bigint UNIQUE REFERENCES bookings(id),amount_paise bigint NOT NULL,reference text NOT NULL UNIQUE,created_at timestamptz NOT NULL DEFAULT now());
CREATE FUNCTION fx_rental_payment(bid bigint, actor text, choice text) RETURNS text LANGUAGE plpgsql AS $$
DECLARE b bookings%ROWTYPE; amount bigint; ref text; machine text;
BEGIN
 SELECT * INTO b FROM bookings WHERE id=bid FOR UPDATE;
 IF NOT FOUND THEN RETURN 'Booking unavailable'; END IF;
 IF choice='collect' THEN
  IF b.owner_user_id<>actor OR b.payment_channel IS DISTINCT FROM 'cash' THEN RETURN 'Cash collection unavailable';END IF;
  IF b.payment_status='Paid' THEN RETURN 'ok'; END IF;
  IF b.status NOT IN ('Confirmed','Equipment Dispatched','In Progress','Completed') THEN RETURN 'Rental unavailable'; END IF;
  ref := 'CASH-'||bid;
 ELSE
  IF b.farmer_user_id<>actor THEN RETURN 'Booking unavailable';END IF;
  IF choice IN ('cash','wallet') AND b.payment_channel=choice AND b.status='Confirmed' THEN RETURN 'ok';END IF;
  IF b.status<>'Accepted' OR b.expires_at<=now() OR b.payment_status='Paid' OR EXISTS(SELECT 1 FROM payment_attempts WHERE booking_id=bid AND status IN ('Created','Paid')) OR b.payment_channel='online' THEN RETURN 'Checkout unavailable for this booking';END IF;
  IF choice='cash' THEN UPDATE bookings SET payment_channel='cash',status='Confirmed',payment_status='Cash due' WHERE id=bid;RETURN 'ok';END IF;
  IF choice<>'wallet' THEN RETURN 'Unknown payment choice';END IF;
  amount := round(b.total_amount*100);
  UPDATE fx_wallet_accounts SET balance_paise=balance_paise-amount WHERE user_id=actor AND balance_paise>=amount AND amount>0;
  IF NOT FOUND THEN RETURN 'Insufficient wallet credit';END IF;
  ref := 'WALLET-'||bid;
  INSERT INTO fx_wallet_entries(user_id,booking_id,amount_paise,reference) VALUES(actor,bid,-amount,ref);
 END IF;
 SELECT name INTO machine FROM equipment WHERE id=b.equipment_id;
 INSERT INTO transactions(booking_id,farmer_name,equipment_name,rental_date,gross_amount,commission,deductions,net_amount,status,transaction_ref,owner_user_id) VALUES(bid,b.farmer_name,machine,b.start_date,b.base_amount,round(b.base_amount*.1,2),0,b.base_amount-round(b.base_amount*.1,2),'Paid',ref,b.owner_user_id);
 UPDATE bookings SET payment_channel=CASE WHEN choice='collect' THEN 'cash' ELSE 'wallet' END,payment_status='Paid',status=CASE WHEN choice='wallet' THEN 'Confirmed' ELSE status END WHERE id=bid;
 RETURN 'ok';
END $$;
CREATE FUNCTION fx_request_notice() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO notifications(user_id,role,title,body) VALUES(NEW.farmer_user_id,'Farmer','Booking request received','Request #FX-'||NEW.id||' received. Total ₹'||NEW.total_amount||'. Awaiting owner approval.' );
 RETURN NEW;
END $$;
CREATE TRIGGER fx_request_notice_trigger AFTER INSERT ON bookings FOR EACH ROW EXECUTE FUNCTION fx_request_notice();