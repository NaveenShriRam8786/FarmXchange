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
  const result=await db.query('SELECT card_id,name,role,phone,village,jsonb_array_length(photos) AS photo_count FROM fx_employee_cards WHERE account_id=$1 ORDER BY created_at DESC,card_id',[account]);
  return res.json({employees:result.rows});
 }
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(d.id||''))return fail(400,'Invalid employee.');
 if(d.action==='photos'){
 const result=await db.query('SELECT photos FROM fx_employee_cards WHERE account_id=$1 AND card_id=$2',[account,d.id]);
 return result.rows.length?res.json(result.rows[0]):fail(404,'Employee unavailable.');
 }
 if(d.action!=='add')return fail(400,'Invalid request.');
 const {name,role,phone='',village='',photos=[]}=d;
 if(typeof name!=='string'||!name.trim()||name.length>80||typeof role!=='string'||!role.trim()||role.length>60||typeof village!=='string'||village.length>100||typeof phone!=='string'||(phone&&!/^\+?[\d ()-]{7,20}$/.test(phone))||!Array.isArray(photos)||photos.length>3||photos.some(p=>typeof p!=='string'||p.length>85000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(p)))return fail(400,'Check employee details and photos.');
 await db.query('INSERT INTO fx_employee_cards(account_id,card_id,name,role,phone,village,photos) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb) ON CONFLICT(account_id,card_id) DO NOTHING',[account,d.id,name.trim(),role.trim(),phone.trim(),village.trim(),JSON.stringify(photos)]);
 return res.json({saved:true});
}