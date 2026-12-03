ALTER TABLE equipment ADD COLUMN work_terms jsonb, ADD COLUMN service_day date;
ALTER TABLE bookings ADD COLUMN work_terms jsonb, ADD COLUMN meter_start numeric, ADD COLUMN meter_end numeric, ADD COLUMN final_bill jsonb, ADD COLUMN bill_confirmed boolean NOT NULL DEFAULT false;
CREATE TABLE fx_meter_photos (
 booking_id bigint REFERENCES bookings(id) ON DELETE CASCADE, stage text NOT NULL,
 photo text NOT NULL, PRIMARY KEY(booking_id,stage)
);
CREATE FUNCTION fx_check_work_slot() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE service_date date; minutes integer;
BEGIN
 IF NEW.work_terms IS NULL OR NEW.status NOT IN ('Pending','Accepted','Confirmed') THEN RETURN NEW; END IF;
 SELECT service_day INTO service_date FROM equipment WHERE id=NEW.equipment_id FOR UPDATE;
 IF service_date BETWEEN (NEW.begins AT TIME ZONE 'Asia/Kolkata')::date AND (NEW.ends AT TIME ZONE 'Asia/Kolkata')::date THEN RAISE EXCEPTION 'Service date conflict' USING ERRCODE='23P01'; END IF;
 minutes := (NEW.work_terms->>'travel')::integer;
 IF EXISTS(SELECT 1 FROM bookings b WHERE b.equipment_id=NEW.equipment_id AND b.id<>NEW.id AND b.status IN ('Accepted','Confirmed','Equipment Dispatched','In Progress') AND b.begins < NEW.ends + make_interval(mins=>minutes) AND b.ends + make_interval(mins=>COALESCE((b.work_terms->>'travel')::integer,0)) > NEW.begins) THEN RAISE EXCEPTION 'Travel or rental conflict' USING ERRCODE='23P01'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER fx_work_slot BEFORE INSERT OR UPDATE OF status ON bookings FOR EACH ROW EXECUTE FUNCTION fx_check_work_slot();
ALTER TABLE bookings ADD COLUMN work_distance_km numeric;