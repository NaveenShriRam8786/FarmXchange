-- Indicative service areas, not verified machine inventory. Preserve existing requests.
INSERT INTO fx_catalog_units(id,type_id,district,town,lat,lng)
SELECT t.id || '-' || p.code,t.id,p.district,p.town,p.lat,p.lng
FROM (SELECT id,row_number() OVER(ORDER BY id)-1 AS idx FROM fx_types) t
CROSS JOIN (VALUES ('TJV','Thanjavur','Thanjavur',10.79,79.14,0),
('MNG','Tiruvarur','Mannargudi',10.66,79.45,1),
('MYL','Mayiladuthurai','Mayiladuthurai',11.1,79.65,2),
('ATT','Salem','Attur',11.6,78.6,3),
('RSP','Namakkal','Rasipuram',11.46,78.17,4),
('MNP','Tiruchirappalli','Manapparai',10.61,78.42,5),
('KRU','Karur','Kulithalai',10.94,78.42,6),
('PLN','Dindigul','Palani',10.45,77.52,7),
('CMU','Theni','Cumbum',9.74,77.28,8),
('MLR','Madurai','Melur',10.03,78.34,9),
('TKS','Tenkasi','Tenkasi',8.96,77.32,10),
('AMB','Tirunelveli','Ambasamudram',8.71,77.45,11),
('VRI','Cuddalore','Virudhachalam',11.52,79.32,12),
('GNG','Viluppuram','Gingee',12.25,79.42,13),
('ARN','Tiruvannamalai','Arani',12.67,79.28,14),
('PAP','Dharmapuri','Pappireddipatti',11.92,78.37,15),
('HOS','Krishnagiri','Hosur',12.74,77.83,16),
('PDU','Pudukkottai','Pudukkottai',10.38,78.82,17),
('PAR','Ramanathapuram','Paramakudi',9.55,78.59,18),
('KOV','Thoothukudi','Kovilpatti',9.17,77.87,19)) p(code,district,town,lat,lng,bucket)
WHERE mod(t.idx,20)=p.bucket OR mod(t.idx+7,20)=p.bucket
ON CONFLICT (id) DO NOTHING;