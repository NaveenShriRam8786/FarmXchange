CREATE TABLE fx_catalog_units (
 id text PRIMARY KEY, type_id text NOT NULL REFERENCES fx_types(id), district text NOT NULL,
 town text NOT NULL, lat numeric NOT NULL, lng numeric NOT NULL
);
INSERT INTO fx_catalog_units(id,type_id,district,town,lat,lng)
SELECT t.id || '-' || p.code,t.id,p.district,p.town,p.lat,p.lng FROM fx_types t
CROSS JOIN (VALUES ('POL','Coimbatore','Pollachi',10.66,77.01,0),('ANN','Coimbatore','Annur',11.23,77.11,1),
 ('BHA','Erode','Bhavani',11.45,77.68,2),('UDU','Tiruppur','Udumalaipettai',10.59,77.25,3),
 ('KUM','Thanjavur','Kumbakonam',10.96,79.38,4)) p(code,district,town,lat,lng,bucket)
WHERE p.bucket=0 OR p.bucket=1+mod(right(t.id,3)::int-1,4);
CREATE TABLE fx_catalog_reservations (
 id bigserial PRIMARY KEY, unit_id text NOT NULL REFERENCES fx_catalog_units(id), user_id text NOT NULL REFERENCES fx_app_users(id),
 rental_day date NOT NULL, hours integer NOT NULL CHECK(hours BETWEEN 1 AND 24), rate integer NOT NULL,
 request_key uuid NOT NULL, cancelled boolean NOT NULL DEFAULT false, UNIQUE(user_id,request_key)
);
CREATE UNIQUE INDEX fx_catalog_slot ON fx_catalog_reservations(unit_id,rental_day) WHERE NOT cancelled;