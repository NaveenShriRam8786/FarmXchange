ALTER TABLE equipment ADD COLUMN photo_keys jsonb NOT NULL DEFAULT '[]', ADD COLUMN lat numeric(6,2), ADD COLUMN lng numeric(6,2);
CREATE TABLE saved_machines(user_id text REFERENCES fx_app_users(id),equipment_id bigint REFERENCES equipment(id),PRIMARY KEY(user_id,equipment_id));
ALTER TABLE fx_app_users ADD COLUMN details jsonb NOT NULL DEFAULT '{}';
ALTER TABLE bookings ADD COLUMN begins timestamptz, ADD COLUMN ends timestamptz, ADD COLUMN expires_at timestamptz, ADD COLUMN request_key text, ADD COLUMN rate_snapshot numeric(12,2), ADD COLUMN unit_snapshot text;
ALTER TABLE bookings DROP CONSTRAINT no_active_overlap;
ALTER TABLE bookings ADD CONSTRAINT no_slot_overlap EXCLUDE USING gist(int8range(equipment_id,equipment_id,'[]') WITH &&,tstzrange(begins,ends,'[)') WITH &&) WHERE(status IN ('Accepted','Confirmed','In Progress','Equipment Dispatched'));
CREATE UNIQUE INDEX unique_request ON bookings(farmer_user_id,request_key);