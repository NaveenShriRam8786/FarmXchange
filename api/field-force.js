import {db} from 'hatchable';
import {getFxUser} from 'lib/fx-auth.js';
export const methods=['POST'];
export const access='public';
export default async function(req,res){
 const u=await getFxUser(req),{action,id:order,contact,duty,wage,pct,token}=req.body||{};
 const fail=(error,status=400)=>res.status(status).json({error});
 if(!u?.name||!(u.email||u.phone_verified)||!['Owner','Field'].includes(u.role))return fail('Sign in with your field or owner account.',403);
 const owner=u.role==='Owner',q=async(sql,...a)=>(await db.query(sql,a)).rows;
 if(!owner&&action==='profile'){
 const profile=req.body.profile;
 if(profile!==undefined){
 const {place,skills,rate,unit,availability}=profile||{};
 if(![place,skills,availability].every(v=>typeof v==='string'&&v.trim()&&v.length<=120)||!['Hour','Day','Order','Month'].includes(unit)||!/^\d{1,7}(\.\d{1,2})?$/.test(String(rate))||+rate<=0)return fail('Check work details and expected pay.');
 await q('UPDATE fx_app_users SET field_profile=$2::jsonb WHERE id=$1',u.id,JSON.stringify({place:place.trim(),skills:skills.trim(),rate:+rate,unit,availability:availability.trim()}))
 }
 return res.json((await q('SELECT field_profile AS profile FROM fx_app_users WHERE id=$1',u.id))[0])
 }
 if(action==='list'){
 const jobs=await q(`SELECT b.id,b.status,b.start_date,b.location,e.name AS machine,f.duty,f.decision,f.checked_at,f.received_at,f.wage,f.pct,w.name AS worker,e.owner_name,
 round(coalesce((b.final_bill->>'rent')::numeric,b.quantity*b.rate_snapshot)::numeric*f.pct/100,2) AS commission
 FROM fx_force f JOIN bookings b ON b.id=f.booking JOIN equipment e ON b.equipment_id=e.id JOIN fx_app_users w ON w.id=f.worker WHERE `+(owner?'b.owner_user_id':'f.worker')+'=$1 ORDER BY b.start_date DESC,b.id DESC',u.id);
 return res.json({jobs});
 }
 let id=order;
 if(action==='scan'&&!owner&&!id&&typeof token==='string'){
 const [match]=await q("SELECT j.booking FROM fx_field_jobs j JOIN fx_force f ON j.booking=f.booking WHERE j.ticket::text=$1 AND f.worker=$2 AND f.decision='Accepted' AND f.checked_at IS NULL",token,u.id);
 if(!match)return fail('Accept the assigned order first or check the invoice QR.',409);
 id=match.booking
 }
 if(!Number.isSafeInteger(+id)||+id<1)return fail('Invalid order.');
 let rows=[];
 if(owner&&action==='assign'){
 if(!['Employee','In-charge','Associate'].includes(duty)||![pct,wage].every(n=>/^\d{1,7}(\.\d{1,2})?$/.test(String(n)))||+pct>100||typeof contact!=='string'||!contact.trim())return fail('Check contact, duty and rates.');
 const key=contact.trim().toLowerCase(),phone=/^(?:\+?91)?[6-9]\d{9}$/.test(key)?key.slice(-10):'';
 rows=await q(`INSERT INTO fx_force(booking,worker,duty,wage,pct)
 SELECT b.id,w.id,$4,$5,$6 FROM bookings b JOIN fx_app_users w ON w.role='Field' AND w.name IS NOT NULL AND
 (lower(w.email)=$3 OR ($7<>'' AND w.phone_verified AND right(w.phone,10)=$7))
 WHERE b.id=$1 AND b.owner_user_id=$2 AND b.status IN ('Confirmed','Equipment Dispatched')
 AND NOT EXISTS(SELECT 1 FROM fx_field_jobs WHERE booking=b.id AND scanned IS NOT NULL)
 ON CONFLICT(booking) DO UPDATE SET worker=excluded.worker,duty=excluded.duty,wage=excluded.wage,pct=excluded.pct,decision='Pending'
 WHERE fx_force.decision='Declined' RETURNING booking`,id,u.id,key,duty,wage,pct,phone);
 if(!rows.length)return fail('Check the registered Farm Field Force contact and order availability.',409);
 }else if(owner&&action==='withdraw'){
 rows=await q("UPDATE fx_force f SET decision='Declined' FROM bookings b WHERE f.booking=b.id AND b.id=$1 AND b.owner_user_id=$2 AND f.decision='Pending' AND f.checked_at IS NULL RETURNING booking",id,u.id);
 }else if(!owner){
 if(action==='release')rows=await q("UPDATE fx_force SET decision='Declined' WHERE booking=$1 AND worker=$2 AND decision='Accepted' AND checked_at IS NULL RETURNING booking",id,u.id);
 if(['Accept','Decline'].includes(action))rows=await q("UPDATE fx_force f SET decision=$3 FROM bookings b WHERE f.booking=b.id AND f.booking=$1 AND f.worker=$2 AND f.decision='Pending' AND b.status IN ('Confirmed','Equipment Dispatched') RETURNING f.booking",id,u.id,action==='Accept'?'Accepted':'Declined');
 if(action==='scan'&&typeof token==='string')rows=await q(`WITH locked AS (SELECT booking FROM fx_force WHERE booking=$1 AND worker=$2 AND decision='Accepted' AND checked_at IS NULL FOR UPDATE), checked AS (
 UPDATE fx_field_jobs j SET scanned=now(),outline=coalesce((SELECT outline FROM fx_plots WHERE account=b.farmer_user_id),j.outline)
 FROM bookings b JOIN locked f ON f.booking=b.id WHERE j.booking=b.id AND b.id=$1
 AND j.ticket::text=$3 AND j.scanned IS NULL AND b.status IN ('Confirmed','Equipment Dispatched') RETURNING j.booking),
 marked AS (UPDATE fx_force SET checked_at=now() WHERE booking IN (SELECT booking FROM checked) RETURNING booking)
 UPDATE bookings SET status=CASE WHEN work_terms IS NULL THEN 'In Progress' ELSE status END WHERE id IN (SELECT booking FROM marked) RETURNING id`,id,u.id,token);
 if(action==='received')rows=await q("UPDATE fx_force f SET received_at=now() FROM bookings b WHERE b.id=f.booking AND b.id=$1 AND f.worker=$2 AND b.status='Completed' AND f.checked_at IS NOT NULL AND f.received_at IS NULL RETURNING booking",id,u.id);
 }
 return rows.length?res.json({ok:true,id}):fail('Order unavailable or already updated. Check the invoice and refresh.',409);
}
