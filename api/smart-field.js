import {db} from 'hatchable';
import {getFxUser} from 'lib/fx-auth.js';
export const access='public';
export const methods=['POST'];
export default async function(req,res){
 const u=await getFxUser(req), {action,id,token,points,width}=req.body||{};
 const fail=(error,status=400)=>res.status(status).json({error});
 if(!u?.id)return fail('Sign in first.',401);
 const owner=u.role==='Owner',q=async(sql,...args)=>(await db.query(sql,args)).rows[0];
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<85&&Math.abs(p[1])<=180;
 if(action==='plot'&&u.role==='Farmer'){
 const pin=req.body.pin;
 if(pin!==undefined&&!point(pin))return fail('Invalid pin');
 if(pin&&!points)await q('INSERT INTO fx_plots(account,pin) VALUES($1,$2::jsonb) ON CONFLICT(account) DO UPDATE SET pin=excluded.pin',u.id,JSON.stringify(pin));
 if(points){
 if(!Array.isArray(points)||points.length<3||points.length>100||!points.every(point))return fail('Invalid boundary');
 await q('INSERT INTO fx_plots(account,outline,pin) VALUES($1,$2::jsonb,$3::jsonb) ON CONFLICT(account) DO UPDATE SET outline=excluded.outline,pin=coalesce(excluded.pin,fx_plots.pin)',u.id,JSON.stringify(points),pin?JSON.stringify(pin):null)}
 return res.json(await q('SELECT outline,pin FROM fx_plots WHERE account=$1',u.id)||{outline:null})}
 if(action==='preview'){
 const row=owner?await q("UPDATE fx_checkout_slips SET preview_at=now() WHERE field_ticket::text=$1 AND preview_at IS NULL RETURNING booking_ref,field_shape AS outline",token)
 :await q("SELECT booking_ref,field_shape AS outline FROM fx_checkout_slips WHERE account_id=$1 AND booking_ref=$2 AND preview_at IS NOT NULL",u.id,id);
 return row?res.json(row):fail('No active preview. Check the QR or refresh after scanning.',409)}
 if(action==='issue'&&u.role==='Farmer'){
 const row=await q("INSERT INTO fx_field_jobs(booking,outline) SELECT b.id,p.outline FROM bookings b LEFT JOIN fx_plots p ON p.account=b.farmer_user_id WHERE b.id=$1 AND b.farmer_user_id=$2 AND b.status IN ('Confirmed','Equipment Dispatched') ON CONFLICT(booking) DO UPDATE SET outline=COALESCE(excluded.outline,fx_field_jobs.outline) WHERE fx_field_jobs.scanned IS NULL RETURNING ticket",id,u.id);
 return row?res.json(row):fail('QR unavailable or already used.',409)}
 if(action==='scan'&&owner){
 const row=await q("WITH verified AS (UPDATE fx_field_jobs j SET scanned=now(),outline=COALESCE((SELECT outline FROM fx_plots WHERE account=b.farmer_user_id),j.outline) FROM bookings b WHERE b.id=j.booking AND b.owner_user_id=$1 AND NOT EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.decision IN ('Pending','Accepted')) AND j.ticket::text=$2 AND j.scanned IS NULL AND b.status IN ('Confirmed','Equipment Dispatched') AND ($3::bigint IS NULL OR b.id=$3) RETURNING j.booking) UPDATE bookings b SET status=CASE WHEN work_terms IS NULL THEN 'In Progress' ELSE status END FROM verified v WHERE b.id=v.booking RETURNING b.id",u.id,token,id||null);
 return row?res.json(row):fail('Check the QR and booking. An assigned order must be scanned by its field worker.',409)}
 if(action==='gps'&&(owner||u.role==='Field')){
 if(!point(points)||!Number.isFinite(width)||width<0.3||width>30)return fail('Check location and working width.');
 const row=await q("UPDATE fx_field_jobs j SET samples=samples||$3::jsonb,width_m=$4 FROM bookings b WHERE j.booking=b.id AND b.id=$1 AND (EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.worker=$2 AND f.decision='Accepted' AND f.checked_at IS NOT NULL) OR (b.owner_user_id=$2 AND NOT EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.checked_at IS NOT NULL))) AND b.status='In Progress' AND b.meter_end IS NULL AND j.scanned IS NOT NULL AND j.outline IS NOT NULL AND (width_m IS NULL OR width_m=$4) AND jsonb_array_length(samples)<15000 RETURNING j.booking",id,u.id,JSON.stringify([[...points,Date.now(),String(req.body.pass||"").slice(0,36)]]),width);
 return row?res.json(row):fail('Tracking paused. Check work status, width and field boundary.',409)}
 if(action==='attach'&&u.role==='Farmer'){
 const row=await q("UPDATE fx_field_jobs j SET outline=p.outline FROM bookings b JOIN fx_plots p ON p.account=b.farmer_user_id WHERE b.id=j.booking AND b.id=$1 AND b.farmer_user_id=$2 AND p.outline IS NOT NULL AND j.outline IS NULL AND j.scanned IS NOT NULL AND b.status IN ('Confirmed','Equipment Dispatched','In Progress') RETURNING j.booking",id,u.id);
 return row?res.json(row):fail("Save your land in Profile first, then reopen Smart Field.",409)}
 if(action==='report'){
 const row=await q("SELECT b.id,b.start_date,b.status,(NOT EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.checked_at IS NOT NULL)) AS unassigned,b.work_terms IS NOT NULL AS metered,b.meter_start,b.meter_end,j.outline,j.samples,j.width_m,j.scanned FROM fx_field_jobs j JOIN bookings b ON b.id=j.booking WHERE b.id=$1 AND (b.owner_user_id=$2 OR b.farmer_user_id=$2 OR EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.worker=$2 AND f.decision='Accepted' AND f.checked_at IS NOT NULL)) AND j.scanned IS NOT NULL",id,u.id);
 return row?res.json(row):fail('Waiting for the operator to scan the invoice QR.',409)}
 return fail('Unavailable',403)
}