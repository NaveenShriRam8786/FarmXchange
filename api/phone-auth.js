import { db, config } from "hatchable";
import crypto from "node:crypto";
import { hashFx, getFxUser, setFxCookie, readFxToken } from "lib/fx-auth.js";

export const access = "public";
export const methods = ["GET","POST"];

function phoneNumber(value) {
  const d=String(value||"").replace(/\D/g,"");
  if(d.length===10) return "+91"+d;
  if(d.length===12 && d.startsWith("91")) return "+"+d;
  return "";
}
async function twilioConfig() {
  try {
    const [sid,token,service]=await Promise.all([
      config.get("TWILIO_ACCOUNT_SID"),config.get("TWILIO_AUTH_TOKEN"),config.get("TWILIO_VERIFY_SERVICE_SID")
    ]);
    return sid&&token&&service?{sid,token,service}:null;
  } catch { return null; }
}
async function twilioRequest(path,fields,c) {
  const form=new URLSearchParams(fields);
  const response=await fetch("https://verify.twilio.com/v2/Services/"+c.service+"/"+path,{
    method:"POST",
    headers:{
      "Authorization":"Basic "+btoa(c.sid+":"+c.token),
      "Content-Type":"application/x-www-form-urlencoded"
    },
    body:form.toString()
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.message||"SMS verification provider rejected the request.");
  return data;
}
async function profileFor(req) {
  const u=await getFxUser(req);
  return u?{...u,profile_complete:!!(u.name&&u.city&&u.state&&u.pincode)}:null;
}

export default async function(req,res) {
  try {
    if(req.method==="GET") {
      const user=await profileFor(req);
      return res.json({user,authenticated:!!user});
    }
    const b=req.body||{}, action=String(b.action||"");
    if(action==="start_otp") {
      const phone=phoneNumber(b.phone);
      if(!phone) return res.status(400).json({error:"Enter a valid 10-digit Indian mobile number."});
      const prior=await db.query("SELECT sent_at FROM fx_phone_otps WHERE phone=$1",[phone]);
      if(prior.rows[0] && Date.now()-new Date(prior.rows[0].sent_at).getTime()<60000)
        return res.status(429).json({error:"Please wait 60 seconds before requesting another OTP."});
      const twilio=await twilioConfig();
      if(!twilio) return res.status(503).json({error:"Real SMS verification is not configured yet. Add the three Twilio Verify credentials in Hatchable Setup before signing in."});
      await twilioRequest("Verifications",{To:phone,Channel:"sms"},twilio);
      const mode="twilio", codeHash=null;
      await db.query(
        "INSERT INTO fx_phone_otps(phone,mode,code_hash,expires_at,attempts,sent_at) VALUES($1,$2,$3,now()+interval '5 minutes',0,now()) ON CONFLICT(phone) DO UPDATE SET mode=EXCLUDED.mode,code_hash=EXCLUDED.code_hash,expires_at=EXCLUDED.expires_at,attempts=0,sent_at=now()",
        [phone,mode,codeHash]
      );
      return res.json({ok:true,phone,mode,expires_in_seconds:300,message:"A real verification code has been sent by SMS."});
    }
    if(action==="verify_otp") {
      const phone=phoneNumber(b.phone), code=String(b.code||"").trim();
      if(!phone||!/^\d{6}$/.test(code)) return res.status(400).json({error:"Enter the 6-digit OTP."});
      const q=await db.query("SELECT * FROM fx_phone_otps WHERE phone=$1",[phone]);
      if(!q.rows.length) return res.status(400).json({error:"Request an OTP first."});
      const challenge=q.rows[0];
      if(new Date(challenge.expires_at).getTime()<Date.now()) return res.status(410).json({error:"OTP expired. Request a new code."});
      if(Number(challenge.attempts)>=5) return res.status(429).json({error:"Too many incorrect attempts. Request a new OTP."});
      let valid=false;
      if(challenge.mode==="twilio") {
        const c=await twilioConfig();
        if(!c) return res.status(503).json({error:"SMS provider credentials are not configured."});
        const result=await twilioRequest("VerificationCheck",{To:phone,Code:code},c);
        valid=result.status==="approved";
      } else {
        return res.status(503).json({error:"Only live SMS verification is accepted. Please request a new OTP."});
      }
      if(!valid) {
        await db.query("UPDATE fx_phone_otps SET attempts=attempts+1 WHERE phone=$1",[phone]);
        return res.status(400).json({error:"Incorrect OTP. Please try again."});
      }
      await db.query("DELETE FROM fx_phone_otps WHERE phone=$1",[phone]);
      const found=await db.query("SELECT * FROM fx_app_users WHERE phone=$1",[phone]);
      let user;
      if(found.rows.length) user=found.rows[0];
      else {
        const created=await db.query("INSERT INTO fx_app_users(id,phone,phone_verified) VALUES($1,$2,true) RETURNING *",[crypto.randomUUID(),phone]);
        user=created.rows[0];
      }
      const token=crypto.randomUUID()+"."+crypto.randomUUID();
      await db.query("INSERT INTO fx_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '30 days')",[await hashFx(token),user.id]);
      setFxCookie(res,token,2592000);
      return res.json({ok:true,user:{...user,profile_complete:!!(user.name&&user.city&&user.state&&user.pincode)},mode:challenge.mode});
    }
    if(action==="save_profile") {
      const user=await getFxUser(req);
      if(!user) return res.status(401).json({error:"Verify your mobile number first."});
      const name=String(b.name||"").trim(),city=String(b.city||"").trim(),state=String(b.state||"").trim(),pincode=String(b.pincode||"").replace(/\D/g,"");
      if(user.name && user.role!==b.role) return res.status(409).json({error:'Account role cannot be changed.'});
      if(name.length<2||city.length<2||!state||pincode.length!==6||!["Farmer","Owner"].includes(b.role))
        return res.status(400).json({error:"Enter your name, role, city, state and valid 6-digit PIN code."});
      const q=await db.query("UPDATE fx_app_users SET name=$2,role=$3,city=$4,district=$5,state=$6,pincode=$7,village=$8,details=$9::jsonb,updated_at=now() WHERE id=$1 RETURNING id,phone,name,role,city,district,state,pincode,village,phone_verified,email,details",
        [user.id,name.slice(0,100),b.role,city.slice(0,100),String(b.district||"").slice(0,100),state.slice(0,80),pincode,String(b.village||"").slice(0,100),JSON.stringify(Object.fromEntries(["address","dob","language","acres","crop","other_crops","ownership"].map(k=>[k,String(b[k]||"").slice(0,300)])))]);
      return res.json({ok:true,user:{...q.rows[0],profile_complete:true}});
    }
    if(action==="logout") {
      const token=readFxToken(req);
      if(token) await db.query("DELETE FROM fx_sessions WHERE token_hash=$1",[await hashFx(token)]);
      setFxCookie(res,"",0);
      return res.json({ok:true});
    }
    return res.status(400).json({error:"Unknown authentication action."});
  } catch(e) {
    return res.status(500).json({error:"Authentication service error. Please try again."});
  }
}