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
 if(req.body.details!==undefined){
 const data=req.body.details,clean={};
 if(!data||typeof data!=='object')return fail('Invalid details');
 for(const k of ['name','village','site','plot','survey','district','state','acres']){
 const v=data[k]??'';
 if(typeof v!=='string'||v.length>120)return fail('Check land details');
 clean[k]=v.trim()
 }
 if(clean.acres&&(!/^\d{1,7}(\.\d{1,5})?$/.test(clean.acres)||+clean.acres<=0))return fail('Check the land area');
 await q('INSERT INTO fx_plots(account,details) VALUES($1,$2::jsonb) ON CONFLICT(account) DO UPDATE SET details=excluded.details',u.id,JSON.stringify(clean))
 }
 if(pin!==undefined&&!point(pin))return fail('Invalid pin');
 if(pin&&!points)await q('INSERT INTO fx_plots(account,pin) VALUES($1,$2::jsonb) ON CONFLICT(account) DO UPDATE SET pin=excluded.pin',u.id,JSON.stringify(pin));
 if(points){
 if(!Array.isArray(points)||points.length<3||points.length>100||!points.every(point))return fail('Invalid boundary');
 await q('INSERT INTO fx_plots(account,outline,pin) VALUES($1,$2::jsonb,$3::jsonb) ON CONFLICT(account) DO UPDATE SET outline=excluded.outline,pin=coalesce(excluded.pin,fx_plots.pin)',u.id,JSON.stringify(points),pin?JSON.stringify(pin):null)}
 return res.json(await q('SELECT outline,pin,details FROM fx_plots WHERE account=$1',u.id)||{outline:null})}
 const cols='booking_ref,field_shape AS outline,work_pct,work_acres,work_at,preview_at';
 if(action==='slips'&&u.role==='Field')return res.json({items:(await db.query("SELECT booking_ref,machine,field_ticket,work_pct FROM fx_checkout_slips WHERE scanned_by=$1 ORDER BY preview_at DESC",[u.id])).rows});
 if(action==='preview'){
 let row;
 if(u.role==='Field'&&typeof token==='string'){
 row=await q("UPDATE fx_checkout_slips SET preview_at=coalesce(preview_at,now()),scanned_by=$2 WHERE field_ticket::text=$1 AND (scanned_by IS NULL OR scanned_by=$2) RETURNING "+cols+",field_ticket",token,u.id)
 }else if(u.role==='Farmer')row=await q("SELECT "+cols+" FROM fx_checkout_slips WHERE account_id=$1 AND booking_ref=$2",u.id,id);
 return row?res.json(row):fail('Check the invoice or field assignment.',409)}
 if(action==='publish'){
 if(u.role!=='Field')return fail('Farm Field Force only.',403);
 const {pct,acres,previous}=req.body;
 if(!Number.isInteger(pct)||pct<0||pct>100||!Number.isFinite(acres)||acres<=0||acres>=1e7||!(previous===null||Number.isInteger(previous)&&previous>=0&&previous<=100))return fail('Check percentage and field area.');
 const change=' SET work_pct=$3,work_acres=coalesce(work_acres,$4::numeric),work_at=now() ';
 const guard=' AND work_pct IS NOT DISTINCT FROM $5::smallint AND (work_pct IS NULL OR work_pct<$3) RETURNING work_pct,work_acres,work_at';
 let saved;
 if(typeof token==='string')saved=await q('UPDATE fx_checkout_slips'+change+'WHERE field_ticket::text=$1 AND scanned_by=$2 AND preview_at IS NOT NULL'+guard,token,u.id,pct,acres,previous);
 else if(/^[0-9]{1,17}$/.test(id))saved=await q("UPDATE fx_field_jobs j"+change+"WHERE j.booking=$1 AND j.scanned IS NOT NULL AND EXISTS(SELECT 1 FROM bookings b JOIN fx_force f ON f.booking=b.id WHERE b.id=j.booking AND f.worker=$2 AND f.checked_at IS NOT NULL AND f.decision='Accepted' AND b.status='In Progress' AND b.meter_end IS NULL)"+guard,id,u.id,pct,acres,previous);
 return saved?res.json(saved):fail('Reopen this order and check the latest progress and assignment.',409)}
 if(action==='issue'&&u.role==='Farmer'){
 const row=await q("INSERT INTO fx_field_jobs(booking,outline) SELECT b.id,p.outline FROM bookings b LEFT JOIN fx_plots p ON p.account=b.farmer_user_id WHERE b.id=$1 AND b.farmer_user_id=$2 AND b.status IN ('Confirmed','Equipment Dispatched') ON CONFLICT(booking) DO UPDATE SET outline=COALESCE(excluded.outline,fx_field_jobs.outline) WHERE fx_field_jobs.scanned IS NULL RETURNING ticket",id,u.id);
 return row?res.json(row):fail('QR unavailable or already used.',409)}
 if(action==='gps'&&(owner||u.role==='Field')){
 if(!point(points)||!Number.isFinite(width)||width<0.3||width>30)return fail('Check location and working width.');
 const row=await q("UPDATE fx_field_jobs j SET samples=samples||$3::jsonb,width_m=$4 FROM bookings b WHERE j.booking=b.id AND b.id=$1 AND (EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.worker=$2 AND f.decision='Accepted' AND f.checked_at IS NOT NULL) OR (b.owner_user_id=$2 AND NOT EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.checked_at IS NOT NULL))) AND b.status='In Progress' AND b.meter_end IS NULL AND j.scanned IS NOT NULL AND j.outline IS NOT NULL AND (width_m IS NULL OR width_m=$4) AND jsonb_array_length(samples)<15000 RETURNING j.booking",id,u.id,JSON.stringify([[...points,Date.now(),String(req.body.pass||"").slice(0,36)]]),width);
 return row?res.json(row):fail('Tracking paused. Check work status, width and field boundary.',409)}
 if(action==='attach'&&u.role==='Farmer'){
 const row=await q("UPDATE fx_field_jobs j SET outline=p.outline FROM bookings b JOIN fx_plots p ON p.account=b.farmer_user_id WHERE b.id=j.booking AND b.id=$1 AND b.farmer_user_id=$2 AND p.outline IS NOT NULL AND j.outline IS NULL AND j.scanned IS NOT NULL AND b.status IN ('Confirmed','Equipment Dispatched','In Progress') RETURNING j.booking",id,u.id);
 return row?res.json(row):fail("Save your land in Profile first, then reopen Smart Field.",409)}
 if(action==='report'){
 const row=await q("SELECT j.work_pct,j.work_at,coalesce(j.work_acres,CASE WHEN lower(b.unit_snapshot) IN ('acre','acres') THEN b.quantity ELSE (SELECT nullif(details->>'acres','')::numeric FROM fx_plots WHERE account=b.farmer_user_id) END) AS work_acres,b.id,b.start_date,b.status,(NOT EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.checked_at IS NOT NULL)) AS unassigned,b.work_terms IS NOT NULL AS metered,b.meter_start,b.meter_end,j.outline,j.samples,j.width_m,j.scanned FROM fx_field_jobs j JOIN bookings b ON b.id=j.booking WHERE b.id=$1 AND (b.owner_user_id=$2 OR b.farmer_user_id=$2 OR EXISTS(SELECT 1 FROM fx_force f WHERE f.booking=b.id AND f.worker=$2 AND f.decision='Accepted' AND f.checked_at IS NOT NULL)) AND j.scanned IS NOT NULL",id,u.id);
 if(!row&&u.role==='Farmer'&&await q('SELECT id FROM bookings WHERE id=$1 AND farmer_user_id=$2',id,u.id))return res.json({id,work_pct:null,work_at:null});
 return row?res.json(row):fail('Waiting for the operator to scan the invoice QR.',409)}
 return fail('Unavailable',403)
}