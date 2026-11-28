ALTER TABLE fx_types ADD COLUMN catalogue_owner_id text REFERENCES fx_app_users(id);
UPDATE fx_types SET catalogue_owner_id=(SELECT id FROM fx_app_users WHERE lower(email)='krytheratechnologies@gmail.com' AND role='Owner') WHERE catalogue_owner_id IS NULL;
ALTER TABLE fx_catalog_reservations ADD COLUMN owner_decision text NOT NULL DEFAULT 'Pending' CHECK(owner_decision IN ('Pending','Accepted','Declined'));
ALTER TABLE fx_catalog_requests ADD COLUMN owner_decision text NOT NULL DEFAULT 'Pending' CHECK(owner_decision IN ('Pending','Accepted','Declined'));