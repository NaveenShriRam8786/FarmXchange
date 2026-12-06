import { db } from "hatchable";
import { getFxUser } from "lib/fx-auth.js";
export const access = "public";
export const methods = ["POST"];
const money = value => Math.round(Number(value)*100)/100;
const uuid = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value || "");
const blocked = "('Accepted','Confirmed','In Progress','Equipment Dispatched')";
function stop(msg,code=400){throw Object.assign(new Error(msg),{http:code})}
async function rows(q,args){return (await db.query(q,args)).rows}
const scope = " AND o.partner AND o.verified_on IS NOT NULL AND EXISTS(SELECT 1 FROM fc_coverage c WHERE c.org_id=o.id AND lower(c.village)=lower($2))";
const active = " e.status='Available' AND e.review_state='verified' AND e.owner_user_id IS NOT NULL AND ((e.category NOT IN ('Advanced and Precision','Advanced and Precision Agriculture') AND lower(e.name) NOT LIKE '%drone%') OR e.drone_compliant)";
async function machines(org,village){
 const base = "SELECT e.id,e.name,e.price,e.unit,e.deposit,e.owner_user_id,m.min_hire,m.operator_fee,m.fuel_fee,m.transport_fee,";
 const institutional = base+"o.id AS inventory,o.name AS provider,false AS private FROM fc_machine m JOIN fc_org o ON o.id=m.org_id JOIN equipment e ON e.id=m.equipment_id WHERE "+active+scope+" AND (o.id=COALESCE($4::bigint,$1::bigint) OR $3 IN ('FPO','Booth'))";
 const independent = base+"NULL::bigint AS inventory,e.owner_name AS provider,true AS private FROM fc_private_machine m JOIN equipment e ON e.id=m.equipment_id WHERE "+active+" AND EXISTS (SELECT 1 FROM unnest(m.villages) v WHERE lower(v)=lower($2)) AND $3 IN ('FPO','Booth')";
 return rows(institutional+" UNION ALL "+independent+" ORDER BY name,provider",[org.id,village,org.kind,org.inventory_org_id]);
}
function interval(start,end){
 if(!/^\d{4}-\d{2}-\d{2}T\d\d:\d\d$/.test(start)||!/^\d{4}-\d{2}-\d{2}T\d\d:\d\d$/.test(end))stop("Choose a future slot.");
 const a=Date.parse(start+":00+05:30"), b=Date.parse(end+":00+05:30");
 if(!Number.isFinite(a)||!Number.isFinite(b)||a<=Date.now()||b<=a||b-a>31*86400000)stop("Choose a future slot.");
 return {start,end,begins:new Date(a).toISOString(),ends:new Date(b).toISOString(),hours:Math.ceil((b-a)/3600000)};
}
function quote(machine, time, acres, proposedRate){
 const unit=String(machine.unit).toLowerCase(), rate=Number(proposedRate??machine.price);
 if(!Number.isFinite(rate)||rate<=0||rate>10000000)stop("Enter a valid rate.");
 const qty=Math.max(Number(machine.min_hire)||1,/hour|^hr$/.test(unit)?time.hours:/acre/.test(unit)?acres:Math.ceil(time.hours/24));
 const operator=Number(machine.operator_fee||0),fuel=Number(machine.fuel_fee||0),transport=Number(machine.transport_fee||0),deposit=Number(machine.deposit||0);
 const base=money(rate*qty),fee=money(base*.05);
 return {rate,unit:machine.unit,qty,base,operator,fuel,transport,deposit,fee,total:money(base+operator+fuel+transport+deposit+fee)};
}
async function exists(list,time,equipment,skip){
 if(list.some(x=>x.begins<time.ends&&x.ends>time.begins))stop("Choose separate slots for each farmer.");
 if((await rows("SELECT id FROM bookings WHERE equipment_id=$1 AND status IN "+blocked+" AND begins<$3 AND ends>$2 AND ($4::bigint IS NULL OR id<>$4) LIMIT 1",[equipment,time.begins,time.ends,skip||null])).length)stop("This slot has already been booked.",409);
}
const authority="(b.owner_user_id=$1 OR EXISTS(SELECT 1 FROM fc_staff s JOIN fc_org o ON o.id=s.org_id WHERE s.user_id=$1 AND s.org_id=b.fc_inventory_id AND o.partner AND o.verified_on IS NOT NULL))";
export default async function(req,res){
 try{
 const u=await getFxUser(req);if(!u?.id||!u.name||!(u.phone_verified||u.email))stop("Sign in to continue.",401);
 const d=req.body||{}, act=d.action;
 const membership="SELECT o.id,o.name,o.kind,ARRAY(SELECT c.village FROM fc_coverage c WHERE c.org_id=o.id ORDER BY c.village) AS villages FROM fc_org o JOIN fc_staff s ON s.org_id=o.id WHERE s.user_id=$1 AND o.partner AND o.verified_on IS NOT NULL AND o.kind IN ('CHC','FPO')";
 if(act==="partners")return res.json({orgs:await rows(membership+" ORDER BY o.name",[u.id])});
 if(act==="work"){
 const org=d.org==null?null:String(d.org);
 if(org!==null && (!/^\d+$/.test(org)||!(await rows(membership+" AND o.id=$2",[u.id,org])).length))stop("Organisation permission required.",403);
 const list=await rows("SELECT b.id,b.fc_group,b.equipment_id,b.fc_private,b.fc_inventory_id,b.quantity,b.start_date,b.end_date,b.begins,b.ends,b.status,b.total_amount,b.rate_snapshot,b.unit_snapshot,b.location,b.fc_acres,b.fc_proposal,b.farmer_name,e.name,b.farmer_user_id=$1 AS mine,"+authority+" AS manage FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE ($2::bigint IS NULL OR b.fc_org_id=$2 OR b.fc_inventory_id=$2) AND b.fc_org_id IS NOT NULL AND (b.farmer_user_id=$1 OR "+authority+" OR EXISTS(SELECT 1 FROM fc_staff s JOIN fc_org o ON o.id=s.org_id WHERE s.org_id=b.fc_org_id AND s.user_id=$1 AND o.partner AND o.verified_on IS NOT NULL)) ORDER BY b.id DESC LIMIT 250",[u.id,org]);return res.json({list});
 }
 if(act==="decision"){
 const b=(await rows("SELECT b.*,e.unit,"+authority+" AS manage FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE b.id=$2 AND b.fc_org_id IS NOT NULL AND (b.farmer_user_id=$1 OR "+authority+")",[u.id,String(d.booking)]))[0];
 if(!b)stop("Request unavailable.",404);
 let changed=[];
 if(["accept","decline"].includes(d.choice)&&b.manage){
 const flag=d.choice==="accept"?"Accepted":"Rejected";
 changed=await rows("UPDATE bookings b SET status=$3,expires_at=CASE WHEN $3='Accepted' THEN now()+interval '30 minutes' END WHERE (b.id=$2 OR ($4::uuid IS NOT NULL AND b.fc_group=$4)) AND "+authority+" AND b.status='Pending' AND ($3='Rejected' OR b.begins>now()) AND ($4::uuid IS NULL OR $3='Rejected' OR NOT EXISTS(SELECT 1 FROM bookings g WHERE g.fc_group=$4 AND g.status='Pending' AND g.begins<=now())) RETURNING b.id",[u.id,b.id,flag,b.fc_group]);
 }else if(d.choice==="propose"&&b.manage&&b.status==="Pending"){
 const t=interval(d.start,d.end);await exists([],t,b.equipment_id,b.id);
 const rate=Number(d.rate);if(!Number.isFinite(rate)||rate<=0||rate>1e7)stop("Enter a valid rate.");
 const min=Number(b.fc_min_hire||1);
 const q=quote({unit:b.unit_snapshot,min_hire:min,operator_fee:b.fc_operator,fuel_fee:b.fc_fuel,transport_fee:b.delivery_charges,deposit:b.security_deposit},t,Number(b.fc_acres||1),rate);
 const p={...t,...q,version:crypto.randomUUID()};
 changed=await rows("UPDATE bookings b SET status='Change proposed',fc_proposal=$3::jsonb WHERE b.id=$2 AND b.status='Pending' AND "+authority+" RETURNING b.id",[u.id,b.id,JSON.stringify(p)]);
 }else if(["confirm","reject"].includes(d.choice)&&b.farmer_user_id===u.id&&b.status==="Change proposed"){
 const p=b.fc_proposal;if(!p||p.version!==d.version)stop("Review the latest proposal.",409);
 if(d.choice==="confirm"&&Date.parse(p.begins)<=Date.now())stop("Choose a future slot.");
 changed=await rows("UPDATE bookings SET status=$4,fc_proposal=NULL,begins=$5,ends=$6,start_date=$7,end_date=$8,rate_snapshot=$9,quantity=$10,base_amount=$11,platform_fee=$12,total_amount=$13,expires_at=CASE WHEN $4='Accepted' THEN now()+interval '30 minutes' END WHERE id=$1 AND farmer_user_id=$2 AND status='Change proposed' AND fc_proposal->>'version'=$3 RETURNING id",[b.id,u.id,p.version,d.choice==="confirm"?"Accepted":"Rejected",d.choice==="confirm"?p.begins:b.begins,d.choice==="confirm"?p.ends:b.ends,d.choice==="confirm"?p.start.slice(0,10):b.start_date,d.choice==="confirm"?p.end.slice(0,10):b.end_date,d.choice==="confirm"?p.rate:b.rate_snapshot,d.choice==="confirm"?p.qty:b.quantity,d.choice==="confirm"?p.base:b.base_amount,d.choice==="confirm"?p.fee:b.platform_fee,d.choice==="confirm"?p.total:b.total_amount]);
 }
 if(!changed.length)stop("Request unavailable.",409);return res.json({ids:changed.map(x=>x.id)});
 }
 const village=String(d.village||"").trim(),org=(await rows("SELECT o.*,EXISTS(SELECT 1 FROM fc_staff s WHERE s.org_id=o.id AND s.user_id=$3) AS staff FROM fc_org o WHERE o.id=$1"+scope,[String(d.org),village,u.id]))[0];
 if(!org||!["CHC","FPO","Booth"].includes(org.kind))stop("Partner booking is unavailable here.",404);
 const catalogue=await machines(org,village);
 if(act==="options"){
 const busy=catalogue.length?await rows("SELECT equipment_id,begins,ends FROM bookings WHERE equipment_id=ANY($1::bigint[]) AND status IN "+blocked+" AND ends>now() ORDER BY begins",[catalogue.map(x=>x.id)]):[];
 return res.json({machines:catalogue.map(({owner_user_id,...m})=>m),busy,staff:org.staff,role:u.role});
 }
 if(!["quote","submit"].includes(act))stop("Request unavailable.");
 if(org.kind==="CHC"?u.role!=="Farmer":!org.staff)stop("Organisation permission required.",403);
 if(!uuid(d.key))stop("Invalid booking request.");
 const prior=await rows("SELECT id FROM bookings WHERE fc_created_by=$1 AND fc_org_id=$2 AND fc_group=$3 ORDER BY id",[u.id,org.id,d.key]);
 if(prior.length)return res.json({ids:prior.map(x=>x.id)});
 const m=catalogue.find(x=>String(x.id)===String(d.machine)&&String(x.inventory||"private")===String(d.inventory));if(!m)stop("Equipment is unavailable.");
 const members=d.members;if(!Array.isArray(members)||!members.length||members.length>30||(org.kind!=="FPO"&&members.length!==1))stop("Check the farmer details.");
 const records=[];
 for(const [i,member] of members.entries()){
 const acres=Number(member.acres);if(!Number.isFinite(acres)||acres<=0||acres>100000)stop("Enter a valid acreage.");
 const t=interval(member.start,member.end);await exists(records,t,m.id);
 const q=quote(m,t,acres),local=String(member.village||village).trim();
 if(local.toLowerCase()!==village.toLowerCase()){
 const covered=await rows("SELECT 1 FROM fc_coverage WHERE org_id=$1 AND lower(village)=lower($2)",[org.id,local]);
 if(!covered.length||!(await machines(org,local)).some(x=>String(x.id)===String(m.id)&&String(x.inventory)===String(m.inventory)))stop("This village is outside the service area.");
 }
 let farmer=u;
 if(org.kind==="Booth"&&member.walkin){const name=String(member.walkin).trim();if(!name||name.length>80)stop("Enter a valid farmer name.");farmer={id:null,name};}else if(org.kind!=="CHC"){
 let phone=String(member.phone||"").replace(/[^\d]/g,"");if(!/^(91)?[6-9]\d{9}$/.test(phone))stop("Enter a registered farmer mobile number.");
 farmer=(await rows("SELECT id,name FROM fx_app_users WHERE right(regexp_replace(phone,'[^0-9]','','g'),10)=$1 AND role='Farmer' AND phone_verified AND name<>'' LIMIT 1",[phone.slice(-10)]))[0];
 if(!farmer)stop("Enter a registered farmer mobile number.");
 }
 if(m.owner_user_id===farmer.id)stop("Choose another provider.");
 records.push({...q,...t,village:local,farmer:farmer.id,name:farmer.name,acres,key:"FC-"+d.key+"-"+i});
 }
 const amounts=records.map(({base,operator,fuel,transport,deposit,fee,total,qty,rate,unit})=>({base,operator,fuel,transport,deposit,fee,total,qty,rate,unit}));
 if(act==="quote")return res.json({amounts});
 if(!d.consent||JSON.stringify(d.amounts)!==JSON.stringify(amounts))stop("Review the latest total.",409);
 const result=await rows("INSERT INTO bookings(equipment_id,farmer_name,start_date,end_date,quantity,location,operation,base_amount,delivery_charges,security_deposit,platform_fee,total_amount,status,payment_status,farmer_user_id,owner_user_id,begins,ends,request_key,rate_snapshot,unit_snapshot,fc_org_id,fc_inventory_id,fc_group,fc_created_by,fc_consent_at,fc_acres,fc_operator,fc_fuel,fc_private,fc_min_hire) SELECT $1,j.name,j.begins AT TIME ZONE 'Asia/Kolkata',j.ends AT TIME ZONE 'Asia/Kolkata',j.qty,j.village,'Farm Connect',j.base,j.transport,j.deposit,j.fee,j.total,'Pending','Not paid',j.farmer,$2,j.begins,j.ends,j.key,j.rate,j.unit,$3,$4,$5,$6,now(),j.acres,j.operator,j.fuel,$7,$9 FROM jsonb_to_recordset($8::jsonb) AS j(name text,begins timestamptz,ends timestamptz,qty numeric,village text,base numeric,transport numeric,deposit numeric,fee numeric,total numeric,farmer text,key text,rate numeric,unit text,acres numeric,operator numeric,fuel numeric) ON CONFLICT DO NOTHING RETURNING id",[m.id,m.owner_user_id,org.id,m.inventory,d.key,u.id,m.private,JSON.stringify(records),m.min_hire]);
 const ids=result.length?result:await rows("SELECT id FROM bookings WHERE fc_created_by=$1 AND fc_group=$2 ORDER BY id",[u.id,d.key]);return res.json({ids:ids.map(x=>x.id)});
 }catch(e){if(e.code==="23P01")return res.status(409).json({error:"This slot has already been booked."});if(!e.http)console.error("Farm Connect booking",e.message);return res.status(e.http||500).json({error:e.http?e.message:"Request unavailable."})}
}