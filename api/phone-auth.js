import { db, config } from "hatchable";
import crypto from "node:crypto";
import { hashFx, getFxUser, setFxCookie, readFxToken } from "lib/fx-auth.js";

export const access = "public";
export const methods = ["GET","POST"];

function phoneNumber(value) {
  const input=String(value||"").trim();
  if(!/^\+?[\d\s()-]+$/.test(input)) return "";
  const d=input.replace(/\D/g,"");
  const national=d.length===10?d:d.length===12&&d.startsWith("91")?d.slice(2):d.length===11&&d.startsWith("0")?d.slice(1):"";
  return /^[6-9]\d{9}$/.test(national)?"+91"+national:"";
}
async function twilioConfig() {
  try {
    const [sid,token,service]=(await Promise.all([
      config.get("TWILIO_ACCOUNT_SID"),config.get("TWILIO_AUTH_TOKEN"),config.get("TWILIO_VERIFY_SERVICE_SID")
    ])).map(v=>typeof v==="string"?v.trim():"");
    const valid={account:/^AC[0-9a-f]{32}$/i.test(sid),token:/^[0-9a-f]{32}$/i.test(token),service:/^VA[0-9a-f]{32}$/i.test(service)};
    console.log("OTP configuration",JSON.stringify(valid));
    if (!valid.account || !valid.token) return null;
    if (valid.service) return {sid, token, service};
    const response = await fetch("https://verify.twilio.com/v2/Services?PageSize=50", {
      headers: {Authorization: "Basic " + Buffer.from(sid + ":" + token).toString("base64")}
    });
    const data = await response.json();
    console.log("OTP trial service lookup", JSON.stringify({http: response.status, code: data.code || null}));
    if (!response.ok || !Array.isArray(data.services) || data.meta?.next_page_url) return null;
    const matches = data.services.filter(s => s.friendly_name === "Try It Out Verify Service" &&
      s.account_sid === sid && /^VA[0-9a-f]{32}$/i.test(s.sid));
    return matches.length === 1 ? {sid, token, service: matches[0].sid} : null;
  } catch(e) { console.log("OTP configuration read failed",e?.name||"Error"); return null; }
}
class VerifyProviderError extends Error {
  constructor(http,code,stage) { super("Verification provider error"); this.http=http; this.providerCode=code; this.stage=stage; }
}
async function twilioRequest(path,fields,c) {
  let response;
  try {
    const form=Object.entries(fields).map(([k,v])=>encodeURIComponent(k)+"="+encodeURIComponent(v)).join("&");
    response=await fetch("https://verify.twilio.com/v2/Services/"+c.service+"/"+path,{
      method:"POST",
      headers:{
        "Authorization":"Basic "+Buffer.from(c.sid+":"+c.token,"utf8").toString("base64"),
        "Content-Type":"application/x-www-form-urlencoded",
        "Accept":"application/json"
      },
      body:form
    });
  } catch(e) {
    console.log("OTP provider transport failure",JSON.stringify({stage:path,type:e?.name||"Error"}));
    throw new VerifyProviderError(0,null,path);
  }
  const data=await response.json().catch(()=>({}));
  const code=Number.isInteger(Number(data.code))&&data.code!=null?Number(data.code):null;
  const status=["pending","approved","canceled","failed","expired","max_attempts_reached","deleted"].includes(data.status)?data.status:null;
  console.log("OTP provider response",JSON.stringify({stage:path,http:response.status,code,status}));
  if(!response.ok) throw new VerifyProviderError(response.status,code,path);
  return data;
}
function providerFailure(e,res) {
  const code=e.providerCode;
  if(code===575001) return res.status(503).json({error:"SMS verification is not available on the current provider trial account. Please contact support."});
  if(e.http===401||e.http===403||code===20003||code===20404&&e.stage==="Verifications")
    return res.status(503).json({error:"SMS provider configuration or access needs attention. Please contact support."});
  if(code===14111||code===21608) return res.status(400).json({error:"This mobile number must be verified in the SMS provider trial account first."});
  if(e.http===429||[60202,60203,60624].includes(code)) return res.status(429).json({error:"Verification limit reached. Please wait and try again later."});
  if(e.stage==="VerificationCheck"&&e.http===404) return res.status(410).json({error:"OTP expired or no longer valid. Request a new code."});
  if(code===60200) return res.status(400).json({error:"The SMS provider rejected the verification details. Check the mobile number or OTP."});
  return res.status(502).json({error:"SMS verification could not be completed. Please try again or contact support."});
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
      const sent=await twilioRequest("Verifications",{To:phone,Channel:"sms"},twilio);
      if(sent.status!=="pending") return res.status(502).json({error:"The SMS provider did not start a new verification. Please try again later."});
      const mode="twilio", codeHash=null;
      await db.query(
        "INSERT INTO fx_phone_otps(phone,mode,code_hash,expires_at,attempts,sent_at) VALUES($1,$2,$3,now()+interval '5 minutes',0,now()) ON CONFLICT(phone) DO UPDATE SET mode=EXCLUDED.mode,code_hash=EXCLUDED.code_hash,expires_at=EXCLUDED.expires_at,attempts=0,sent_at=now()",
        [phone,mode,codeHash]
      );
      return res.json({ok:true,phone,mode,expires_in_seconds:300,message:"SMS verification requested. Please check your phone for the code."});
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
        const attempt=await db.query("UPDATE fx_phone_otps SET attempts=attempts+1 WHERE phone=$1 AND attempts<5 AND expires_at>now() RETURNING attempts",[phone]);
        if(!attempt.rows.length) return res.status(429).json({error:"OTP expired or attempt limit reached. Request a new code."});
        const result=await twilioRequest("VerificationCheck",{To:phone,Code:code},c);
        valid=result.status==="approved";
      } else {
        return res.status(503).json({error:"Only live SMS verification is accepted. Please request a new OTP."});
      }
      if(!valid) {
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
      if(name.length<2||city.length<2||!state||pincode.length!==6||!["Farmer","Owner","Field"].includes(b.role))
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
    if(e instanceof VerifyProviderError) return providerFailure(e,res);
    console.log("OTP backend error",JSON.stringify({type:e?.name||"Error",code:typeof e?.code==="string"&&/^[A-Z0-9_]{1,12}$/.test(e.code)?e.code:null}));
    return res.status(500).json({error:"Authentication service error. Please try again."});
  }
}