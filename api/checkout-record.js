import {db} from 'hatchable';
import {getFxUser} from 'lib/fx-auth.js';
export const access='public';
export const methods=['POST'];
export default async function(req,res){
 const user=await getFxUser(req);
 if(!user?.id)return res.status(401).json({error:'Sign in to continue.'});
 const d=req.body||{};
 if(!/^FX-BK-[A-F0-9]{12}$/.test(d.id)||typeof d.machine!=='string'||!d.machine.trim()||d.machine.length>200||typeof d.place!=='string'||d.place.length>300||!/^\d{4}-\d{2}-\d{2}$/.test(d.day)||!Number.isFinite(d.total)||d.total<0||d.total>=1e12)return res.status(400).json({error:'Invalid booking details.'});
 const saved=await db.query("INSERT INTO fx_checkout_slips(account_id,booking_ref,machine,locality,rental_day,total,preferred_method,work_acres,field_shape) VALUES ($1,$2,$3,$4,$5,$6,$7,coalesce($8::numeric,(SELECT nullif(details->>'acres','')::numeric FROM fx_plots WHERE account=$1)),(SELECT outline FROM fx_plots WHERE account=$1)) ON CONFLICT(account_id,booking_ref) DO UPDATE SET booking_ref=EXCLUDED.booking_ref WHERE fx_checkout_slips.machine=EXCLUDED.machine AND fx_checkout_slips.rental_day=EXCLUDED.rental_day AND fx_checkout_slips.locality=EXCLUDED.locality AND fx_checkout_slips.total=EXCLUDED.total RETURNING booking_ref,field_ticket",[user.id,d.id,d.machine,d.place,d.day,d.total,String(d.method||"").slice(0,40),/^acres?$/i.test(d.unit)&&Number.isFinite(+d.qty)&&+d.qty>0&&+d.qty<1e7?+d.qty:null]);
 if(!saved.rows.length)return res.status(409).json({error:'Booking reference conflict. Start a new checkout.'});
 return res.json({id:d.id,ticket:saved.rows[0].field_ticket});
}