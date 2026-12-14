window.fxWork=(()=>{
 const cash=x=>Math.round((x+Number.EPSILON)*100)/100;
 const rupees=x=>'₹'+Number(x).toLocaleString('en-IN',{maximumFractionDigits:2});
 const mine=()=>S.d.equipment.filter(e=>String(e.owner_user_id)===String(S.user.id));
 const active=b=>!['Cancelled','Rejected','Completed'].includes(b.status);
 const day=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d));
 const time=d=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(new Date(d));
 const btn=(action,id,title)=>'<button type="button" class="btn" data-work="'+action+'" data-record="'+E(String(id))+'">'+E(title)+'</button>';
 function estimate(e,h,delivery){
   const t=e.work_terms,rent=cash(Number(e.price)*h),litres=t.supplier==='Owner'?cash(t.burn*h):0,fuel=cash(litres*t.diesel),operator=cash(h*t.operator),fee=cash(rent*.05);
   return {litres,fuel,operator,rent,fee,total:cash(rent+fuel+operator+fee+delivery+Number(e.deposit||0)),payout:cash(rent+fuel+operator-cash(rent*.10))};
 }
 function quote(e,h,d){const q=estimate(e,h,d);return [h+' h × '+rupees(e.price)+' = '+rupees(q.rent),e.work_terms.supplier==='Farmer'?'Farmer supplies fuel · ₹0':q.litres+' L × '+rupees(e.work_terms.diesel)+' = '+rupees(q.fuel),'Operator '+rupees(q.operator),'Delivery '+rupees(d),'Deposit '+rupees(e.deposit),'Fee '+rupees(q.fee),'Estimated total '+rupees(q.total)].join(' | ')}
 function reserve(e,date){bookModal(e.id);const f=document.querySelector('#book-form');if(!f)return;if(date&&date>=f.elements.start_date.min)f.elements.start_date.value=f.elements.end_date.value=date;quoteForm()}
 function quoteForm(){document.querySelector('#book-form input')?.dispatchEvent(new Event('input',{bubbles:true}))}
 function summary(){const count=(S.d.bookings||[]).filter(b=>b.status==='Pending').length;return '<section class="panel"><div class="panel-head"><div><h2>Field work</h2><p>'+count+' pending booking requests · Calendar, fuel and service readings</p></div><button class="btn btn-primary" data-view="operations">Open field work</button></div></section>'}
 function booking(b){
   if(!b.work_terms)return '';
   const owner=S.role==='Owner',q=estimate({price:b.rate_snapshot,deposit:b.security_deposit,work_terms:b.work_terms},Number(b.quantity),Number(b.delivery_charges));
   let out=!owner?'':'<p>'+E(b.work_terms.supplier)+' supplies fuel · '+rupees(q.fuel)+' · Operator '+rupees(q.operator)+(owner?' · Expected owner payout '+rupees(q.payout):'')+(b.work_distance_km!=null?' · '+Number(b.work_distance_km)+' km straight-line':'')+'</p>';
   if(b.meter_start!=null)out+='<p>Start meter '+Number(b.meter_start)+' h '+btn('photo-start',b.id,'View start photo')+'</p>';
   if(b.meter_end!=null)out+='<p>End meter '+Number(b.meter_end)+' h '+btn('photo-end',b.id,'View end photo')+'</p>';
   if(owner&&b.sf_scanned&&['Confirmed','Equipment Dispatched'].includes(b.status))out+=btn('start',b.id,'Record start meter');
   if(owner&&b.status==='In Progress'&&b.meter_end==null)out+=btn('end',b.id,'Record end meter');
   const f=b.final_bill;
   if(f){out+='<section class="notice-card"><h3>'+(b.bill_confirmed?'Confirmed work invoice':'Review work invoice')+'</h3>'+(owner?'<p>'+Number(f.hours)+' h · Rent '+rupees(f.rent)+' · Diesel '+Number(f.fuelLitres)+' L / '+rupees(f.fuel)+' · Operator '+rupees(f.operator)+'</p><p>Fee '+rupees(f.fee)+' · Delivery '+rupees(b.delivery_charges)+' · Deposit '+rupees(b.security_deposit)+'</p>':sf.bill(f.total))+'<p>Total '+rupees(f.total)+' · Paid at checkout '+rupees(b.total_amount)+' · '+(f.balance<0?'Credit due ':'Balance due ')+rupees(Math.abs(f.balance))+'</p>'+(owner?'<p>Owner payout '+rupees(f.payout)+' · Commission '+rupees(f.commission)+' · Fuel expense '+rupees(f.fuel)+' · Operator wage '+rupees(f.wage)+' · Operating profit '+rupees(f.profit)+'</p>':'')+(!owner&&!b.bill_confirmed?btn('confirm',b.id,'Confirm hours and final bill'):'')+'</section>'}
   return out;
 }
 function agenda(date){
   return mine().map(e=>{
     const rows=(S.d.slots||[]).filter(b=>String(b.equipment_id)===String(e.id)&&day(b.begins)<=date&&day(new Date(+new Date(b.ends)+Number(b.travel||0)*60000))>=date);
     const service=String(e.service_day||'').slice(0,10)===date;
     return '<div class="booking-card"><strong>'+E(e.name)+'</strong><p>'+(service?'Maintenance':rows.length?'':'Available all day')+'</p>'+rows.map(b=>'<p>'+day(b.begins)+' '+time(b.begins)+' – '+day(b.ends)+' '+time(b.ends)+' · '+E(b.status)+' · '+E(b.location)+' · Travel '+Number(b.travel||0)+' min</p>').join('')+'</div>'
   }).join('')||'<p>Add equipment to see its calendar.</p>'
 }
 function dashboard(){
   const date=day(Date.now()),requests=S.d.bookings.filter(b=>b.status==='Pending').sort((a,b)=>(a.work_distance_km??Infinity)-(b.work_distance_km??Infinity));
   const machines=mine().map(e=>{const m=S.d.machines.find(x=>String(x.id)===String(e.id)),t=e.work_terms,reading=Math.max(Number(m?.reading||0),Number(t?.last||0));
     return '<div class="booking-card"><h3>'+E(e.name)+'</h3><p>'+rupees(e.price)+' / '+E(e.unit)+' · Confirmed metered profit '+rupees(m?.profit||0)+'</p>'+(t?'<p>Latest meter '+reading+' h · '+(reading>=t.next?'Service due':cash(t.next-reading)+' h until service')+'</p>':'')+(/^(hour|hr|hourly)$/i.test(e.unit)?btn('settings',e.id,'Rental and service settings'):'<p>Meter billing is available for hourly listings.</p>')+'</div>'
   }).join('');
   return head('Equipment owner','Field work','Manage bookings, working hours and machine costs.')+'<section class="panel"><h2>Booking calendar</h2><label>Work date · IST <input type="date" id="work-date" value="'+date+'"></label><div id="work-agenda">'+agenda(date)+'</div></section><section class="panel"><h2>Nearby requests</h2>'+ (requests.map(b=>'<div class="booking-card"><h3>'+E(b.equipment_name)+'</h3><p>'+E(b.location)+' · '+E(b.operation)+' · '+(b.work_distance_km==null?'Distance unavailable':Number(b.work_distance_km)+' km straight-line')+'</p>'+booking(b)+'<button class="btn" data-view="requests">Review request #'+Number(b.id)+'</button></div>').join('')||'<p>No pending requests.</p>')+'</section><section class="panel"><h2>My machines</h2>'+(machines||'<p>Add your first machine under Equipment.</p>')+'</section>';
 }
 function field(label,name,value,step='.01'){return '<div class="field"><label>'+E(label)+'<input required type="number" min="0" step="'+step+'" name="'+name+'" value="'+E(String(value??''))+'"></label></div>'}
 function settings(id){const e=mine().find(x=>String(x.id)===id);if(!e)return;const t=e.work_terms||{};
   modal('Rental and service settings','<form id="work-form" data-mode="settings" data-id="'+id+'"><h3>'+E(e.name)+'</h3><div class="form-grid">'+field('Hourly rent (₹)','rate',e.price)+'<label>Diesel supplied by<select name="supplier"><option>Farmer</option><option>Owner</option></select></label>'+field('Estimated fuel (L/hour)','burn',t.burn??0)+field('Diesel price (₹/L)','diesel',t.diesel??0)+field('Operator charge to farmer (₹/hour, 0 if included)','operator',t.operator??0)+field('Owner-paid operator wage (₹/hour)','wage',t.wage??0)+field('Travel time after each job (minutes)','travel',t.travel??0,'1')+field('Last service meter (h)','last',t.last??0)+field('Next service meter (h)','next',t.next)+'<label>Maintenance day (optional)<input type="date" name="day" value="'+E(String(e.service_day||'').slice(0,10))+'"></label></div><button class="btn btn-primary">Save settings</button></form>');document.querySelector('#work-form select').value=t.supplier||'Farmer'
 }
 async function compress(file){const img=await createImageBitmap(file);try{const scale=Math.min(1,750/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);for(const quality of [.78,.6,.45,.28]){const s=canvas.toDataURL('image/jpeg',quality);if(s.length<=100000)return s}throw Error('Choose a closer photo of the meter.')}finally{img.close()}}
 document.addEventListener('change',ev=>{if(ev.target.id==='work-date')document.querySelector('#work-agenda').innerHTML=agenda(ev.target.value)});
 document.addEventListener('click',async ev=>{
   const gps=ev.target.closest('[data-work-gps]');if(gps){const f=gps.form;if(!navigator.geolocation)return toast('GPS unavailable. Enter the farm location.');navigator.geolocation.getCurrentPosition(p=>{f.dataset.lat=p.coords.latitude;f.dataset.lng=p.coords.longitude;f.querySelector('#work-gps-result').textContent='Farm GPS attached'},()=>toast('GPS unavailable. Enter the farm location.'));return}
   const el=ev.target.closest('[data-work]');if(!el)return;const {work,record}=el.dataset;
   try{if(work==='settings')return settings(record);
     if(work.startsWith('photo-')){const r=await call('work_photo',{id:record,stage:work.slice(6)});return modal('Hour-meter photo','<img style="max-width:100%" alt="Hour meter" src="'+E(r.photo)+'">')}
     if(work==='confirm'){el.disabled=true;await call('work_confirm',{id:record});await loadData();return toast('Final bill confirmed.')}
     modal(work==='start'?'Start field work':'Finish field work','<form id="work-form" data-mode="'+work+'" data-id="'+record+'">'+field('Hour-meter reading (h)','meter','')+'<label>Meter photo<input name="photo" type="file" accept="image/*" required></label>'+(work==='end'?'<label>Actual owner-supplied diesel (litres, optional)<input name="litres" type="number" min="0" step=".01" placeholder="Use agreed estimate"></label>':'')+'<button class="btn btn-primary">Save reading</button></form>');
   }catch(e){el.disabled=false;toast(e.message)}
 });
 document.addEventListener('submit',async ev=>{
   const f=ev.target;if(f.id!=='work-form')return;ev.preventDefault();const b=f.querySelector('button');b.disabled=true;
   try{const data=Object.fromEntries(new FormData(f));if(data.photo)data.photo=await compress(data.photo);await call('work_'+f.dataset.mode,{...data,id:f.dataset.id});document.querySelector('#modal-root').innerHTML='';await loadData();if(f.dataset.mode==='start')await sf.report(f.dataset.id);toast('Saved.')}catch(e){b.disabled=false;toast(e.message)}
 });
 return {booking,dashboard,summary,reserve,quote,settings,estimate};
})();