CREATE TABLE fc_org (
 id bigserial PRIMARY KEY, kind text NOT NULL CHECK(kind IN ('CHC','FPO','Office','Booth')), name text NOT NULL,
 partner boolean NOT NULL DEFAULT false, verified_on date, villages text[] NOT NULL DEFAULT '{}', hours text,
 inventory_org_id bigint REFERENCES fc_org(id), address text, phone text, services text, source text NOT NULL,
 CHECK(NOT partner OR (verified_on IS NOT NULL AND kind <> 'Office'))
);
CREATE TABLE fc_staff(org_id bigint REFERENCES fc_org ON DELETE CASCADE,user_id text REFERENCES fx_app_users(id),PRIMARY KEY(org_id,user_id));
CREATE TABLE fc_machine(org_id bigint REFERENCES fc_org ON DELETE CASCADE,equipment_id bigint REFERENCES equipment(id),min_hire numeric NOT NULL DEFAULT 1 CHECK(min_hire>0),operator_fee numeric NOT NULL DEFAULT 0 CHECK(operator_fee>=0),fuel_fee numeric NOT NULL DEFAULT 0 CHECK(fuel_fee>=0),transport_fee numeric NOT NULL DEFAULT 0 CHECK(transport_fee>=0),PRIMARY KEY(org_id,equipment_id));
CREATE TABLE fc_place(village text PRIMARY KEY,lat numeric CHECK(lat BETWEEN -90 AND 90),lng numeric CHECK(lng BETWEEN -180 AND 180));
CREATE TABLE fc_coverage(org_id bigint REFERENCES fc_org ON DELETE CASCADE,village text REFERENCES fc_place(village),PRIMARY KEY(org_id,village));
INSERT INTO fc_place(village,lat,lng) VALUES ('Annur',11.23,77.11),('Anaimalai',10.58,76.94);
INSERT INTO fc_org(kind,name,verified_on,villages,address,phone,services,source)
VALUES ('Office','Office of the Assistant Director of Horticulture, Annur','2026-12-01',ARRAY['Annur'],'Agricultural Extension Centre, Union Office Compound, Annur 641653','04254-264468','Horticulture enquiries','https://coimbatore.nic.in/department-of-horticulture-plantation-crops/'),
('Office','Office of the Assistant Director of Horticulture, Anaimalai','2026-12-01',ARRAY['Anaimalai'],'Agricultural Extension Centre, Union Office Compound, Anaimalai 642104','04253-282977','Horticulture enquiries','https://coimbatore.nic.in/department-of-horticulture-plantation-crops/');