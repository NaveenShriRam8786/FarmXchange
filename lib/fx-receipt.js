import {db,email} from "hatchable";
export async function sendReceipt(id){
 const q=await db.query("SELECT b.id,b.total_amount,b.start_date,b.end_date,u.email,e.name,a.razorpay_payment_id AS ref FROM bookings b JOIN fx_app_users u ON u.id=b.farmer_user_id JOIN equipment e ON e.id=b.equipment_id JOIN payment_attempts a ON a.booking_id=b.id AND a.status='Paid' WHERE b.id=$1 AND b.payment_status='Paid' AND u.email IS NOT NULL",[id]);
 const b=q.rows[0]; if(!b||!b.email) return;
 const claim=await db.query("INSERT INTO fx_receipt_delivery(booking_id) VALUES($1) ON CONFLICT(booking_id) DO UPDATE SET claimed_at=now() WHERE fx_receipt_delivery.sent_at IS NULL AND fx_receipt_delivery.claimed_at < now()-interval '5 minutes' RETURNING booking_id",[id]);
 if(!claim.rows.length)return;
 try{
 const text="Booking FX-"+id+" confirmed.\n"+b.name+"\nRental dates: "+String(b.start_date).slice(0,10)+" to "+String(b.end_date).slice(0,10)+"\nAmount paid: INR "+b.total_amount+"\nPayment reference: "+b.ref+"\nYour itemised receipt is available under My bookings in FarmXchange.";
 await email.send({to:b.email,subject:"FarmXchange payment receipt · FX-"+id,text});
 await db.query("UPDATE fx_receipt_delivery SET sent_at=now() WHERE booking_id=$1",[id]);
 }catch(e){await db.query("DELETE FROM fx_receipt_delivery WHERE booking_id=$1 AND sent_at IS NULL",[id]);throw e;}
}