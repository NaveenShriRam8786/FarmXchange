window.FXPlus=(()=>{
const t=(en,ta)=>window.fxLocale?.lang==='ta'?ta:window.fxLocale?.translate(en)||en;
const svg=p=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>';
const cloud=svg('M6 20a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3 3 0 1 1 0 6Z M4 11a5 5 0 0 1 9-4 M8 1v2 M1 5l2 1 M16 3l-2 2');
const bell=document.querySelector('#notifications-btn');
bell.firstChild.remove();bell.insertAdjacentHTML('afterbegin',svg('M5 10a7 7 0 1 1 14 0v5l2 3H3l2-3Z M10 21h4'));
const sky=document.createElement('button');sky.className='icon-btn';sky.id='fx-sky';sky.innerHTML=cloud;sky.title='Local weather';sky.setAttribute('aria-label',sky.title);bell.before(sky);sky.onclick=weather;
const pop=(title,html)=>{modal(E(title),'<div class="fxplus">'+html+'</div>');return document.querySelector('#modal-root .fxplus')};
const groups=[['All','அனைத்தும்'],['Land & soil','நிலம் மற்றும் மண்'],['Crops','பயிர்கள்'],['Water & energy','நீர், ஆற்றல்'],['Machinery','இயந்திரங்கள்'],['Income & markets','வருமானம், சந்தை'],['Livestock & fisheries','கால்நடை, மீன்வளம்']];
const schemes=[
[1,'Soil Health Card','Get soil test results and nutrient recommendations for your plot. Ask a local testing lab about sampling.','மண் பரிசோதனை முடிவுகள் மற்றும் உரப் பரிந்துரைகள். மாதிரி எடுக்க உள்ளூர் ஆய்வகத்தை அணுகவும்.','www.myscheme.gov.in/schemes/shcs'],
[1,'PMKSY • Watershed Development','Village watershed projects support soil conservation, water harvesting and treatment of rainfed land. Check project areas with the district office.','மானாவாரி நிலப் பாதுகாப்பு, மழைநீர் சேமிப்பு. திட்டப் பகுதிகளை மாவட்ட அலுவலகத்தில் அறியலாம்.','wdcpmksy.dolr.gov.in'],
[2,'PMFBY • Crop Insurance','Insure notified crops against covered losses. Check your district, season, crop and enrolment deadline.','அறிவிக்கப்பட்ட பயிர்களுக்கான காப்பீடு. மாவட்டம், பருவம் மற்றும் கடைசி தேதியைச் சரிபார்க்கவும்.','pmfby.gov.in'],
[2,'National Food Security Mission','Seed, field demonstrations and production support for selected crops including pulses and cereals. Check district coverage.','தானியங்கள், பருப்பு வகைகளுக்கு விதைகள், செயல்விளக்கம் மற்றும் உற்பத்தி உதவி.','nfsm.gov.in'],
[2,'MIDH • Horticulture','Fruit, vegetable and flower growers can explore planting material, protected cultivation and post-harvest support through state missions.','பழம், காய்கறி, மலர் சாகுபடிக்கு நடவுப் பொருள், பசுமைக்குடில் மற்றும் அறுவடைக்குப் பிந்தைய உதவி.','www.midh.gov.in'],
[3,'Per Drop More Crop','Drip and sprinkler irrigation support. Check eligible land area and approved systems with the state department.','சொட்டு நீர் மற்றும் தெளிப்பு நீர்ப்பாசன உதவி. தகுதியான நில அளவை மாநிலத் துறையில் அறியவும்.','pmksy.gov.in/microirrigation/'],
[3,'PM-KUSUM','Solar pumps and solarisation of agricultural pumps. Check state agency notices for open application windows.','சூரிய சக்தி பம்புகள். விண்ணப்ப காலத்தை மாநில அறிவிப்பில் பார்க்கவும்.','pmkusum.mnre.gov.in'],
[4,'SMAM • Farm Mechanisation','Explore equipment assistance and custom hiring centres. Select your state and check the machinery list before purchase.','இயந்திர மானியம் மற்றும் வாடகை மையங்கள். வாங்கும் முன் மாநிலப் பட்டியலைப் பார்க்கவும்.','agrimachinery.nic.in'],
[5,'PM-KISAN','Income support for eligible landholding farmer families. Check exclusions, registration, eKYC and payment status.','தகுதியான நிலம் வைத்துள்ள விவசாயக் குடும்பங்களுக்கு வருமான உதவி. பதிவு மற்றும் பண நிலையைப் பார்க்கவும்.','www.pmkisan.gov.in'],
[5,'Agriculture Infrastructure Fund','Financing for eligible farm infrastructure such as warehouses and grading units. Check project and lender requirements.','கிடங்கு மற்றும் தரம் பிரிக்கும் மையங்கள் அமைக்கக் கடன் உதவி.','agriinfra.dac.gov.in'],
[5,'Kisan Credit Card • KCC','Check eligibility for bank credit for cultivation costs and working capital for allied farm activities.','சாகுபடிச் செலவு மற்றும் துணைத் தொழில்களுக்கான வங்கிக் கடன் தகுதியைச் சரிபார்க்கவும்.','rules.myscheme.gov.in/en/check-eligibility/kcc'],
[5,'PMFME • Food Processing','Micro food businesses and groups can explore credit-linked support, training and common processing facilities. Check current state notices.','சிறு உணவுப் பதப்படுத்தும் நிறுவனங்களுக்கு பயிற்சி மற்றும் கடன் சார்ந்த உதவி.','pmfme.mofpi.gov.in/pmfme/'],
[6,'National Livestock Mission','Explore poultry, sheep and goat enterprises, breed development and feed or fodder projects. Check eligible project sizes.','கோழி, ஆடு வளர்ப்பு மற்றும் தீவன உற்பத்திக்கான திட்டங்களை அறியுங்கள்.','monitor.dahd.gov.in/national-livestock-mission'],
[6,'PMMSY • Fisheries','Read the scheme guidelines for fish farming, hatcheries and cold storage. Confirm current opportunities with the fisheries department.','மீன் வளர்ப்பு, குஞ்சு பொரிப்பகம் மற்றும் குளிர்பதன வசதிக்கான வழிகாட்டி. தற்போதைய வாய்ப்புகளைத் துறையில் விசாரிக்கவும்.','www.dof.gov.in/sites/default/files/2021-12/PMMSY-Guidelines24-June2020.pdf'],
[5,'e-NAM • National Agriculture Market','Compare mandi prices and explore trading through participating agricultural markets.','சந்தை விலைகளை ஒப்பிட்டு வேளாண் சந்தைகளில் விற்பனை வாய்ப்புகளை அறியலாம்.','enam.gov.in/web/']];
function schemeCard(box){
 const b=document.createElement('button');b.className='fc-card';b.innerHTML='<span class="fc-mark">'+svg('M2 8l10-5 10 5H2M3 21h18M4 18h16M6 11v5m6-5v5m6-5v5')+'</span><strong>'+t('Popular Agri Schemes','முக்கிய வேளாண் திட்டங்கள்')+'</strong><span>'+t('Explore Government of India programmes','இந்திய அரசின் திட்டங்களை அறியுங்கள்')+'</span>';box.prepend(b);
 b.onclick=()=>{
 const root=pop(b.querySelector('strong').textContent,'<a class="sfGov" href="https://www.myscheme.gov.in/" target="_blank" rel="noopener"><img src="/myscheme.svg" alt="myScheme"> Government scheme directory ↗</a><input type="search" placeholder="'+t('Search schemes','திட்டம் தேடுக')+'" aria-label="Search schemes"><div class="chips"></div><p>'+t('Eligibility and application dates vary by state and season. Check the official portal.','தகுதி மற்றும் விண்ணப்பத் தேதிகளை அரசு தளத்தில் சரிபார்க்கவும்.')+'</p><section></section><a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener">myScheme · '+t('Explore all schemes','மேலும் திட்டங்கள்')+' ↗</a>');
 const input=root.querySelector('input');let cat=0;
 function draw(){
 root.querySelector('.chips').innerHTML=groups.map((g,i)=>'<button aria-pressed="'+(cat===i)+'">'+t(...g)+'</button>').join('');
 root.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>{cat=i;draw()});
 root.querySelector('section').innerHTML=schemes.filter(r=>(!cat||r[0]===cat)&&[...r,...groups[r[0]]].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())).map(([i,name,en,ta,url])=>'<article><small>'+t(...groups[i])+'</small><h3>'+E(name)+'</h3><p>'+t(en,ta)+'</p><a target="_blank" rel="noopener noreferrer" href="https://'+url+'">'+t('Official portal','அரசு இணையதளம்')+' ↗</a></article>').join('')||t('No matches','முடிவுகள் இல்லை')}
 input.oninput=draw;draw()
 }}
let notices=[],account;
const key=()=>'fx-events:'+account;
function badge(){
 const n=notices.concat(S.d?.notifications||[]).filter(x=>!x.is_read).length;
 const dot=document.querySelector('#notification-dot');dot.hidden=!n;bell.title=t('Notifications','அறிவிப்புகள்')+' · '+n;bell.setAttribute('aria-label',bell.title);
 try{localStorage.setItem(key(),JSON.stringify(notices))}catch{}
}
function log(group,title,body,id=crypto.randomUUID()){
 if(!account||account!==S.user?.id||notices.some(x=>x.id===id))return;
 notices=[{id,group,title,body,created_at:new Date().toISOString(),is_read:false},...notices].slice(0,40);badge()
}
function session(){
 account=S.user.id;try{notices=JSON.parse(localStorage.getItem(key())||'[]');if(!Array.isArray(notices))notices=[]}catch{notices=[]}
 let fresh=true;try{fresh=sessionStorage.getItem('fx-session')!==account;sessionStorage.setItem('fx-session',account)}catch{}
 if(fresh)log('System',t('Signed in','உள்நுழைந்துள்ளீர்கள்'),S.role+' · '+(S.user.city||''));
 badge()
}
function logout(){account=null;notices=[];try{sessionStorage.removeItem('fx-session')}catch{}}
async function inbox(){
 const root=pop(t('Notifications','அறிவிப்புகள்'),'<div class="chips"></div><section></section>');let group='All';
 const draw=()=>{
 const rows=[...notices,...(S.d.notifications||[]).map(n=>({...n,server:true,group:/payment|cash|invoice|refund/i.test(n.title)?'Payments':/request|book|rental/i.test(n.title)?'Bookings':'System'}))].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 const tabs=['All','Bookings','Payments','Weather','System'];
 root.firstChild.innerHTML=tabs.map((g,i)=>'<button aria-pressed="'+(group===g)+'">'+t(g,['அனைத்தும்','முன்பதிவு','பணம்','வானிலை','கணக்கு'][i])+' · '+rows.filter(n=>(g==='All'||n.group===g)&&!n.is_read).length+'</button>').join('');
 root.querySelectorAll('.chips button').forEach((b,i)=>b.onclick=()=>{group=tabs[i];draw()});
 const list=root.lastChild;list.replaceChildren();
 for(const n of rows.filter(n=>group==='All'||n.group===group)){
 const b=document.createElement('button');b.className='notice';b.dataset.unread=!n.is_read;b.innerHTML='<small>'+E(n.group)+' · '+E(new Date(n.created_at).toLocaleString('en-IN'))+'</small><strong>'+E(n.title)+'</strong>'+E(n.body);
 b.onclick=async()=>{b.disabled=true;try{if(n.server&&!n.is_read){await call('mark_notification_read',{id:n.id});const row=S.d.notifications.find(x=>x.id===n.id);if(row)row.is_read=true}n.is_read=true;badge();draw();if(n.group==='Weather')weather();if(n.group==='Bookings'||n.group==='Payments'){document.querySelector('#modal-root').replaceChildren();go(S.role==='Owner'?'requests':'bookings')}}catch(e){toast(e.message);b.disabled=false}};list.append(b)}
 if(!list.childElementCount)list.textContent=t('No notifications yet.','அறிவிப்புகள் இல்லை.')
 };draw();
 try{const data=await call();if(root.isConnected&&data.user.id===account){S.d.notifications=data.notifications;badge();draw()}}catch{if(root.isConnected)toast(t('Showing saved updates','சேமித்த அறிவிப்புகள்'))}
}
function weather(){
 const r=pop(t('Local weather','உள்ளூர் வானிலை'),'<div class="chips"><button>'+t('Use GPS','GPS பயன்படுத்து')+'</button></div><form><input aria-label="Town" placeholder="'+t('Town or village','ஊர் பெயர்')+'" required minlength="2" maxlength="80"><button>'+t('Search','தேடு')+'</button></form><section aria-live="polite"></section><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo ↗</a>');
 r.classList.add('sfWeather');const out=r.querySelector('section'),f=r.querySelector('form');f.querySelector('input').value=S.user.city||'';
 let seq=0;
 const start=()=>{out.textContent=t('Loading…','ஏற்றுகிறது…');return ++seq};
 const fail=n=>{if(seq===n)out.textContent=t('Location or forecast unavailable. Search for a nearby town or retry.','இடம் அல்லது வானிலை கிடைக்கவில்லை. அருகிலுள்ள ஊரைத் தேடவும்.')};
 const get=async url=>{const res=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error();return res.json()};
 async function show(lat,lon,name,n){
 if(seq!==n||!r.isConnected)return;
 try{
 const a=await get('https://api.open-meteo.com/v1/forecast?latitude='+lat.toFixed(2)+'&longitude='+lon.toFixed(2)+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&daily=precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKolkata&forecast_days=3');
 if(seq!==n||!r.isConnected)return;
 const c=a.current,d=a.daily;if(!Number.isFinite(c.temperature_2m))throw Error();
 const val=(v,u)=>Number.isFinite(v)?Math.round(v*10)/10+u:'—';
 out.innerHTML='<article class="'+(c.precipitation>0?'wet':'fair')+'"><strong>'+E(name)+'</strong><h2>'+cloud+' '+val(c.temperature_2m,'°C')+'</h2><small>'+E(c.time.replace('T',' '))+' IST</small><p>'+t('Humidity','ஈரப்பதம்')+' '+val(c.relative_humidity_2m,'%')+' · '+t('Wind','காற்று')+' '+val(c.wind_speed_10m,' km/h')+' · '+t('Rain','மழை')+' '+val(c.precipitation,' mm')+'</p></article><b>'+t('Forecast · rain chance','முன்னறிவிப்பு · மழை வாய்ப்பு')+'</b>'+d.time.map((day,i)=>'<div class="sfDay"><b>'+E(new Date(day+'T12:00:00').toLocaleDateString(document.documentElement.lang||'en',{weekday:'short',day:'numeric'}))+'</b><span>'+val(d.temperature_2m_min[i],'°')+' – '+val(d.temperature_2m_max[i],'°C')+'</span><strong>'+val(d.precipitation_probability_max[i],'%')+'</strong><progress max="100" value="'+Number(d.precipitation_probability_max[i])+'"></progress></div>').join('');
 for(let i=0;i<2;i++)if(d.precipitation_probability_max[i]>=70)log('Weather',t('Rain likely','மழை வாய்ப்பு')+' · '+name,d.time[i]+' · '+d.precipitation_probability_max[i]+'%','rain'+name+d.time[i])
 }catch{fail(n)}}
 r.querySelector('button').onclick=()=>{const n=start();if(!navigator.geolocation)return fail(n);navigator.geolocation.getCurrentPosition(({coords:c})=>show(c.latitude,c.longitude,'GPS · '+c.latitude.toFixed(2)+', '+c.longitude.toFixed(2),n),()=>fail(n),{timeout:9500,maximumAge:300000})};
 f.onsubmit=async e=>{e.preventDefault();const n=start();try{
 const a=await get('https://geocoding-api.open-meteo.com/v1/search?countryCode=IN&count=6&name='+encodeURIComponent(f.querySelector('input').value.trim()));
 if(n!==seq)return;if(!a.results?.length)return fail(n);
 out.replaceChildren();for(const p of a.results){const b=document.createElement('button');b.className='notice';b.textContent=[p.name,p.admin2,p.admin1].filter(Boolean).join(', ');b.onclick=()=>show(p.latitude,p.longitude,b.textContent,start());out.append(b)}
 }catch{fail(n)}};
 r.querySelector('button').click()
}
const ways=[['Cash in hand','நேரடி ரொக்கம்','M2 5h20v14H2z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 12h.1M19 12h.1'],['UPI app','UPI செயலி','M6 2h12v20H6zM11 19h2M9 11l2 2 4-5'],['UPI QR','UPI QR','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4M14 20h2M21 14v1'],['Credit card','கிரெடிட் கார்டு','M2 5h20v14H2zM2 10h20M6 15h4'],['Net banking','இணைய வங்கி','M2 8l10-5 10 5H2M3 21h18M4 18h16M6 11v5m6-5v5m6-5v5']];
function picker(select,slip){
 const box=document.createElement('div');box.className='fxplus';select.hidden=true;select.required=false;select.parentElement.after(box);
 const apps=['Google Pay','PhonePe','Paytm','BHIM','Other UPI'];
 const extras=['Debit card',...(slip?['Pay on credit']:[])];
 const logos={'Google Pay':'brand4.svg',PhonePe:'brand0.svg',Paytm:'brand1.svg',BHIM:'brand3.png'};
 const buttons=a=>a.map(x=>'<button type="button" aria-pressed="false">'+(logos[x]?'<img class="sfLogo" alt="" src="/'+logos[x]+'">':sf.icon(x==='Other UPI'?'phone':'card'))+E(x)+'</button>').join('');
 box.innerHTML='<div class="ways">'+ways.map(([en,ta,p])=>'<button type="button" aria-pressed="false">'+svg(p)+t(en,ta)+'</button>').join('')+'</div><div class="chips apps">'+buttons(apps)+'</div><div class="chips">'+buttons(extras)+'</div>';
 const all=[...ways.map(x=>x[0]),...apps,...extras],submit=select.form.querySelector('button:not([type]),button[type=submit]');
 select.replaceChildren(new Option('',''),...all.map(x=>new Option(x,x)));submit.disabled=true;
 const btns=box.querySelectorAll('button');
 btns.forEach((b,i)=>b.onclick=()=>{
 const upi=i===1||(i>=5&&i<5+apps.length);
 
 btns.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j||upi&&j===1)));
 select.value=i===1?'':all[i];submit.disabled=!select.value;select.dispatchEvent(new Event('change',{bubbles:true}))
 })
}
function pay(id){
 const b=S.d.bookings.find(x=>String(x.id)===String(id));if(!b)return toast('Booking unavailable');
 const r=pop(t('Payments','கட்டணங்கள்'),'<h3>#FX-'+Number(id)+' · '+E(M(b.total_amount))+'</h3>'+sf.bill(b.total_amount)+'<form><label>'+t('Payment method','கட்டண முறை')+'<select name="method"></select></label><p role="status"></p><button type="submit" class="btn btn-primary">'+t('Continue','தொடரவும்')+'</button></form>');
 const f=r.querySelector('form'),s=f.elements.method,msg=f.querySelector('p');picker(s,false);
 s.onchange=()=>msg.textContent=s.value==='Cash in hand'?t('Confirm this booking and pay the owner in person.','முன்பதிவை உறுதி செய்து உரிமையாளரிடம் பணம் செலுத்தவும்.'):t('Available apps and QR options depend on Razorpay and your device.','செயலிகள் மற்றும் QR வசதி Razorpay மற்றும் சாதனத்தைப் பொறுத்தது.');
 f.onsubmit=async ev=>{ev.preventDefault();if(!s.value||f.inFlight)return;f.inFlight=true;const method=s.value;
 try{if(method==='Cash in hand'){await call('cash',{booking_id:+id});await load()}else await onlineCheckout(id,method);if(r.isConnected)document.querySelector('#modal-root').replaceChildren()}catch(e){msg.textContent=e.message}finally{f.inFlight=false}}
}
document.addEventListener('click',async e=>{
 if(e.target.closest('#fx-payments-home')){
 const r=pop(t('Payments','கட்டணங்கள்'),'<h3>'+t('Booking payments','முன்பதிவுக் கட்டணங்கள்')+'</h3>');
 for(const x of S.d.bookings.filter(x=>x.farmer_user_id===S.user.id)){
 const b=document.createElement('button');b.className='notice';b.textContent='#FX-'+x.id+' · '+x.equipment_name+' · '+M(x.total_amount)+' · '+x.payment_status+' · '+x.status;
 if(x.status==='Accepted'&&x.payment_status!=='Paid'){b.textContent+=' →';b.onclick=()=>pay(x.id)}else b.disabled=true;r.append(b)
 }
 if(!r.querySelector('button'))r.insertAdjacentHTML('beforeend','<p>'+t('No bookings yet.','முன்பதிவுகள் இல்லை.')+'</p>');
 const all=document.createElement('button');all.textContent=t('View bookings and invoices','முன்பதிவு மற்றும் ரசீதுகள்');all.onclick=()=>{document.querySelector('#modal-root').replaceChildren();go('bookings')};r.append(all);return
 }
 const b=e.target.closest('[data-collect]');if(!b)return;
 const id=Number(b.dataset.collect),row=S.d.bookings.find(x=>+x.id===id);
 if(!row||!confirm('Have you received '+M(row.total_amount)+' in cash for #FX-'+id+'?'))return;
 b.disabled=true;try{await call('collect',{booking_id:id});await load()}catch(err){toast(err.message);b.disabled=false}
});
return {schemeCard,session,logout,log,inbox,picker,pay,t}
})();
