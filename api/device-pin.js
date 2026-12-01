import {db,auth} from 'hatchable';
import crypto from 'node:crypto';
import {hashFx,setFxCookie} from 'lib/fx-auth.js';
export const access='public';
export const methods=['GET','POST'];
const token=()=>crypto.randomBytes(32).toString('hex');
const verify=(secret,pin)=>hashFx('FarmXchange device PIN v1|'+secret+'|'+pin);
export default async function(req,res){
 res.setHeader('Cache-Control','no-store');
 try{
 const device=(String(req.headers?.cookie||'').match(/(?:^|;\s*)__Host-fx_device=([a-f0-9]{64})(?:;|$)/)||[])[1];
 const hash=device?await hashFx(device):'';
 if(req.method==='GET'){
 const q=device?await db.query('SELECT attempts FROM fx_device_pin WHERE device_hash=$1 AND expires_at>now()',[hash]):{rows:[]};
 return res.json({available:!!q.rows[0]&&q.rows[0].attempts<5});
 }
 const {action,pin}=req.body||{};
 if(!/^\d{4}$/.test(pin)||typeof pin!=='string')return res.status(400).json({error:'Enter four digits.'});
 if(action==='setup'){
 const identity=await auth.getUser(req);
 if(!identity?.id||!identity.email)return res.status(401).json({error:'Verify your email to set a PIN.'});
 const secret=token(),account='email:'+identity.id;
 const q=await db.query("WITH added AS (INSERT INTO fx_app_users(id,email) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET email=excluded.email RETURNING id), old AS (DELETE FROM fx_device_pin WHERE device_hash=$5) INSERT INTO fx_device_pin(device_hash,account_id,verifier,expires_at) SELECT $3,id,$4,now()+interval '180 days' FROM added RETURNING account_id",[account,identity.email,await hashFx(secret),await verify(secret,pin),hash]);
 res.setHeader('Set-Cookie','__Host-fx_device='+secret+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=15552000');return res.json({ready:!!q.rows.length});}
 if(action!=='unlock'||!device)return res.status(401).json({error:'Use email verification to continue.'});
 const digest=await verify(device,pin),session=token();
 const q=await db.query("WITH checked AS (UPDATE fx_device_pin SET attempts=CASE WHEN verifier=$2 THEN 0 ELSE attempts+1 END WHERE device_hash=$1 AND attempts<5 AND expires_at>now() RETURNING verifier,account_id) INSERT INTO fx_sessions(token_hash,user_id,expires_at) SELECT $3,account_id,now()+interval '1 day' FROM checked WHERE verifier=$2 RETURNING user_id",[hash,digest,await hashFx(session)]);
 if(!q.rows.length)return res.status(401).json({error:'PIN unavailable or incorrect. Try again or use email.'});
 setFxCookie(res,session,86400);return res.json({ok:true});
 }catch(e){console.error('Device PIN',e.code||e.name);return res.status(500).json({error:'Please try again.'})}
}