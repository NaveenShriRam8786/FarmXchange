import {config,db} from 'hatchable';
import crypto from 'node:crypto';
export const access='public';export const methods=['POST'];
export default async function(req,res){
 const [token,number]=await Promise.all([config.get('TWILIO_AUTH_TOKEN'),config.get('farm_helpline')]);if(!token||!number)return res.status(503).json({error:'Line not configured'});
 const b=typeof req.body==='string'?Object.fromEntries(new URLSearchParams(req.body)):req.body||{};
 const payload='https://farmxchange.in/api/missed-call'+Object.keys(b).sort().map(k=>k+b[k]).join('');
 const expected=crypto.createHmac('sha1',token).update(payload).digest('base64');
 const actual=String(req.headers['x-twilio-signature']||'');if(actual.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(expected),Buffer.from(actual,'ascii')))return res.status(403).json({error:'Invalid signature'});
 if(b.To!==String(number).replace(/[ ()-]/g,'')||!/^CA[a-f\d]{32}$/i.test(b.CallSid))return res.status(400).json({error:'Invalid call'});
 if(/^\+[1-9]\d{7,14}$/.test(b.From))await db.query('INSERT INTO fx_phone_callback(call_sid,phone) VALUES($1,$2) ON CONFLICT(call_sid) DO NOTHING',[b.CallSid,b.From]);
 res.setHeader('Content-Type','text/xml');return res.send('<Response><Reject reason="busy"/></Response>');
}