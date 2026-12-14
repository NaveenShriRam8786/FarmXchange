import {db} from "hatchable";
const cash = x => Math.round((x + Number.EPSILON)*100)/100;
function number(x,max=1000000) {
  const n=Number(x);
  if(x==null || x==='' || !Number.isFinite(n) || n<0 || n>max) throw Error("Enter a valid non-negative number.");
  return cash(n);
}
export function amounts(terms,rate,hours,litres=null){
  const rent=cash(rate*hours), fuelLitres=terms.supplier==='Owner'?(litres??cash(hours*terms.burn)):0;
  const fuel=cash(fuelLitres*terms.diesel), operator=cash(hours*terms.operator), wage=cash(hours*terms.wage);
  const commission=cash(rent*.10), fee=cash(rent*.05), payout=cash(rent+fuel+operator-commission);
  return {hours,rent,fuelLitres,fuel,operator,wage,commission,fee,payout,profit:cash(payout-fuel-wage),subtotal:cash(rent+fuel+operator+fee)};
}
export async function operations(user,b,res){
  const bad=(s,n=400)=>res.status(n).json({error:s});
  if(!Number.isSafeInteger(Number(b.id)) || Number(b.id)<1)return bad("Invalid record.");
  if(b.action==="work_photo"){
    const r=await db.query("SELECT p.photo FROM fx_meter_photos p JOIN bookings b ON b.id=p.booking_id WHERE b.id=$1 AND (b.owner_user_id=$2 OR b.farmer_user_id=$2) AND p.stage=$3",[b.id,user.id,b.stage]);
    return r.rows.length?res.json(r.rows[0]):bad("Photo unavailable.",404);
  }
  if(b.action==="work_confirm"){
    const r=await db.query("UPDATE bookings SET bill_confirmed=true,status='Completed',completed_at=now() WHERE id=$1 AND farmer_user_id=$2 AND status='In Progress' AND final_bill IS NOT NULL AND NOT bill_confirmed RETURNING id",[b.id,user.id]);
    return r.rows.length?res.json({ok:true}):bad("Bill unavailable for confirmation.",409);
  }
  if(user.role!=="Owner")return bad("Owner account required.",403);
  let terms,meter,litres=null;
  try{
    if(b.action==="work_settings"){
      if(!['Owner','Farmer'].includes(b.supplier))return bad("Choose a fuel supplier.");
      terms={supplier:b.supplier,burn:number(b.burn,500),diesel:number(b.diesel,500),operator:number(b.operator),wage:number(b.wage),travel:number(b.travel,1440),last:number(b.last),next:number(b.next)};
      if(!Number.isInteger(terms.travel)||terms.next<=terms.last||terms.supplier==='Owner'&&(!terms.diesel||!terms.burn))return bad("Check fuel rates, travel minutes and service readings.");
      const rate=number(b.rate);
      if(!rate || (b.day&&!/^\d{4}-\d{2}-\d{2}$/.test(b.day)))return bad("Check hourly rate and service date.");
      const r=await db.query("UPDATE equipment e SET work_terms=$3::jsonb,price=$4,service_day=$5::date,fuel_included=false,operator_included=($6::numeric=0 AND $7::numeric>0) WHERE e.id=$1 AND owner_user_id=$2 AND lower(unit) IN ('hour','hr','hourly') AND NOT EXISTS (SELECT 1 FROM bookings b WHERE b.equipment_id=e.id AND b.status IN ('Accepted','Confirmed','Equipment Dispatched','In Progress') AND $5::date BETWEEN b.start_date AND b.end_date) RETURNING id",[b.id,user.id,JSON.stringify(terms),rate,b.day||null,terms.operator,terms.wage]);
      return r.rows.length?res.json({ok:true}):bad("Select your hourly machine and a free service day.",409);
    }
    meter=number(b.meter);if(b.litres!=null&&b.litres!=='')litres=number(b.litres);
  }catch(e){if(e.code)throw e;return bad(e.message)}
  const start=b.action==='work_start';
  if(!start&&b.action!=='work_end')return bad("Unknown operation.");
  if(typeof b.photo!=='string'||b.photo.length>100000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(b.photo))return bad("Attach a meter photo.");
  const r=await db.query("SELECT * FROM bookings WHERE id=$1 AND owner_user_id=$2 AND work_terms IS NOT NULL",[b.id,user.id]);
  const row=r.rows[0];if(!row)return bad("Booking unavailable.",404);
  if(!start && (row.meter_start==null || meter<=Number(row.meter_start)))return bad("End reading must exceed the start reading.");
  const bill=start?null:amounts(row.work_terms,Number(row.rate_snapshot),cash(meter-Number(row.meter_start)),litres);
  if(bill){bill.total=cash(bill.subtotal+Number(row.delivery_charges)+Number(row.security_deposit));bill.balance=cash(bill.total-Number(row.total_amount));}
  const sql=start?"UPDATE bookings SET meter_start=$3,status='In Progress' WHERE EXISTS(SELECT 1 FROM fx_field_jobs WHERE booking=$1 AND scanned IS NOT NULL) AND id=$1 AND owner_user_id=$2 AND status IN ('Confirmed','Equipment Dispatched') AND meter_start IS NULL RETURNING id":"UPDATE bookings SET meter_end=$3,final_bill=$4::jsonb WHERE id=$1 AND owner_user_id=$2 AND status='In Progress' AND meter_end IS NULL RETURNING id";
  const args=start?[b.id,user.id,meter]:[b.id,user.id,meter,JSON.stringify(bill)];
  const stage=args.push(start?'start':'end'),photo=args.push(b.photo);
  const saved=await db.query("WITH changed AS ("+sql+") INSERT INTO fx_meter_photos(booking_id,stage,photo) SELECT id,$"+stage+",$"+photo+" FROM changed RETURNING booking_id",args);
  return saved.rows.length?res.json({ok:true}):bad("Booking has changed. Refresh and check its status.",409);
}