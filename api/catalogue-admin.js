import { db } from "hatchable";
export const access = "admin";
export const methods = ["GET","POST"];
export default async function(req,res){
 if(req.method==="GET"){const types=await db.query("SELECT t.id,t.name,t.category,t.hour,t.specs,(SELECT count(*) FROM fx_type_images i WHERE i.type_id=t.id)::int photos FROM fx_types t ORDER BY t.id");const listings=await db.query("SELECT id,type_id,name,owner_name,service_district,review_state,drone_compliant FROM equipment ORDER BY created_at DESC LIMIT 500");return res.json({types:types.rows,listings:listings.rows})}
 const b=req.body||{};
 if(b.action==="review"&&["verified","rejected","pending"].includes(b.state)){const r=await db.query("UPDATE equipment SET review_state=$1,drone_compliant=$2 WHERE id=$3 AND (type_id IS NOT NULL OR $1<>'verified') RETURNING id",[b.state,b.state==="verified"&&b.compliant===true,Number(b.id)]);if(!r.rows.length)return res.status(409).json({error:"Assign a catalogue type before approval."});return res.json({ok:true})}
 if(b.action==="type"&&Number.isInteger(b.hour)&&b.hour>0&&b.hour<100000&&(!b.source||/^https:\/\//i.test(b.source))&&(!(b.brand||b.model||b.detail)||b.source)){const r=await db.query("UPDATE fx_types SET hour=$1,specs=$2::jsonb WHERE id=$3 RETURNING id",[b.hour,JSON.stringify({brand:String(b.brand||"").slice(0,100),model:String(b.model||"").slice(0,100),detail:String(b.detail||"").slice(0,1200),source:String(b.source||"").slice(0,2000)}),b.id]);if(r.rows.length)return res.json({ok:true})}
 return res.status(400).json({error:"Check the rate, model source, and selected record."})
}