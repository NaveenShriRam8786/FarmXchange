ALTER TABLE fc_support_ticket DROP CONSTRAINT fc_support_ticket_category_check;
ALTER TABLE fc_support_ticket ADD CHECK(category IN ('Account','Booking','Payment','Cancellation','Equipment arrival','Breakdown','Callback request','Other'));
INSERT INTO fc_place(village,lat,lng) VALUES('Pollachi',10.66,77.01) ON CONFLICT DO NOTHING;
INSERT INTO fc_org(kind,name,verified_on,villages,address,services,source) VALUES
('FPO','Vinayaga Coconut Producer Company Limited',CURRENT_DATE,ARRAY['Pollachi'],'163/2C, Devambadi Valasu, Devambadi, Pollachi 642005','Coconut producer organisation directory enquiry','https://vinayagacpcl.com/contact/'),
('FPO','Coimbatore Coconut Producer Company Limited',CURRENT_DATE,ARRAY['Pollachi'],'Pollachi North, Coimbatore','Coconut producer organisation directory enquiry','https://www.agrimark.tn.gov.in/Infra/fpo'),
('Office','Agricultural Engineering Department, Pollachi',CURRENT_DATE,ARRAY['Pollachi'],'Pollachi, Coimbatore district','Farm mechanisation scheme enquiries','https://coimbatore.nic.in/agricultural-machinery-and-equipment-to-be-provided-at-subsidised-rates/');