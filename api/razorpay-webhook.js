import { sendReceipt } from "lib/fx-receipt.js";
import { db, config, webhooks } from "hatchable";
export const access = "public";
export const methods = ["POST"];
export default async function(req,res) {
  try {
    const secret=await config.get("RAZORPAY_WEBHOOK_SECRET");
    const signature=req.headers["x-razorpay-signature"]||"";
    if(!secret||!signature)return res.status(403).json({error:"Webhook unavailable"});const valid=await webhooks.verifyHmac({raw:req.rawBody,signature,secret,algorithm:"sha256",encoding:"hex"});
    if(!valid) return res.status(400).json({error:"Invalid webhook signature."});
    const event=req.body||{};
    if(event.event==="payment.captured") {
      const p=event.payload?.payment?.entity;
      if(p?.order_id&&p?.id) {
        const attempt=await db.query("SELECT * FROM payment_attempts WHERE razorpay_order_id=$1",[p.order_id]);
        if(attempt.rows.length) {
          const a=attempt.rows[0];
          const b=await db.query("SELECT b.*,e.name AS equipment_name,e.owner_user_id FROM bookings b JOIN equipment e ON e.id=b.equipment_id WHERE b.id=$1",[a.booking_id]);
          if(b.rows.length) {
            const row=b.rows[0],commission=Math.round(Number(row.base_amount)*10)/100,net=Math.round((Number(row.base_amount)-commission)*100)/100;
            await db.transaction([
              {sql:"UPDATE payment_attempts SET status='Paid',razorpay_payment_id=$2,paid_at=COALESCE(paid_at,now()) WHERE razorpay_order_id=$1",params:[p.order_id,p.id]},
              {sql:"UPDATE bookings SET payment_status='Paid',status=CASE WHEN status='Accepted' THEN 'Confirmed' ELSE status END WHERE id=$1",params:[row.id]},
              {sql:"INSERT INTO transactions(booking_id,farmer_name,equipment_name,rental_date,gross_amount,commission,deductions,net_amount,status,transaction_ref,owner_user_id,razorpay_payment_id) VALUES($1,$2,$3,$4,$5,$6,0,$7,'Paid',$8,$9,$10) ON CONFLICT(booking_id) DO UPDATE SET status='Paid',transaction_ref=EXCLUDED.transaction_ref,razorpay_payment_id=EXCLUDED.razorpay_payment_id",
                params:[row.id,row.farmer_name,row.equipment_name,row.start_date,row.base_amount,commission,net,p.id,row.owner_user_id,p.id]}
            ]);
            await sendReceipt(row.id);
          }
        }
      }
    }
    return res.json({received:true});
  } catch(e) {
    console.error("Razorpay webhook error",e?.message||e);
    return res.status(400).json({error:"Webhook verification or processing failed."});
  }
}