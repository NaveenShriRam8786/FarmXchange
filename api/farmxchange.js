import { operations, amounts } from "lib/work-ops.js";
import { db, storage, config } from "hatchable";
import { getFxUser } from "lib/fx-auth.js";

export const access = "public";
export const methods = ["GET","POST"];

const money = n => Math.round(Number(n||0)*100)/100;
const fail = (res,message,code=400) => res.status(code).json({error:message});

export default async function(req,res) {
  try {
    const user=await getFxUser(req);
    if(!user||!(user.phone_verified||user.email)||!user.name||!user.city||!user.state||!user.pincode)
      return fail(res,"Sign in with a verified mobile number and complete your profile.",401);

    await db.query("UPDATE bookings SET status='Cancelled' WHERE status='Accepted' AND expires_at<=now() AND payment_status<>'Paid' AND NOT EXISTS (SELECT 1 FROM payment_attempts p WHERE p.booking_id=bookings.id AND p.status='Created')");
    if(req.method==="GET") {
      const [equipment,bookings,transactions,messages,reviews,payouts,notifications,sums,counts]=await Promise.all([
        db.query("SELECT e.*,EXISTS(SELECT 1 FROM fx_types t WHERE t.catalogue_owner_id=e.owner_user_id) AS approval_required,(SELECT AVG(r.rating) FROM reviews r WHERE r.equipment_id=e.id) AS rating FROM equipment e WHERE status='Available' AND review_state='verified' AND ((category NOT IN ('Advanced and Precision','Advanced and Precision Agriculture') AND lower(name) NOT LIKE '%drone%') OR drone_compliant) OR owner_user_id=$1 ORDER BY created_at DESC",[user.id]),
        db.query(user.role==="Farmer"
          ? "SELECT b.*,(SELECT scanned FROM fx_field_jobs WHERE booking=b.id) AS sf_scanned,(SELECT p.razorpay_payment_id FROM payment_attempts p WHERE p.booking_id=b.id AND p.status='Paid' LIMIT 1) payment_ref,e.name AS equipment_name,e.owner_name FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE b.farmer_user_id=$1 ORDER BY b.created_at DESC LIMIT 100"
          : "SELECT b.*,(SELECT scanned FROM fx_field_jobs WHERE booking=b.id) AS sf_scanned,e.name AS equipment_name,e.owner_name FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE b.owner_user_id=$1 ORDER BY b.created_at DESC LIMIT 100",[user.id]),
        db.query("SELECT * FROM transactions WHERE booking_id IN (SELECT id FROM bookings WHERE status='Completed') AND owner_user_id=$1 ORDER BY rental_date DESC,id DESC LIMIT 100",[user.id]),
        db.query("SELECT m.* FROM messages m JOIN bookings b ON b.id=m.booking_id WHERE b.farmer_user_id=$1 OR b.owner_user_id=$1 ORDER BY m.created_at ASC LIMIT 200",[user.id]),
        db.query("SELECT equipment_id,rating,comment,reviewer_name,created_at FROM reviews ORDER BY created_at DESC LIMIT 200"),
        db.query("SELECT * FROM payouts WHERE owner_user_id=$1 ORDER BY created_at DESC",[user.id]),
        db.query("SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30",[user.id]),
        db.query("SELECT COALESCE(SUM(gross_amount),0) gross,COALESCE(SUM(commission),0) commission,COALESCE(SUM(deductions),0) deductions,COALESCE(SUM(net_amount) FILTER (WHERE status='Paid'),0) received,COALESCE(SUM(net_amount) FILTER (WHERE status='Pending'),0) pending FROM transactions WHERE booking_id IN (SELECT id FROM bookings WHERE status='Completed') AND owner_user_id=$1",[user.id]),
        db.query("SELECT COUNT(*) FILTER (WHERE status='Completed') completed,COUNT(*) FILTER (WHERE status='Pending') pending,COUNT(*) FILTER (WHERE status IN ('Accepted','Confirmed','In Progress','Equipment Dispatched')) active FROM bookings WHERE "+(user.role==="Farmer"?"farmer_user_id":"owner_user_id")+"=$1",[user.id])
      ]);
      const equipmentRows=await Promise.all(equipment.rows.map(async e=>({...e,gallery:await Promise.all((e.photo_keys||[]).map(k=>storage.url(k))),image_url:e.image_key?await storage.url(e.image_key):e.image_url})));
      const saved=await db.query("SELECT equipment_id FROM saved_machines WHERE user_id=$1",[user.id]);const busy=await db.query("SELECT equipment_id,start_date,end_date FROM bookings WHERE status IN ('Accepted','Confirmed','Equipment Dispatched','In Progress') AND end_date>=CURRENT_DATE");const owner=user.role==="Owner";
      const filter=owner?"t.catalogue_owner_id=$1":"r.user_id=$1";
      const requests=await db.query("SELECT r.id,r.hours,r.location,r.rental_day,r.hourly_estimate,r.owner_decision,t.name,t.ta FROM fx_catalog_requests r JOIN fx_types t ON t.id=r.type_id WHERE "+filter+" ORDER BY r.id DESC",[user.id]);
      const reservations=await db.query("SELECT r.id,r.cancelled,r.owner_decision,to_char(r.rental_day,'YYYY-MM-DD') AS day,r.hours,r.rate,u.town,u.district,t.name,t.ta FROM fx_catalog_reservations r JOIN fx_catalog_units u ON u.id=r.unit_id JOIN fx_types t ON t.id=u.type_id WHERE "+filter+" ORDER BY r.id DESC",[user.id]);
      const managed=owner?await db.query("SELECT t.id,t.name,t.ta,t.category,t.hour,t.specs,(SELECT jsonb_agg(i ORDER BY i.slot) FROM fx_type_images i WHERE i.type_id=t.id) photos,array_agg(u.town || ', ' || u.district ORDER BY u.town) places FROM fx_types t JOIN fx_catalog_units u ON u.type_id=t.id WHERE t.catalogue_owner_id=$1 GROUP BY t.id ORDER BY t.category,t.name",[user.id]):{rows:[]};
      const machines=owner?(await db.query("SELECT e.id, COALESCE(max(b.meter_end),0) AS reading, COALESCE(sum((b.final_bill->>'profit')::numeric) FILTER (WHERE b.bill_confirmed),0) AS profit FROM equipment e LEFT JOIN bookings b ON b.equipment_id=e.id WHERE e.owner_user_id=$1 GROUP BY e.id",[user.id])).rows:[];
      const slots=owner?(await db.query("SELECT b.id,b.equipment_id,b.begins,b.ends,b.status,b.location,b.work_terms->>'travel' AS travel FROM bookings b WHERE b.owner_user_id=$1 AND b.status IN ('Pending','Accepted','Confirmed','Equipment Dispatched','In Progress') AND b.ends>=now()-interval '1 day' ORDER BY b.begins",[user.id])).rows:[];
      return res.json({machines,slots,managed:managed.rows,reservations:reservations.rows,requests:requests.rows,saved:saved.rows.map(x=>String(x.equipment_id)),busy:busy.rows,user,equipment:equipmentRows,bookings:bookings.rows,transactions:transactions.rows,messages:messages.rows,reviews:reviews.rows,payouts:payouts.rows,notifications:notifications.rows,finance:sums.rows[0],counts:counts.rows[0]});
    }

    const body=req.body||{},action=String(body.action||"");
    if(action.startsWith("work_"))return await operations(user,body,res);
    if(action==="cash"||action==="collect"){
      const bid=Number(body.booking_id);
      if(!Number.isSafeInteger(bid)||bid<1||user.role!==(action==='cash'?'Farmer':'Owner'))return fail(res,"Invalid payment request.",403);
      const owned=await db.query("SELECT id FROM bookings WHERE id=$1 AND "+(action==='cash'?'farmer_user_id':'owner_user_id')+"=$2 AND fc_org_id IS NULL",[bid,user.id]);
      if(!owned.rows.length)return fail(res,"Use the payment channel for your own equipment booking.",403);
      const q=await db.query("SELECT fx_rental_payment($1,$2,$3) AS result",[bid,user.id,action]);
      if(q.rows[0]?.result!=='ok')return fail(res,q.rows[0]?.result||'Checkout unavailable.',409);
      return res.json({saved:true});
    }
    if(action==="thread"){
      const id=Number(body.booking_id);
      if(!Number.isSafeInteger(id)||id<1)return fail(res,"Invalid booking.");
      const rows=await db.query("SELECT m.* FROM messages m JOIN bookings b ON b.id=m.booking_id WHERE b.id=$1 AND (b.owner_user_id=$2 OR b.farmer_user_id=$2) ORDER BY m.created_at,m.id",[id,user.id]);
      return res.json({messages:rows.rows});
    }
    if(action==="catalogue_decision"){
      if(user.role!=="Owner")return fail(res,"Owner account required.",403);
      const decision=body.decision,id=String(body.id);
      if(!["Accepted","Declined"].includes(decision)||!/^\d+$/.test(id))return fail(res,"Invalid decision.");
      let sql;
      if(body.kind==="pickup")sql="UPDATE fx_catalog_reservations r SET owner_decision=$3,cancelled=($3='Declined') FROM fx_catalog_units u JOIN fx_types t ON t.id=u.type_id WHERE r.id=$1 AND u.id=r.unit_id AND t.catalogue_owner_id=$2 AND NOT r.cancelled AND r.owner_decision='Pending' AND r.rental_day >= (now() AT TIME ZONE 'Asia/Kolkata')::date RETURNING r.id";
      else if(body.kind==="inquiry")sql="UPDATE fx_catalog_requests r SET owner_decision=$3 FROM fx_types t WHERE r.id=$1 AND t.id=r.type_id AND t.catalogue_owner_id=$2 AND r.owner_decision='Pending' AND r.rental_day >= (now() AT TIME ZONE 'Asia/Kolkata')::date RETURNING r.id";
      else return fail(res,"Unknown request.");
      const changed=await db.query(sql,[id,user.id,decision]);
      return changed.rows.length?res.json({ok:true}):fail(res,"This request is no longer available for a decision.",409);
    }
    if(action==="cancel_catalogue"){
      const change=await db.query("UPDATE fx_catalog_reservations SET cancelled=true WHERE id=$1 AND user_id=$2 RETURNING id",[String(body.id),user.id]);
      return change.rows.length?res.json({ok:true}):fail(res,"Booking unavailable.",404);
    }
    if(action==="reserve_catalogue"){
      if(user.role!=="Farmer")return fail(res,"Sign in as a farmer to book.",403);
      const hours=Number(body.hours), day=String(body.day||""), key=String(body.key||"");
      if(!Number.isInteger(hours)||hours<1||hours>24||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||!/^[-a-f0-9]{36}$/i.test(key))return fail(res,"Choose a valid rental date and 1–24 hours.");
      const params=[user.id,String(body.unit),day,hours,key];
      const booked=await db.query("INSERT INTO fx_catalog_reservations(user_id,unit_id,rental_day,hours,rate,request_key) SELECT $1,u.id,$3::date,$4,t.hour,$5::uuid FROM fx_catalog_units u JOIN fx_types t ON t.id=u.type_id WHERE u.id=$2 AND $3::date>=(now() AT TIME ZONE 'Asia/Kolkata')::date ON CONFLICT DO NOTHING RETURNING id",params);
      if(booked.rows.length)return res.status(201).json(booked.rows[0]);
      const prior=await db.query("SELECT id FROM fx_catalog_reservations WHERE user_id=$1 AND request_key=$2::uuid",[user.id,key]);
      return prior.rows.length?res.json(prior.rows[0]):fail(res,"This unit is unavailable on that date. Choose another date or pickup town.",409);
    }
    if(action==="request_type"){
      if(user.role!=="Farmer") return fail(res,"Farmer account required.",403);
      const hours=Number(body.hours),place=String(body.location||"").trim(),day=String(body.day||"");
      if(!Number.isInteger(hours)||hours<1||hours>24||!place||place.length>160||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^[-a-z0-9]{36}$/i.test(String(body.key)))return fail(res,"Check the rental date, hours and location.");
      const q=await db.query("INSERT INTO fx_catalog_requests(user_id,type_id,rental_day,hours,location,hourly_estimate,request_key) SELECT $1,id,$3::date,$4,$5,hour,$6 FROM fx_types WHERE id=$2 AND $3::date >= (now() AT TIME ZONE 'Asia/Kolkata')::date ON CONFLICT(user_id,request_key) DO UPDATE SET request_key=EXCLUDED.request_key RETURNING id",[user.id,String(body.type),day,hours,place,body.key]);
      return q.rows.length?res.status(201).json(q.rows[0]):fail(res,"Choose a catalogue machine and a current or future rental date.");
    }
    if(action==="save_machine"){const args=[user.id,Number(body.id)];await db.query(body.saved?"INSERT INTO saved_machines(user_id,equipment_id) VALUES($1,$2) ON CONFLICT DO NOTHING":"DELETE FROM saved_machines WHERE user_id=$1 AND equipment_id=$2",args);return res.json({ok:true})}
    if(action==="update_listing"){const price=Number(body.price);if(user.role!=="Owner"||!["Available","Paused","Retired"].includes(body.status)||!Number.isFinite(price)||price<=0)return fail(res,"Check price and availability");const r=await db.query("UPDATE equipment SET price=$1,status=$2 WHERE id=$3 AND owner_user_id=$4 RETURNING id",[price,body.status,Number(body.id),user.id]);return r.rows.length?res.json({ok:true}):fail(res,"Listing unavailable",404)}
    if(action==="create_equipment") {
      if(user.role!=="Owner") return fail(res,"Only equipment owners can publish listings.",403);
      const {name,category,brand,model,price,unit,location,image_key,description}=body;
      const district=String(body.service_district||"");if(district&&!["Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri","Dindigul","Erode","Kallakurichi","Kancheepuram","Kanniyakumari","Karur","Krishnagiri","Madurai","Mayiladuthurai","Nagapattinam","Namakkal","The Nilgiris","Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem","Sivaganga","Tenkasi","Thanjavur","Theni","Thoothukudi","Tiruchirappalli","Tirunelveli","Tirupathur","Tiruppur","Tiruvallur","Tiruvannamalai","Tiruvarur","Vellore","Viluppuram","Virudhunagar"].includes(district))return fail(res,"Select a valid service district.");const keys=body.photo_keys,lat=Number(body.lat),lng=Number(body.lng);if(!Array.isArray(keys)||keys.length<3||keys.length>8||!keys.every(k=>typeof k==="string"&&k.startsWith("equipment/"+user.id+"/"))||!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lng)||Math.abs(lng)>180)return fail(res,"Choose 3–8 photos and enter valid service coordinates.");if(!name||!category||!image_key||!String(image_key).startsWith("equipment/"+user.id+"/")||!Number.isFinite(Number(price))||Number(price)<=0)
        return fail(res,"Equipment name, category, valid price and one uploaded equipment photo are required.");
      const q=await db.query("INSERT INTO equipment(name,category,brand,model,owner_name,price,unit,deposit,rating,location,distance_km,image_url,image_key,image_credit,description,condition_label,capacity,operator_included,fuel_included,delivery_available,delivery_charges,owner_user_id,photo_keys,lat,lng,service_district,type_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,0,$9,0,'',$10,'Owner supplied photo',$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb,$20,$21,$22,(SELECT id FROM fx_types WHERE category=$2 AND lower(name)=lower($1))) RETURNING *",
        [String(name).slice(0,100),String(category).slice(0,80),String(brand||"").slice(0,80),String(model||"").slice(0,80),user.name,money(price),String(unit||"day"),money(body.deposit),String(location||user.city).slice(0,100),String(image_key),String(description||"").slice(0,1200),String(body.condition_label||"Good"),String(body.capacity||""),!!body.operator_included,!!body.fuel_included,body.delivery_available!==false,money(body.delivery_charges),user.id,JSON.stringify(keys),Math.round(lat*100)/100,Math.round(lng*100)/100,district]);
      return res.status(201).json({equipment:q.rows[0]});
    }

    if(action==="create_booking") {
      if(user.role!=="Farmer") return fail(res,"Only farmers can request equipment bookings.",403);
      const id=Number(body.equipment_id),quantity=Number(body.quantity||1);
      if(!id||!Number.isFinite(quantity)||quantity<=0||!body.start_date||!body.end_date||new Date(body.end_date)<new Date(body.start_date)) return fail(res,"Choose equipment, valid dates and quantity.");
      const eq=await db.query("SELECT e.*,EXISTS(SELECT 1 FROM fx_types t WHERE t.catalogue_owner_id=e.owner_user_id) AS approval_required FROM equipment e WHERE id=$1 AND status='Available' AND review_state='verified' AND ((category NOT IN ('Advanced and Precision','Advanced and Precision Agriculture') AND lower(name) NOT LIKE '%drone%') OR drone_compliant)",[id]);
      if(!eq.rows.length) return fail(res,"Equipment is not available.",404);
      if(eq.rows[0].owner_user_id===user.id) return fail(res,"You cannot book your own equipment.");
      const begins=new Date(body.start_date+"T"+(body.start_time||"00:00")+":00+05:30"),ends=new Date(body.end_date+"T"+(body.end_time||"23:59")+":00+05:30");if(!Number.isFinite(+begins)||!Number.isFinite(+ends)||begins<=new Date()||ends<=begins)return fail(res,"Choose a future start and a later end time.");if(typeof body.request_key!=="string"||body.request_key.length>80)return fail(res,"Invalid booking request");const previous=await db.query("SELECT * FROM bookings WHERE farmer_user_id=$1 AND request_key=$2",[user.id,body.request_key]);if(previous.rows.length)return res.json({booking:previous.rows[0]});const overlaps=await db.query("SELECT id FROM bookings WHERE equipment_id=$1 AND status IN ('Accepted','Confirmed','Equipment Dispatched','In Progress') AND begins < $3 AND ends > $2",[id,begins.toISOString(),ends.toISOString()]);
      if(overlaps.rows.length) return fail(res,"This equipment already has a booking in that date range.",409);

      const e=eq.rows[0];const chargedQuantity=/^(hour|hr|hourly)$/i.test(e.unit)?Math.ceil((ends-begins)/3600000):quantity;const base=money(Number(e.price)*chargedQuantity),delivery=body.delivery===false?0:money(e.delivery_charges),fee=money(base*.05),estimate=e.work_terms?amounts(e.work_terms,Number(e.price),chargedQuantity):null,total=money((estimate?estimate.subtotal:base+fee)+delivery+Number(e.deposit));
      if(e.work_terms && (body.expected_total!==total || body.expected_supplier!==e.work_terms.supplier))return fail(res,"Rental terms changed. Refresh and review the current quote.",409);
      let km=null;
      if(Number.isFinite(body.farm_lat)&&Math.abs(body.farm_lat)<=90&&Number.isFinite(body.farm_lng)&&Math.abs(body.farm_lng)<=180&&e.lat!=null&&e.lng!=null){
        const rad=x=>x*Math.PI/180,lat=rad(body.farm_lat),home=rad(Number(e.lat));
        km=money(12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((lat-home)/2)**2+Math.cos(lat)*Math.cos(home)*Math.sin(rad(body.farm_lng-Number(e.lng))/2)**2))));
      }
      const q=await db.query("INSERT INTO bookings(equipment_id,farmer_name,start_date,end_date,quantity,location,operation,base_amount,delivery_charges,security_deposit,platform_fee,total_amount,status,payment_status,farmer_user_id,owner_user_id,begins,ends,request_key,rate_snapshot,unit_snapshot,work_terms,work_distance_km,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$20,'Not paid',$13,$14,$15,$16,$17,$18,$19,$21::jsonb,$22,CASE WHEN $20='Accepted' THEN now()+interval '30 minutes' END) RETURNING *",
        [id,user.name,body.start_date,body.end_date,chargedQuantity,String(body.location||user.city).slice(0,120),String(body.operation||"Farm operation").slice(0,120),base,delivery,Number(e.deposit),fee,total,user.id,e.owner_user_id,begins.toISOString(),ends.toISOString(),body.request_key,e.price,e.unit,e.approval_required||e.work_terms?"Pending":"Accepted",e.work_terms?JSON.stringify(e.work_terms):null,km]);
      await db.query("INSERT INTO notifications(user_id,role,title,body) VALUES($1,'Owner','New booking request',$2)",[e.owner_user_id,"New request for "+e.name+" from "+user.name+"."]);
      await db.query("INSERT INTO notifications(user_id,role,title,body) VALUES($1,'Farmer','Booking request received',$2)",[user.id,"#FX-"+q.rows[0].id+" · "+e.name+" · "+q.rows[0].status]);
      return res.status(201).json({booking:q.rows[0],breakdown:{base,delivery,deposit:Number(e.deposit),fee,total}});
    }

    if(action==="booking_status") {
      if(user.role!=="Owner") return fail(res,"Only equipment owners can update booking requests.",403);
      const id=Number(body.booking_id),status=String(body.status||"");
      if(!id||!["Accepted","Rejected","Equipment Dispatched","In Progress","Completed","Cancelled"].includes(status)) return fail(res,"Invalid booking update.");
      const q=await db.query("UPDATE bookings SET status=$2,expires_at=CASE WHEN $2=\'Accepted\' THEN now()+interval \'30 minutes\' ELSE expires_at END,completed_at=CASE WHEN $2='Completed' THEN now() ELSE completed_at END WHERE id=$1 AND owner_user_id=$3 AND $2 <> 'In Progress' AND (work_terms IS NULL OR $2 NOT IN ('Completed','In Progress')) AND ((status='Pending' AND $2 IN ('Accepted','Rejected','Cancelled')) OR (status='Accepted' AND $2='Cancelled' AND payment_status<>'Paid') OR (status='Confirmed' AND $2 IN ('Equipment Dispatched','In Progress')) OR (status='Equipment Dispatched' AND $2='In Progress') OR (status='In Progress' AND $2='Completed')) RETURNING *",[id,status,user.id]);
      if(!q.rows.length) return fail(res,"Booking not found for this owner.",404);
      const b=q.rows[0];
      await db.query("INSERT INTO notifications(user_id,role,title,body) VALUES($1,'Farmer','Booking update',$2)",[b.farmer_user_id,"Your booking #"+id+" is now "+status+"."]);
      return res.json({booking:b});
    }

    if(action==="message") {
      const id=Number(body.booking_id);
      if(!id||!String(body.body||"").trim()) return fail(res,"Select a booking and enter a message.");
      const allowed=await db.query("SELECT id FROM bookings WHERE id=$1 AND (farmer_user_id=$2 OR owner_user_id=$2)",[id,user.id]);
      if(!allowed.rows.length) return fail(res,"Booking not found for this account.",404);
      const q=await db.query("INSERT INTO messages(booking_id,sender_role,sender_name,sender_user_id,body) VALUES($1,$2,$3,$4,$5) RETURNING *",[id,user.role,user.name,user.id,String(body.body).trim().slice(0,1000)]);
      return res.status(201).json({message:q.rows[0]});
    }

    if(action==="review") {
      if(user.role!=="Farmer") return fail(res,"Only farmers can leave rental reviews.",403);
      const id=Number(body.booking_id),rating=Number(body.rating);
      if(!id||rating<1||rating>5||!Number.isInteger(rating)) return fail(res,"Select a rating from 1 to 5.");
      const b=await db.query("SELECT equipment_id FROM bookings WHERE id=$1 AND farmer_user_id=$2 AND status='Completed'",[id,user.id]);
      if(!b.rows.length) return fail(res,"Only your completed bookings can receive a review.",404);
      const q=await db.query("INSERT INTO reviews(booking_id,equipment_id,reviewer_name,reviewer_user_id,rating,comment) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",[id,b.rows[0].equipment_id,user.name,user.id,rating,String(body.comment||"").slice(0,500)]);
      return res.status(201).json({review:q.rows[0]});
    }

    if(action==="payout") return fail(res,"Real bank payouts are not enabled yet. No payout has been requested or transferred.",503);
    if(action==="simulate_payment") return fail(res,"Simulated payments are disabled. Use the live Razorpay checkout once payment credentials are configured.",410);

    if(action==="mark_notification_read") {
      const q=await db.query("UPDATE notifications SET is_read=true WHERE id=$1 AND user_id=$2 RETURNING *",[Number(body.id),user.id]);
      return res.json({notification:q.rows[0]||null});
    }
    return fail(res,"Unknown action.");
  } catch(error) {
    if (/Service date conflict|Travel or rental conflict/i.test(String(error?.message)))return fail(res,"This machine is unavailable during the requested work or travel time.",409);
    if (error?.code==="23505" || error?.code==="23P01") return fail(res,"This request conflicts with an existing booking or review.",409);
    console.error("FarmXchange API error",error?.message||error);
    return res.status(500).json({error:"The request could not be completed. Please try again."});
  }
}