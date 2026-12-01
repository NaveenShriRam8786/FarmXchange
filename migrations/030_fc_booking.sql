ALTER TABLE bookings ADD COLUMN fc_org_id bigint REFERENCES fc_org(id),
 ADD COLUMN fc_inventory_id bigint REFERENCES fc_org(id), ADD COLUMN fc_group uuid,
 ADD COLUMN fc_created_by text REFERENCES fx_app_users(id), ADD COLUMN fc_consent_at timestamptz,
 ADD COLUMN fc_min_hire numeric, ADD COLUMN fc_acres numeric, ADD COLUMN fc_operator numeric DEFAULT 0, ADD COLUMN fc_fuel numeric DEFAULT 0,
 ADD COLUMN fc_proposal jsonb, ADD COLUMN fc_private boolean NOT NULL DEFAULT false;
CREATE INDEX fc_group_bookings ON bookings(fc_group) WHERE fc_group IS NOT NULL;
CREATE TABLE fc_private_machine(
 equipment_id bigint PRIMARY KEY REFERENCES equipment(id), villages text[] NOT NULL,
 min_hire numeric NOT NULL CHECK(min_hire>0), operator_fee numeric NOT NULL DEFAULT 0 CHECK(operator_fee>=0),
 fuel_fee numeric NOT NULL DEFAULT 0 CHECK(fuel_fee>=0), transport_fee numeric NOT NULL DEFAULT 0 CHECK(transport_fee>=0)
);