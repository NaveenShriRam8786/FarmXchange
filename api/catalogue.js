import { db } from "hatchable";
import { getFxUser } from "lib/fx-auth.js";
export const access = "public";
export const methods = ["GET"];
export default async function(req,res){
const user=await getFxUser(req);
if(!user || !(user.email || user.phone_verified) || !user.pincode) return res.status(401).json({error:"Sign in and complete your profile."});
const inventory=await db.query("SELECT (SELECT AVG(r.rating) FROM reviews r WHERE r.equipment_id=equipment.id) AS rating,id,type_id,name,location,service_district,price,unit,capacity,brand,model,round(lat::numeric,2) lat,round(lng::numeric,2) lng,operator_included,review_state,drone_compliant,status,created_at FROM equipment WHERE type_id IS NOT NULL AND review_state='verified' AND status='Available' AND (type_id NOT LIKE 'FX-AP-%' OR drone_compliant)");
const types=await db.query("SELECT t.*,COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.slot) FROM fx_type_images i WHERE i.type_id=t.id),'[]'::jsonb) AS photos FROM fx_types t ORDER BY t.id");
const busy=await db.query("SELECT b.equipment_id,b.start_date,b.end_date FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE e.review_state='verified' AND b.status IN ('Accepted','Confirmed','Equipment Dispatched','In Progress') AND b.end_date>=CURRENT_DATE");
const fleet=await db.query("SELECT u.*, (40 + (('x' || substr(md5(u.id::text),1,6))::bit(24)::int % 10)) / 10.0 AS sample_rating,t.name,p.name AS owner_name,t.hour AS price,'hour' AS unit, u.town || ', ' || u.district AS location,u.district AS service_district,'Available' AS status,true AS catalogue_unit,t.service AS operator_included FROM fx_catalog_units u JOIN fx_types t ON t.id=u.type_id LEFT JOIN fx_app_users p ON p.id=t.catalogue_owner_id ORDER BY u.town");
const occupied=await db.query("SELECT unit_id AS equipment_id,to_char(rental_day,'YYYY-MM-DD') AS start_date,to_char(rental_day,'YYYY-MM-DD') AS end_date FROM fx_catalog_reservations WHERE NOT cancelled AND rental_day >= (now() AT TIME ZONE 'Asia/Kolkata')::date");
return res.json({fleet:fleet.rows,fleetBusy:occupied.rows,types:types.rows,units:inventory.rows.map(e=>({...e,location:e.service_district||'',lat:e.lat==null?null:Number(e.lat),lng:e.lng==null?null:Number(e.lng)})),busy:busy.rows});
}