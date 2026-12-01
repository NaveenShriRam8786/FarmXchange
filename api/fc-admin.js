import {db} from 'hatchable';
export const access='admin';
export const methods=['GET','POST'];
export default async function(req,res){
 const query=async(q,p=[])=>(await db.query(q,p)).rows;
 try{
 if(req.method==='GET')return res.json({orgs:await query('SELECT id,name,kind,partner FROM fc_org ORDER BY name')});
 const b=req.body||{},val=k=>String(b[k]||'').trim(),org=val('org'),v=val('village'),id=val('user_id');
 const bad=()=>res.status(400).json({error:'Check the details and the selected organisation.'});
 if(b.action==='directory'){
 if(!['Office','FPO','CHC','Booth'].includes(b.kind)||!val('name')||!v||!/^https?:\/\//i.test(val('source'))||!/^\+?[\d ()-]{7,20}$/.test(val('phone'))||!val('address'))return bad();
 const r=await query("INSERT INTO fc_org(kind,name,verified_on,villages,address,phone,services,source,hours) VALUES($1,$2,CURRENT_DATE,ARRAY[$3::text],$4,$5,$6,$7,$8) RETURNING id",[b.kind,val('name'),v,val('address'),val('phone'),val('services'),val('source'),val('hours')]);return res.json(r[0])}
 if(b.action==='staff'||b.action==='support'){
 if(!id)return bad();const grant=b.operation==='Grant';if(!grant&&b.operation!=='Revoke')return bad();
 const q=b.action==='staff'?(grant?'INSERT INTO fc_staff(org_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING':'DELETE FROM fc_staff WHERE org_id=$1 AND user_id=$2'):(grant?'INSERT INTO fc_support_staff(user_id) VALUES($1) ON CONFLICT DO NOTHING':'DELETE FROM fc_support_staff WHERE user_id=$1');
 await query(q,b.action==='staff'?[org,id]:[id]);return res.json({ok:true})}
 if(b.action==='machine'||b.action==='private'){
 let fees=['minimum','operator','fuel','transport'].map(k=>Number(b[k]));
 if(fees.some(x=>!Number.isFinite(x)||x<0)||fees[0]<=0||!val('equipment')||(b.action==='private'&&!v))return bad();
 const r=b.action==='machine'?await query("INSERT INTO fc_machine(org_id,equipment_id,min_hire,operator_fee,fuel_fee,transport_fee) SELECT o.id,e.id,$3,$4,$5,$6 FROM fc_org o,equipment e WHERE o.id=$1 AND o.kind IN ('CHC','FPO') AND e.id=$2 AND e.review_state='verified' ON CONFLICT(org_id,equipment_id) DO UPDATE SET min_hire=excluded.min_hire,operator_fee=excluded.operator_fee,fuel_fee=excluded.fuel_fee,transport_fee=excluded.transport_fee RETURNING equipment_id",[org,val('equipment'),...fees]):await query("INSERT INTO fc_private_machine(equipment_id,villages,min_hire,operator_fee,fuel_fee,transport_fee) SELECT id,ARRAY[$2::text],$3,$4,$5,$6 FROM equipment WHERE id=$1 AND review_state='verified' ON CONFLICT(equipment_id) DO UPDATE SET villages=ARRAY(SELECT DISTINCT unnest(fc_private_machine.villages||excluded.villages)),min_hire=excluded.min_hire,operator_fee=excluded.operator_fee,fuel_fee=excluded.fuel_fee,transport_fee=excluded.transport_fee RETURNING equipment_id",[val('equipment'),v,...fees]);return r.length?res.json({ok:true}):bad()}
 if(b.action==='link'){const r=await query("UPDATE fc_org f SET inventory_org_id=c.id FROM fc_org c WHERE f.id=$1 AND f.kind='FPO' AND c.id=$2 AND c.kind='CHC' RETURNING f.id",[org,val('chc')]);return r.length?res.json({ok:true}):bad()}
 if(b.action==='activate'){
 if(!v||!val('hours')||!['staff_ok','machine_ok','hours_ok'].every(k=>b[k]==='on'))return bad();
 const r=await query("WITH ready AS (UPDATE fc_org o SET partner=true,hours=$3,villages=CASE WHEN $2=ANY(villages) THEN villages ELSE array_append(villages,$2) END WHERE id=$1 AND kind<>'Office' AND verified_on IS NOT NULL AND EXISTS(SELECT 1 FROM fc_staff s WHERE s.org_id=o.id) RETURNING id),place AS (INSERT INTO fc_place(village) SELECT $2 FROM ready ON CONFLICT DO NOTHING) INSERT INTO fc_coverage(org_id,village) SELECT id,$2 FROM ready ON CONFLICT DO NOTHING RETURNING org_id",[org,v,val('hours')]);if(!r.length&&!(await query('SELECT 1 FROM fc_coverage WHERE org_id=$1 AND village=$2',[org,v])).length)return bad();return res.json({ok:true})}
 if(b.action==='pause'){await query('DELETE FROM fc_coverage WHERE org_id=$1 AND village=$2',[org,v]);return res.json({ok:true})}
 return bad();
 }catch(e){console.error('Farm Connect onboarding',e.code||e.name);return res.status(400).json({error:'Unable to save. Check that the account, organisation and equipment IDs exist.'})}
}