window.forceDesk=(()=>{
const api=async (action,data={})=>{
 const r=await fetch('/api/field-force',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})}),d=await r.json();
 if(!r.ok)throw Error(d.error||'Could not update order');return d
};
const button=(a,id,label=a)=>'<button class="btn sfBtn" data-force="'+a+'" data-order="'+Number(id)+'">'+label+'</button>';
function assign(b){
 if(S.role!=='Owner')return '';
 return ['Confirmed','Equipment Dispatched'].includes(b.status)&&!b.sf_scanned?button('assign',b.id,'Farm Field Force'):''
}
async function show(){
 const host=$('#forceList');if(!host)return;
 const owner=S.role==='Owner';
 try{
 const {jobs}=await api('list');if(!host.isConnected)return;
 const done=jobs.filter(x=>x.checked_at&&x.status==='Completed'),paid=done.filter(x=>x.received_at);
 const sum=(list,key)=>list.reduce((a,x)=>a+(key?+x[key]:+x.commission + +x.wage),0);
 const stats=[['QR check-ins',jobs.filter(x=>x.checked_at).length],['Waiting for scan',jobs.filter(x=>x.decision==='Accepted'&&!x.checked_at&&['Confirmed','Equipment Dispatched'].includes(x.status)).length],['Orders accepted',jobs.filter(x=>x.decision==='Accepted').length],['Completed',done.length],['Commission',M(sum(done,'commission'))],['Total earned',M(sum(done))],['Received',M(sum(paid))],['Due',M(sum(done)-sum(paid))]];
 host.innerHTML='<div class="forceStats">'+stats.map(([label,val])=>'<div>'+label+'<strong>'+val+'</strong></div>').join('')+'</div><p>Income includes completed orders checked in by field staff. Commission applies to equipment rent only. Receipts are confirmed manually.</p><div class="action-row"><select aria-label="Order filter"><option>All orders</option><option>Pending</option><option>Accepted</option><option>Declined</option><option>Completed</option><option>Due</option></select>'+button('refresh',0,'Refresh')+'</div><div id="forceOrders"></div>';
 const filter=host.querySelector('select'),list=host.querySelector('#forceOrders');
 filter.onchange=()=>{list.innerHTML=jobs.filter(x=>!filter.selectedIndex||[x.status,x.decision].includes(filter.value)||filter.value==='Due'&&done.includes(x)&&!x.received_at).map(x=>{
 const active=['Confirmed','Equipment Dispatched'].includes(x.status),earned=done.includes(x);
 const actions=owner?(active&&x.decision==='Pending'?button('withdraw',x.id,'Withdraw offer'):active&&x.decision==='Declined'?button('assign',x.id,'Reassign'):''):active&&x.decision==='Pending'?button('Accept',x.id)+button('Decline',x.id):active&&x.decision==='Accepted'&&!x.checked_at?sf.btn('scan','Smart Field · Scan invoice QR',x.id)+button('release',x.id,'Release order'):earned&&!x.received_at?button('received',x.id,'Confirm income received'):'';
 return '<article class="panel forceJob"><span class="status">'+E(x.decision)+' · '+E(x.status)+'</span><h3>#FX-'+Number(x.id)+' · '+E(x.machine)+'</h3><p>'+D(x.start_date)+' · '+E(x.location)+'</p><p>'+E(x.duty)+' · '+E(owner?x.worker:x.owner_name)+(x.checked_at?' · QR verified':'')+'</p><p>Base '+M(x.wage)+' + '+Number(x.pct)+'% commission '+M(x.commission)+'</p><strong>'+(earned?(x.received_at?'Received':'Due'):'Order estimate')+' · '+M(+x.wage + +x.commission)+'</strong><div>'+actions+(x.checked_at?sf.btn('report',sf.icon('operations')+(!owner&&x.status==='In Progress'?' Update Progress':' Smart Field'),x.id):'')+'</div></article>'
 }).join('')||'<p class="empty">'+(owner?'Assign a confirmed rental from Requests.':'No matching orders. Share your registered email or mobile with the machinery owner for assignment.')+'</p>'};filter.onchange()
 }catch(e){host.textContent=e.message;host.insertAdjacentHTML('beforeend',button('refresh',0,'Retry'))}
}
function dashboard(){
 queueMicrotask(show);queueMicrotask(sf.slips);
 return head('FarmXchange','Farm Field Force',S.role==='Owner'?'Team orders and earnings':'Your assignments and earnings')+(S.role==='Field'?sf.btn('scan',sf.icon('operations')+' Scan Smart Field QR'):'')+profileButton()+'<section id="forceList">Loading orders…</section><section id="sfSlips"></section>'
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-force]');if(!b)return;
 const {force:a,order:id}=b.dataset;
 if(a==='details'){
 b.disabled=true;
 try{
 const {profile:p}=await api('profile');
 modal('Work details','<form class="forceForm" id="workDetails">'+[['place','Work location · Village / Town',S.user.village||S.user.city],['skills','Work type / Skills',''],['availability','Available days and hours','']].map(([k,l,d])=>'<label>'+l+'<input name="'+k+'" required maxlength="120" value="'+E(p?.[k]??d)+'"></label>').join('')+'<label>Expected pay (₹)<input required type="number" name="rate" min=".01" max="9999999.99" step=".01" value="'+E(p?.rate)+'"></label><label>Pay period<select name="unit">'+['Day','Hour','Order','Month'].map(x=>'<option value="'+x+'" '+(p?.unit===x?'selected':'')+'>Per '+x.toLowerCase()+'</option>').join('')+'</select></label><small>Your preferences do not change agreed order payments.</small><output role="alert"></output><button class="btn sfBtn">Save work details</button></form>');
 const f=$('#workDetails');f.onsubmit=async ev=>{ev.preventDefault();ev.stopPropagation();const send=f.querySelector('button');send.disabled=true;try{await api('profile',{profile:Object.fromEntries(new FormData(f))});if(f.isConnected){$('#modal-root').replaceChildren();toast('Work details saved')}}catch(err){f.querySelector('output').textContent=err.message;send.disabled=false}}
 }catch(err){toast(err.message)}finally{b.disabled=false}return
 }
 if(a==='refresh'){sf.slips();return show()}
 if(a==='assign'){
 modal('Farm Field Force · #FX-'+Number(id),'<form id="forceAssign" class="forceForm"><label>Registered field account<input required name="contact" placeholder="Email or mobile number"></label><label>Duty<select name="duty"><option>Employee</option><option>In-charge</option><option>Associate</option></select></label><label>Base pay per order (₹)<input name="wage" type="number" min="0" step=".01" required></label><label>Commission on rent (%)<input name="pct" type="number" min="0" max="100" step=".01" required></label><p>Agree on pay before assigning. The worker must accept and scan the farmer’s invoice QR. Payments are settled separately.</p><output></output><button class="btn sfBtn">Assign order</button></form>'+button('team',0,'View team orders'));
 const f=$('#forceAssign');f.onsubmit=async ev=>{ev.preventDefault();ev.stopPropagation();const send=f.querySelector('button');send.disabled=true;
 try{await api('assign',{id,...Object.fromEntries(new FormData(f))});$('#modal-root').replaceChildren();go('team')}catch(err){f.querySelector('output').textContent=err.message;send.disabled=false}};return
 }
 if(a==='team'){$('#modal-root').replaceChildren();return go('team')}
 if(['withdraw','release'].includes(a)&&!confirm('Return #FX-'+id+' to the machinery owner for reassignment?'))return;
 if(a==='received'&&!confirm('Have you received the full field payment for #FX-'+id+'?'))return;
 b.disabled=true;try{await api(a,{id});await show()}catch(err){toast(err.message)}finally{b.disabled=false}
});
function profileButton(){return S.role==='Field'?button('details',0,'Edit work details'):''}
return {profileButton,assign,dashboard,show,api}
})();
