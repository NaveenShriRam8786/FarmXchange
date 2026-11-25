import { db, config, webhooks } from "hatchable";
import { getFxUser } from "lib/fx-auth.js";

export const access = "public";
export const methods = ["POST"];

async function credentials() {
  const [keyId,keySecret]=await Promise.all([config.get("RAZORPAY_KEY_ID"),config.get("RAZORPAY_KEY_SECRET")]);
  if(!keyId||!keySecret) throw new Error("Razorpay is not configured in project Setup.");
  return {keyId,keySecret};
}
async function razorpay(path,method,body,c) {
  const response=await fetch("https://api.razorpay.com/v1/"+path,{
    method,
    headers:{
      "Authorization":"Basic "+btoa(c.keyId+":"+c.keySecret),
      "Content-Type":"application/json"
    },
    body:body?JSON.stringify(body):undefined
  });
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error?.description||"Payment provider request failed.");
  return data;
}
export default async function(req,res) {
  try {
    const user=await getFxUser(req);
    if(!user||!(user.phone_verified||user.email)||!user.name) return res.status(401).json({error:"Sign in with a verified mobile number first."});
    if(user.role!=="Farmer") return res.status(403).json({error:"Only farmer accounts can pay for bookings."});
    const b=req.body||{},action=String(b.action||"");
    if(action==="create_order") {
      const bookingId=Number(b.booking_id);
      const q=await db.query("SELECT * FROM bookings WHERE id=$1 AND farmer_user_id=$2",[bookingId,user.id]);
      if(!q.rows.length) return res.status(404).json({error:"Your booking was not found."});
      const booking=q.rows[0];
      if(booking.payment_status==="Paid") return res.status(409).json({error:"This booking is already paid."});
      if(booking.status!=="Accepted") return res.status(409).json({error:"This booking cannot be paid."});
      const c=await credentials();
      const lock=await db.query("UPDATE bookings SET payment_channel='online' WHERE id=$1 AND farmer_user_id=$2 AND status='Accepted' AND (payment_channel IS NULL OR payment_channel='online') AND (expires_at>now() OR EXISTS(SELECT 1 FROM payment_attempts WHERE booking_id=$1 AND status='Created')) RETURNING id",[bookingId,user.id]);if(!lock.rows.length)return res.status(409).json({error:"This reservation is no longer available for online checkout."});
      const existing=await db.query("SELECT * FROM payment_attempts WHERE booking_id=$1 AND status='Created' ORDER BY id DESC LIMIT 1",[bookingId]);if(existing.rows.length){const a=existing.rows[0];return res.json({key_id:c.keyId,order_id:a.razorpay_order_id,amount:a.amount_paise,currency:"INR",booking_id:bookingId,farmer_name:user.name,phone:user.phone});}
      const amountPaise=Math.round(Number(booking.total_amount)*100);
      if(!Number.isSafeInteger(amountPaise)||amountPaise<100) return res.status(400).json({error:"Invalid booking amount."});
      const order=await razorpay("orders","POST",{
        amount:amountPaise,currency:"INR",receipt:"FXBOOK"+bookingId,
        notes:{booking_id:String(bookingId),farmer_user_id:user.id}
      },c);
      await db.query("INSERT INTO payment_attempts(booking_id,farmer_user_id,razorpay_order_id,amount_paise,currency,status) VALUES($1,$2,$3,$4,'INR','Created')",
        [bookingId,user.id,order.id,amountPaise]);
      return res.json({key_id:c.keyId,order_id:order.id,amount:order.amount,currency:order.currency,booking_id:bookingId,farmer_name:user.name,phone:user.phone});
    }
    if(action==="verify_payment") {
      const orderId=String(b.razorpay_order_id||""),paymentId=String(b.razorpay_payment_id||""),signature=String(b.razorpay_signature||"");
      if(!orderId||!paymentId||!signature) return res.status(400).json({error:"Payment verification details are incomplete."});
      const attempt=await db.query("SELECT * FROM payment_attempts WHERE razorpay_order_id=$1 AND farmer_user_id=$2",[orderId,user.id]);
      if(!attempt.rows.length) return res.status(404).json({error:"Payment order not found."});
      if(attempt.rows[0].status==="Paid") return res.json({ok:true,status:"Paid",payment_id:attempt.rows[0].razorpay_payment_id});
      const c=await credentials();
      const valid=await webhooks.verifyHmac({raw:orderId+"|"+paymentId,signature,secret:c.keySecret,algorithm:"sha256",encoding:"hex"});
      if(!valid) return res.status(400).json({error:"Payment signature verification failed."});
      let payment=await razorpay("payments/"+paymentId,"GET",null,c);
      if(payment.order_id!==orderId) return res.status(400).json({error:"Payment does not belong to this order."});
      if(payment.status==="authorized") payment=await razorpay("payments/"+paymentId+"/capture","POST",{amount:attempt.rows[0].amount_paise,currency:"INR"},c);
      if(payment.status!=="captured") return res.status(409).json({error:"Payment has not been captured yet. Current status: "+payment.status});
      const booking=await db.query("SELECT b.*,e.name AS equipment_name,e.owner_user_id FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE b.id=$1 AND b.farmer_user_id=$2",[attempt.rows[0].booking_id,user.id]);
      if(!booking.rows.length) return res.status(404).json({error:"Booking no longer exists."});
      const row=booking.rows[0],commission=Math.round(Number(row.base_amount)*10)/100,net=Math.round((Number(row.base_amount)-commission)*100)/100;
      await db.transaction([
        {sql:"UPDATE payment_attempts SET status='Paid',razorpay_payment_id=$2,paid_at=now() WHERE razorpay_order_id=$1 AND status='Created'",params:[orderId,paymentId]},
        {sql:"UPDATE bookings SET payment_status='Paid',status=CASE WHEN status='Accepted' THEN 'Confirmed' ELSE status END WHERE id=$1",params:[row.id]},
        {sql:"INSERT INTO transactions(booking_id,farmer_name,equipment_name,rental_date,gross_amount,commission,deductions,net_amount,status,transaction_ref,owner_user_id,razorpay_payment_id) VALUES($1,$2,$3,$4,$5,$6,0,$7,'Paid',$8,$9,$10) ON CONFLICT(booking_id) DO UPDATE SET status='Paid',transaction_ref=EXCLUDED.transaction_ref,razorpay_payment_id=EXCLUDED.razorpay_payment_id",
          params:[row.id,row.farmer_name,row.equipment_name,row.start_date,row.base_amount,commission,net,paymentId,row.owner_user_id,paymentId]}
      ]);
      return res.json({ok:true,status:"Paid",payment_id:paymentId,booking_id:row.id});
    }
    return res.status(400).json({error:"Unknown payment action."});
  } catch(e) {
    console.error("FarmXchange payment error",e?.message||e);
    return res.status(502).json({error:"Live payment service is unavailable or not configured. No payment was recorded."});
  }
}