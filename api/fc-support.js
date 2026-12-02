import { db } from 'hatchable';
import { getFxUser } from 'lib/fx-auth.js';
export const access='public';
export const methods=['GET','POST'];
const categories=['Account','Booking','Payment','Cancellation','Equipment arrival','Breakdown','Callback request','Other'];
const langs=['en','ta','ml','te','kn','hi'];
const refs={
  FX:{column:'booking_id',query:'SELECT id FROM bookings WHERE id=$1 AND (farmer_user_id=$2 OR owner_user_id=$2)'},
  FC:{column:'reservation_id',query:'SELECT r.id FROM fx_catalog_reservations r JOIN fx_catalog_units u ON u.id=r.unit_id JOIN fx_types t ON t.id=u.type_id WHERE r.id=$1 AND (r.user_id=$2 OR t.catalogue_owner_id=$2)'},
  RQ:{column:'inquiry_id',query:'SELECT r.id FROM fx_catalog_requests r JOIN fx_types t ON t.id=r.type_id WHERE r.id=$1 AND (r.user_id=$2 OR t.catalogue_owner_id=$2)'}
};
export default async function(req,res){
 const fail=(status,error)=>res.status(status).json({error});
 try {
  const user=await getFxUser(req);
  if(!user||!(user.phone_verified||user.email))return fail(401,'Sign in to continue.');
  const staff=(await db.query('SELECT 1 FROM fc_support_staff WHERE user_id=$1',[user.id])).rows.length>0;
  if(req.method==='GET'){
   const rows=await db.query(`SELECT t.id,t.category,t.description,t.language,t.booking_id,t.reservation_id,t.inquiry_id,t.status,t.updated_at,t.requester=$1 AS mine,
    CASE WHEN $2 THEN p.name END AS provider,CASE WHEN $2 THEN p.phone END AS provider_phone,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('message',u.message,'status',u.status,'staff',u.staff,'date',u.created_at) ORDER BY u.id) FROM fc_support_update u WHERE u.ticket_id=t.id),'[]'::jsonb) AS updates
    FROM fc_support_ticket t LEFT JOIN bookings b ON b.id=t.booking_id
    LEFT JOIN fx_catalog_requests r ON r.id=t.inquiry_id LEFT JOIN fx_catalog_reservations v ON v.id=t.reservation_id
    LEFT JOIN fx_catalog_units unit ON unit.id=v.unit_id LEFT JOIN fx_types typ ON typ.id=COALESCE(r.type_id,unit.type_id)
    LEFT JOIN fx_app_users p ON p.id=COALESCE(b.owner_user_id,typ.catalogue_owner_id)
    WHERE t.requester=$1 OR $2 ORDER BY t.updated_at DESC`,[user.id,staff]);
   return res.json({staff,tickets:rows.rows});
  }
  const b=req.body||{},msg=String(b.message||'').trim();
  if(!msg||msg.length>3000)return fail(400,'Enter a description.');
  if(b.action==='create'){
   if(!categories.includes(b.category)||!langs.includes(b.language)||!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/.test(String(b.key)))return fail(400,'Check the request details.');
   let column='',arg='',params=[user.id,b.key,b.category,msg,b.language];
   if(b.ref){
    const link=String(b.ref).match(/^(FX|FC|RQ)-([1-9]\d{0,17})$/);
    if(!link)return fail(400,'Check the booking reference.');
    const kind=refs[link[1]];
    if(!(await db.query(kind.query,[link[2],user.id])).rows.length)return fail(404,'Booking unavailable.');
    column=','+kind.column;arg=',$6';params.push(link[2]);
   }
   const result=await db.query('INSERT INTO fc_support_ticket(requester,request_key,category,description,language'+column+') VALUES($1,$2,$3,$4,$5'+arg+') ON CONFLICT(requester,request_key) DO UPDATE SET request_key=EXCLUDED.request_key RETURNING id',params);
   return res.status(201).json({id:result.rows[0].id});
  }
  if(!/^\d{1,18}$/.test(String(b.id)))return fail(400,'Check the request details.');
  const reopen=b.action==='reopen';
  if(!reopen&&(!staff||b.action!=='update'))return fail(403,'Access denied.');
  const next=reopen?'Open':b.status;
  if(!['Open','In Progress','Resolved'].includes(next))return fail(400,'Check the request details.');
  const changed=await db.query(`WITH changed AS (UPDATE fc_support_ticket SET status=$2,updated_at=now() WHERE id=$1 AND status=$6 AND (CASE WHEN $4 THEN requester=$3 AND status='Resolved' ELSE status<>'Resolved' AND $2 IN ('In Progress','Resolved') END) RETURNING id)
   INSERT INTO fc_support_update(ticket_id,author,staff,status,message) SELECT id,$3,NOT $4,$2,$5 FROM changed RETURNING ticket_id`,[b.id,next,user.id,reopen,msg,b.previous]);
  if(!changed.rows.length)return fail(409,'Refresh the ticket and try again.');
  return res.json({ok:true});
 }catch(err){console.error('Farm Connect support',err.code||err.name);return fail(500,'Support is temporarily unavailable.');}
}