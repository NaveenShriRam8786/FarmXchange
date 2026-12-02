import {db} from 'hatchable';
import {getFxUser} from 'lib/fx-auth.js';
export const access='public';export const methods=['GET','POST'];
export default async function(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const u=await getFxUser(req);if(!u?.id)return res.status(401).json({error:'Sign in required'});
 if(req.method==='GET'){const r=await db.query('SELECT photo FROM fx_profile_photo WHERE account_id=$1',[u.id]);return res.json({photo:r.rows[0]?.photo||null})}
 const p=req.body?.photo;if(typeof p!=='string'||p.length>120000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(p))return res.status(400).json({error:'Invalid photo'});
 await db.query('INSERT INTO fx_profile_photo(account_id,photo) VALUES($1,$2) ON CONFLICT(account_id) DO UPDATE SET photo=EXCLUDED.photo',[u.id,p]);return res.json({saved:true});
}