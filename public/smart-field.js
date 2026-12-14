window.sf=(()=>{const t=(a,b)=>FXPlus.t(a,b),btn=(k,s,i='')=>`<button type="button" class="btn sfBtn" data-sf="${k}" data-ref="${E(i)}">${s}</button>`;
const paths={home:'M3 10 12 3l9 7v10H4V10M9 20v-7h6v7',explore:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-2 6-6 2 2-6Z',smart:'M10 4Q11 11 18 12Q11 13 10 20Q9 13 2 12Q9 11 10 4ZM19 2v6m-3-3h6m-3 12v4m-2-2h4',map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6-12v15',bookings:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5 3 3 5-5',listings:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',earnings:'M3 3v18h18M7 15l5-6 3 3 6-8',payouts:'M3 6h18v14H3zM3 6l14-4v4M21 11h-6v4h6',operations:'M4 20V5l8-2 8 2v15l-8-2ZM12 3v15M4 12l8-2 8 2',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',shield:'M12 2 3 6q0 12 9 16 9-4 9-16ZM8 12l3 3 5-6',phone:'M7 3 3 5q0 13 16 16l2-5-5-2-2 2-6-6 2-2Z',card:'M2 5h20v14H2zM2 10h20M6 15h4'};
const icon=k=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]||paths.bookings}"/></svg>`;
function bill(n){return `<div class="sfBill"><div>${t('Overall cost','மொத்த வாடகை')}<b>${M(n)}</b></div><div>${icon('shield')} FarmShield · ${t('Insurance','காப்பீடு')}<b>₹0</b></div><div>GST · ${t('Additional','கூடுதல்')}<b>₹0</b></div><div>${t('Total','மொத்தம்')}<b>${M(n)}</b></div><small>${t('Accidental damage cover requires a third-party quote. No policy issued or premium charged.','விபத்து சேதக் காப்பீட்டுக்கு வெளி நிறுவன விலை தேவை. பாலிசி வழங்கப்படவில்லை. கட்டணம் இல்லை.')}</small></div>`}
async function api(action,data={}){const r=await fetch('/api/smart-field',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data})});const v=await r.json();if(!r.ok)throw Error(v.error||'Connection failed');return v}
function qr(ticket,preview=false){
 if(!ticket)return '';
 const q=new fxQr(4,0);q.addData((preview?'FXP:':'FXS:')+ticket);q.make();let d='',n=q.getModuleCount();
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))d+=`M${j+4} ${i+4}h1v1h-1Z`;
 return `<div style="text-align:center;break-inside:avoid"><svg role="img" aria-label="Smart Field QR" style="display:block;width:196px;height:196px;margin:auto" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="black" d="${d}"/></svg><b>Smart Field · ${preview?'Sample only':'One-time start'}</b><p>Show only to the operator. Scan from Farm Field Force → Scan Smart Field QR.</p></div>`
}
function actions(b){const ready=['Confirmed','Equipment Dispatched'].includes(b.status);
return ready&&!b.sf_scanned?(S.role==='Farmer'?btn('invoice','Invoice & QR',b.id):''):b.sf_scanned?btn('report','Smart Field',b.id):''}
function profile(){return `<section class="panel sfProfile">${S.role==='Farmer'?`<h2>${t('My land','என் நிலம்')}</h2><div id="sfMini"></div>${btn('details',t('Land details','நில விவரங்கள்'))}${btn('edit',t('Pin location / Map boundary','இடம் மற்றும் நில எல்லை'))}`:''}<h3>${t('Support','உதவி')}</h3><div class="sfContact"><a href="tel:+916380021700">${icon('phone')} Helpline <b>6380021700</b></a><a href="tel:+918807821700">${icon('phone')} Customer care <b>8807821700</b></a></div></section>`}
function untilGone(node,cleanup){const o=new MutationObserver(()=>{if(!node.isConnected){o.disconnect();cleanup()}});o.observe(document.body,{childList:true,subtree:true})}
async function scan(id){
if(S.role!=='Field')return;
modal('Smart Field · Scan QR',`<video playsinline muted style="width:100%;max-height:44vh;border-radius:16px;background:#173628"></video><p id="sfMsg">Allow camera access or choose the invoice QR image.</p><input id="sfFile" type="file" accept="image/*">`);
const v=$('#modal-root video'),msg=$('#sfMsg'),file=$('#sfFile'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});let stream,busy=false,last='';
const stop=()=>stream?.getTracks().forEach(x=>x.stop());untilGone(v,stop);
async function read(img,w,h){
 if(busy||!w||!v.isConnected)return;
 const scale=Math.min(1,1400/Math.max(w,h));canvas.width=w*scale;canvas.height=h*scale;ctx.drawImage(img,0,0,canvas.width,canvas.height);
 const value=jsQR(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height)?.data;
 if(!value){if(img!==v)msg.textContent='No QR found. Try a close-up.';return}
 if(last===value)return;last=value;busy=true;
 try{if(!/^FX[SP]:[0-9a-f-]{36}$/.test(value)||id&&value.startsWith('FXP'))throw Error('Use the matching FarmXchange invoice.');
 if(value.startsWith('FXP')){const sampleRow=await api('preview',{token:value.slice(4)});stop();return field(sampleRow,true)}
 const result=await forceDesk.api('scan',{id,token:value.slice(4)});stop();$('#modal-root').replaceChildren();forceDesk.show();toast('QR verified · Check-in saved');
 try{await report(result.id||id)}catch(e){toast(e.message)}
 }catch(e){msg.textContent=e.message;busy=false;setTimeout(()=>last='',3500)}
}
file.onchange=async()=>{try{const i=await createImageBitmap(file.files[0]);await read(i,i.width,i.height);i.close()}catch{msg.textContent='Choose a clear image of the QR.'}};
try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});if(!v.isConnected)return stop();v.srcObject=stream;await v.play();const timer=setInterval(()=>{if(!v.isConnected)return clearInterval(timer);if(v.readyState>=2)read(v,v.videoWidth,v.videoHeight)},400)}catch{msg.textContent='Camera unavailable. Choose an invoice QR image.'}
}
const sample=[[10.687,77.042],[10.687,77.0436],[10.68596,77.0436],[10.68596,77.042]];
function geometry(p){
 const lat=p.map(v=>v[0]),lon=p.map(v=>v[1]),top=Math.max(...lat),left=Math.min(...lon),k=111195*Math.cos(top*Math.PI/180),xy=([a,b])=>[(b-left)*k,(top-a)*111195],pts=p.map(xy),w=(Math.max(...lon)-left)*k,h=(top-Math.min(...lat))*111195;
 const acres=Math.abs(pts.reduce((r,[x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];return r+x*v-y*u},0))/8093.71284;
 return {xy,pts,w,h,acres}
}
function compass(m,el){
 const rose=L.control({position:'topright'});rose.onAdd=()=>{const n=L.DomUtil.create('div','fxRose');n.innerHTML='<b>N</b><span>W ▲ E</span><b>S</b>';n.setAttribute('translate','no');return n};rose.addTo(m);
 const read=document.createElement('div');read.className='fxCoord';read.setAttribute('translate','no');el.after(read);
 function update(){const {lat,lng}=m.getCenter().wrap();read.textContent='Centre · Latitude '+Math.abs(lat).toFixed(6)+'° '+(lat<0?'S':'N')+' · Longitude '+Math.abs(lng).toFixed(6)+'° '+(lng<0?'W':'E')}
 m.on('moveend',update);update();
 const obs=new ResizeObserver(()=>{if(el.isConnected)m.invalidateSize({pan:false})});obs.observe(el);
 m.on('unload',()=>{obs.disconnect();read.remove()});
}
function map(el,p,edit=false){
 const m=L.map(el,{zoomAnimation:false,scrollWheelZoom:false,attributionControl:true,maxZoom:21}).setView(sample[0],16);
 L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:18,maxZoom:21,attribution:'Tiles © Esri · Maxar · Earthstar Geographics'}).addTo(m);
 const poly=L.polygon(p,{weight:2,color:'#fff8ca',fillColor:'#f5b548',fillOpacity:.32,interactive:false}).addTo(m);
 if(p.length)m.fitBounds(poly.getBounds(),{padding:[22,22],maxZoom:20});
 compass(m,el);untilGone(el,()=>m.remove());return {m,poly}
}
function pinMark(m,p){
 return L.circleMarker(p,{radius:8,weight:3,color:'white',fillColor:'#1263e3',fillOpacity:1,interactive:false}).addTo(m)
}
function coordinates(p){return p.map(x=>x.toFixed(6)).join(', ')}
const landFields={name:'Land / farm name',village:'Village / Town',site:'Site / Street / Landmark',plot:'Plot number',survey:'Survey / Subdivision number',district:'District',state:'State',acres:'Area on land record (acres)'};
async function details(){
 const {details:d}=await api('plot');
 modal('My land · Details','<form class="forceForm" id="landDetails"><small>Copy the area and survey numbers from your land records. GPS cannot verify them.</small>'+Object.entries(landFields).map(([k,l])=>'<label>'+l+'<input maxlength="120" name="'+k+'" '+(k==='acres'?'type="number" min="0.00001" step="0.00001" max="9999999"':'')+' value="'+E(d?.[k]??'')+'"></label>').join('')+'<output role="alert"></output><button class="btn sfBtn">Save land details</button></form>');
 const f=$('#landDetails');f.onsubmit=async ev=>{ev.preventDefault();ev.stopPropagation();const b=f.querySelector('button');b.disabled=true;
 try{await api('plot',{details:Object.fromEntries(new FormData(f))});if(f.isConnected){$('#modal-root').replaceChildren();mini();toast('Land details saved')}}catch(e){f.querySelector('output').textContent=e.message;b.disabled=false}}
}
async function mini(){
 const el=$('#sfMini');if(!el)return;
 try{const {outline,pin,details:d}=await api('plot');if(!el.isConnected)return;
 const info='<div class="landFacts" translate="no">'+Object.entries(landFields).filter(([k])=>d?.[k]).map(([k,l])=>'<div><small>'+l+'</small><b>'+E(d[k])+(k==='acres'?' ac':'')+'</b></div>').join('')+'</div>'+(d?.acres?'<small>Farmer-entered area · Map measurement is approximate.</small>':S.user.details?.acres?'<p>Profile area · '+E(S.user.details.acres)+' ac</p>':'');
 if(!outline&&!pin){el.innerHTML=info+'<p>Use GPS or place a pin on the map.</p>';return}
 el.innerHTML='<div class="sfMap"></div><h3>'+(outline?geometry(outline).acres.toFixed(2)+' acres · Mapped boundary':'Pin saved · Add a boundary for coverage')+'</h3>'+(pin?'<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+pin.join(',')+'">Open in Maps · '+coordinates(pin)+'</a>':'');
 const {m}=map(el.firstChild,outline||[]);el.insertAdjacentHTML('afterbegin',info);if(pin){pinMark(m,pin);if(outline)m.fitBounds([...outline,pin],{padding:[20,20],maxZoom:20});else m.setView(pin,19)}
 }catch(e){el.textContent=e.message}
}
async function edit(){
 const saved=await api('plot'),p=saved.outline||[];let pin=saved.pin,mark,ring;
 modal('My land','<p>Use GPS while on your land or select Place pin and tap the map. Switch to Draw boundary and tap the corners in order.</p><div class="action-row"><button class="btn sfBtn" id="sfLocate">Locate me</button><select id="sfMode" aria-label="Map action"><option>Place pin</option><option>Draw boundary</option></select></div><div class="sfMap" id="sfEdit"></div><div id="sfPin" role="status"></div><details><summary>Enter exact coordinates</summary><div class="forceForm"><label>Latitude<input type="number" min="-84.999999" max="84.999999" step="any" id="landLat"></label><label>Longitude<input type="number" min="-180" max="180" step="any" id="landLng"></label><button class="btn sfBtn" id="applyPin">Place at coordinates</button></div></details><h3 id="sfSize"></h3><div class="action-row"><button class="btn sfBtn">Undo</button><button class="btn sfBtn">Redraw</button><button class="btn sfBtn">Save</button></div>');
 const el=$('#sfEdit'),{m,poly}=map(el,p,true),[undo,clear,save]=$('#sfSize').nextElementSibling.children,mode=$('#sfMode'),loc=$('#sfLocate'),info=$('#sfPin'),marks=L.layerGroup().addTo(m);
 if(!pin&&!p.length)m.setView([22,79],4);
 function place(pos,accuracy){
 pin=pos;$('#landLat').value=pin[0];$('#landLng').value=pin[1];mark?.remove();ring?.remove();mark=pinMark(m,pin);mode.selectedIndex=1;
 if(accuracy)ring=L.circle(pin,{radius:accuracy,color:'#6ebaff',interactive:false,weight:1}).addTo(m);
 info.textContent='Pin · '+coordinates(pin)+(accuracy?' · GPS ±'+Math.ceil(accuracy)+' m':'');draw()
 }
 function draw(){marks.clearLayers();p.forEach(x=>L.circleMarker(x,{radius:4,color:'white',fillOpacity:1,interactive:false}).addTo(marks));poly.setLatLngs(p);const a=p.length>2?geometry(p).acres:0;$('#sfSize').textContent=p.length+' corners · '+a.toFixed(2)+' acres';save.disabled=p.length?a<.001:!pin;save.textContent=p.length?'Save boundary':'Save pin only'}
 if(pin){place(pin);m.setView(pin,18)}else if(p.length)mode.selectedIndex=1;
 m.on('click',e=>{const v=[e.latlng.lat,e.latlng.wrap().lng];if(!mode.selectedIndex)return place(v);if(p.length<100)p.push(v);draw()});
 $('#applyPin').onclick=()=>{const a=$('#landLat'),b=$('#landLng');if(!a.value||!b.value||!a.reportValidity()||!b.reportValidity())return toast('Check both coordinates');const v=[+a.value,+b.value];place(v);m.setView(v,19)};
 loc.onclick=()=>{loc.disabled=true;info.textContent='Getting GPS position…';m.locate({enableHighAccuracy:true,timeout:15000,maximumAge:0})};
 m.on('locationfound',e=>{if(!el.isConnected)return;loc.disabled=false;m.setView(e.latlng,19);place([e.latlng.lat,e.latlng.lng],e.accuracy)});
 m.on('locationerror',()=>{loc.disabled=false;info.textContent='GPS unavailable. Place the pin manually.'});
 undo.onclick=()=>{p.pop();draw()};clear.onclick=()=>{p.length=0;mode.selectedIndex=1;draw()};draw();
 save.onclick=async()=>{save.disabled=true;try{await api('plot',{points:p.length?p:undefined,pin:pin||undefined});if(el.isConnected){$('#modal-root').replaceChildren();mini();toast(p.length?'Boundary saved':'Pin saved')}}catch(e){toast(e.message);draw()}}
}
function coverage(p,samples,width,percent){
 const {xy,pts,w,h,acres}=geometry(p),c=document.createElement('canvas'),s=800/Math.max(w,h);c.width=Math.ceil(w*s);c.height=Math.ceil(h*s);
 const g=c.getContext('2d');g.scale(s,s);g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.clip();g.fillStyle='#fff';g.fillRect(0,0,w,h);
 g.fillStyle=g.strokeStyle='#00de88';g.lineWidth=width;g.lineCap='round';
 if(percent!=null){g.fillRect(0,0,w*percent/100,h)}
 else{let prev;g.beginPath();for(const a of samples){const [x,y]=xy(a);if(prev&&a[3]===prev[3]&&a[2]-prev[2]<15000&&Math.hypot(x-prev[0],y-prev[1])<40)g.moveTo(prev[0],prev[1]);else g.moveTo(x,y);g.lineTo(x+.001,y);prev=[x,y,a[2],a[3]]}g.stroke()}
 let total=0,done=0;const pixels=g.getImageData(0,0,c.width,c.height);for(let i=0;i<pixels.data.length;i+=4){if(!pixels.data[i+3])continue;total++;if(pixels.data[i]<128)done++;else pixels.data[i+3]=0}
 g.putImageData(pixels,0,0);if(percent!=null){g.strokeStyle='#e1ffc2';g.lineWidth=1/s;for(let j=0;j<w*percent/100;j+=w/32){g.beginPath();g.moveTo(j,0);g.lineTo(j,h);g.stroke()}}
 return {url:c.toDataURL(),fraction:percent!=null&&p===sample?percent/100:done/(total||1),acres}
}
async function lookup(){
 modal('Smart Field','<form class="forceForm" id="sfLookup"><label>Booking ID<input required name="booking" placeholder="FX-123" maxlength="32"></label><output role="alert"></output><button class="btn sfBtn">View progress</button></form>'+S.d.bookings.filter(x=>x.sf_scanned).map(x=>btn('report','#FX-'+Number(x.id)+' · '+E(x.equipment_name)+' · '+D(x.start_date),x.id)).join(''));
 const f=$('#sfLookup');f.onsubmit=async e=>{e.preventDefault();e.stopPropagation();const id=f.elements.booking.value.trim().toUpperCase().replace(/^#\s*/,'').replace(/^FX-(?=\d+$)/,'').replace(/^FX-IN-/,'FX-BK-');
 try{if(/^FX-BK-[A-F0-9]{12}$/.test(id))return field(await api('preview',{id}),true);
 if(!/^\d{1,17}$/.test(id))throw Error('Enter the FX booking ID shown on the rental invoice.');await report(id)}catch(err){f.querySelector('output').textContent=err.message}}
}
async function report(id){field(await api('report',{id}))}
function field(row,preview=false){
const owner=S.role==='Owner',p=row.outline||(preview?sample:null),id=row.id;
modal('Smart Field',`<div class="sfHead">Machinery Intelligence · ${E(row.booking_ref||'#FX-'+id)}</div>${preview?'<p>Sample coverage · No machine connected</p>':''}${preview?'':'<label>Progress through (IST) <select id="sfDate"><option value="">Latest</option></select></label>'}<div id="sfLive" class="sfMap"></div><div id="sfStats"></div><div id="sfControls"></div><p id="sfNote"></p>`);
const el=$('#sfLive'),controls=$('#sfControls'),note=$('#sfNote'),stats=$('#sfStats');
if(!p){el.hidden=true;stats.textContent='No boundary yet. The farmer can save a plot in Profile and attach it here. Reopen Smart Field after attaching.';if(S.role==='Farmer'&&row.status!=='Completed')controls.innerHTML=btn('attach','Attach my saved land',id)}
if(!p&&!preview)$('#sfDate').parentElement.hidden=true; 
const base=p&&map(el,p);let overlay,marker,timer,watch,series=0;
const dates=$('#sfDate'),day=ms=>new Date(+ms+19800000).toISOString().slice(0,10);let latest=row;
if(dates)dates.onchange=()=>paint(latest);
function paint(r,percent){
 if(!p||!el.isConnected)return;
 if(!preview){
 latest=r;const days=[...new Set(r.samples.map(x=>day(x[2])))].sort().reverse();
 if(dates.dataset.days!==days.join()){const value=dates.value;dates.length=1;days.forEach(d=>dates.add(new Option(d.split('-').reverse().join('/'),d)));dates.value=value;dates.dataset.days=days.join()}
 dates.parentElement.hidden=!days.length;
 if(dates.value)r={...r,samples:r.samples.filter(x=>day(x[2])<=dates.value)}
 }
 const {url,fraction,acres}=coverage(p,r.samples||[],+r.width_m||2,percent),n=preview&&!row.outline?5:acres,done=+(n*fraction).toFixed(2);
 if(overlay)overlay.remove();overlay=L.imageOverlay(url,base.poly.getBounds(),{opacity:.65}).addTo(base.m);
 const last=r.samples?.at(-1);if(last){if(marker)marker.remove();marker=L.circleMarker(last.slice(0,2),{radius:6,color:'white',fillColor:'#0082ff',fillOpacity:1}).addTo(base.m)}
 if(!preview&&!r.samples.length){stats.innerHTML='<h3>'+n.toFixed(2)+' acres · Mapped area</h3><p>No GPS samples yet. Covered and remaining area will appear after tracking starts.</p>';return}
 stats.innerHTML=`<h3>${(100*fraction).toFixed(1)}% ${t('covered','நிறைவு')}</h3><progress max="1" value="${fraction}"></progress><div>${[t('Total','மொத்தம்'),t('Covered','முடிந்தது'),t('Remaining','மீதம்')].map((s,i)=>`<span>${s}<b>${[n,done,Math.max(0,+n.toFixed(2)-done)][i].toFixed(2)} ac</b></span>`).join('')}</div><small>${preview?'Move slider to see field passes':`${E(r.status)} · ${r.samples.length?`${r.samples.length} GPS samples · Estimated area · Green = covered · Amber = remaining`:'No GPS data yet · Actual progress unknown'}`}</small>`
}
if(preview){controls.innerHTML='<input aria-label="Sample progress" style="width:100%" type="range" min="0" max="100" value="60">';controls.firstChild.oninput=e=>paint(row,+e.target.value);paint(row,60);return}
paint(row);
if(owner&&row.metered&&row.meter_start==null){controls.innerHTML=`<button class="btn sfBtn" data-work="start" data-record="${Number(id)}">Record start meter</button>`;return}
if(!p||row.status==='Completed'||row.meter_end!=null)return;
if(row.status!=='In Progress'){note.textContent='Waiting for the owner to start work. Reopen Smart Field after the meter starts.';controls.innerHTML=btn('report','Refresh',id);return}
const stop=()=>{clearInterval(timer);if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;series++};untilGone(el,stop);
let pending=false;
async function poll(){if(pending||!el.isConnected)return;pending=true;try{const r=await api('report',{id});if(!el.isConnected)return;paint(r);if(r.status!=='In Progress'||r.meter_end!=null){stop();controls.replaceChildren();note.textContent='Tracking ended.'}}catch(e){note.textContent=e.message}finally{pending=false}}
timer=setInterval(poll,8000);
if(S.role!=='Field'&&!(owner&&row.unassigned))return;
controls.innerHTML=`<label>Implement width (m) <input type="number" min=".3" max="30" step=".1" required value="${+row.width_m||2}" ${row.width_m?'readonly':''}></label><button class="btn sfBtn">Start GPS</button><p>Use a device on the machine. While this view is open, GPS locations are saved and shared with this booking’s farmer. Pause between passes or when idle.</p>`;
const input=controls.querySelector('input'),button=controls.querySelector('button');
button.onclick=()=>{
if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null;series++;button.textContent='Resume GPS';note.textContent='Paused';return}
if(dates.value){dates.value='';paint(latest)}
if(!input.reportValidity())return;if(!navigator.geolocation){note.textContent='GPS unavailable on this device.';return}
let busy=false,time=0;const v=++series,pass=crypto.randomUUID();button.textContent='Pause GPS';
watch=navigator.geolocation.watchPosition(async({coords:c})=>{
if(v!==series||busy||Date.now()-time<2200)return;
if(c.accuracy>15){note.textContent='Waiting for a stronger GPS signal…';return}
busy=true;time=Date.now();
try{await api('gps',{id,pass,width:+input.value,points:[c.latitude,c.longitude]});input.readOnly=true;if(v===series)note.textContent='Recording · GPS accuracy ±'+Math.round(c.accuracy)+' m'}catch(e){note.textContent=e.message}finally{busy=false}
},e=>{note.textContent=e.message;if(e.code===1&&watch!=null){navigator.geolocation.clearWatch(watch);watch=null;button.textContent='Start GPS'}},{enableHighAccuracy:true,maximumAge:0,timeout:15000})}
}
async function invoice(id){
const b=S.d.bookings.find(x=>String(x.id)===String(id)),ready=['Confirmed','Equipment Dispatched'].includes(b.status)&&!b.sf_scanned;
const ticket=ready?(await api('issue',{id})).ticket:null;
modal('Rental invoice · #FX-'+Number(id),`<section class="sfInvoice"><h2>FarmXchange</h2><p>${E(b.equipment_name)} · ${E(b.farmer_name)}</p><p>${D(b.start_date)} · ${E(b.payment_status)} ${E(b.payment_ref)}</p>${bill(b.total_amount)}${qr(ticket)}${b.sf_scanned?btn('report','Smart Field',id):''}${btn('print','Print / Save PDF')}</section>`)
}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-sf]');if(!b)return;const {sf,ref}=b.dataset;b.disabled=true;
try{await ({details,lookup,invoice,report,scan,edit,attach:async id=>{await api('attach',{id});await report(id)},print:()=>window.print(),preview:async id=>field(await api('preview',{id}),true)})[sf](ref)}catch(err){toast(err.message)}finally{b.disabled=false}});
return {compass,invoice,mini,icon,profile,actions,qr,btn,bill,report}
})();