import { db } from "hatchable";
export const access = "public";
export const methods = ["GET"];
export default async function(req,res){
const inventory=await db.query("SELECT id,type_id,name,location,service_district,price,unit,capacity,brand,model,round(lat::numeric,2) lat,round(lng::numeric,2) lng,operator_included,review_state,drone_compliant,status,created_at FROM equipment WHERE type_id IS NOT NULL AND review_state='verified' AND status='Available' AND (type_id NOT LIKE 'FX-AP-%' OR drone_compliant)");
const types=await db.query("SELECT t.*,COALESCE((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.slot) FROM fx_type_images i WHERE i.type_id=t.id),'[]'::jsonb) AS photos FROM fx_types t ORDER BY t.id");
const busy=await db.query("SELECT b.equipment_id,b.start_date,b.end_date FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE e.review_state='verified' AND b.status IN ('Accepted','Confirmed','Equipment Dispatched','In Progress') AND b.end_date>=CURRENT_DATE");
return res.json({types:types.rows,units:inventory.rows.map(e=>({...e,location:e.service_district||'',lat:e.lat==null?null:Number(e.lat),lng:e.lng==null?null:Number(e.lng)})),busy:busy.rows});
}