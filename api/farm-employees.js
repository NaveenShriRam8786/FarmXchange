import {db} from 'hatchable';
import {getFxUser} from 'lib/fx-auth.js';
export const access='public';
export const methods=['POST'];
export default async function(req,res){
 const fail=(status,error)=>res.status(status).json({error});
 const user=await getFxUser(req);
 if(!user?.id||!(user.phone_verified||user.email)) return fail(401,'Sign in to continue.');
 const d=req.body||{}, account=user.id;
 if(d.action==='list'){
  const result=await db.query('SELECT card_id,name,role,phone,village,details,jsonb_array_length(photos) AS photo_count FROM fx_employee_cards WHERE account_id=$1 ORDER BY created_at DESC,card_id',[account]);
  return res.json({employees:result.rows});
 }
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(d.id||''))return fail(400,'Invalid employee.');
 if(d.action==='photos'){
 const result=await db.query('SELECT photos FROM fx_employee_cards WHERE account_id=$1 AND card_id=$2',[account,d.id]);
 return result.rows.length?res.json(result.rows[0]):fail(404,'Employee unavailable.');
 }
 const info=d.details||{};
 const details={};
 for(const [k,n] of Object.entries({skills:160,note:300,availability:30,review:500,rate:8,stars:1})){
 const v=String(info[k]??'').trim();
 if(v.length>n||(k==='stars'&&v&&!/^[1-5]$/.test(v))||(k==='rate'&&v&&!/^[1-9][0-9]{0,6}$/.test(v)))return fail(400,'Check worker details.');
 details[k]=v;
 }
 if(d.action==='update'){
 const q=await db.query('UPDATE fx_employee_cards SET details=$3::jsonb WHERE account_id=$1 AND card_id=$2 RETURNING card_id',[account,d.id,JSON.stringify(details)]);
 return q.rows.length?res.json({saved:true}):fail(404,'Worker unavailable.');
 }
 if(d.action!=='add')return fail(400,'Invalid request.');
 const {name,role,phone='',village='',photos=[]}=d;
 if(typeof name!=='string'||!name.trim()||name.length>80||typeof role!=='string'||!role.trim()||role.length>60||typeof village!=='string'||village.length>100||typeof phone!=='string'||(phone&&!/^\+?[\d ()-]{7,20}$/.test(phone))||!Array.isArray(photos)||photos.length>3||photos.some(p=>typeof p!=='string'||p.length>85000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(p)))return fail(400,'Check employee details and photos.');
 await db.query('INSERT INTO fx_employee_cards(account_id,card_id,name,role,phone,village,photos,details) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb) ON CONFLICT(account_id,card_id) DO NOTHING',[account,d.id,name.trim(),role.trim(),phone.trim(),village.trim(),JSON.stringify(photos),JSON.stringify(details)]);
 return res.json({saved:true});
}