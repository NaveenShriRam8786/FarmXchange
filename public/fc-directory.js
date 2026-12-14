(()=>{
 const shapes={"connect":"<path d=\"M12 13V9c-5 0-8-3-8-7 5 0 8 2 8 7 0-5 3-7 8-7 0 4-3 7-8 7m0 4-8 5m8-5 8 5m-8-5v5\"/><circle cx=\"4\" cy=\"20\" r=\"1.6\"/><circle cx=\"12\" cy=\"20\" r=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"1.6\"/>","CHC":"<circle cx=\"7\" cy=\"16\" r=\"4\"/><circle cx=\"19\" cy=\"18\" r=\"2.5\"/><path d=\"M3 12V5h8l3 9h5l2 2M5 5v6m6 5h5M2 4h10\"/>","FPO":"<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M2 20v-2a7 7 0 0 1 14 0v2m0-15a3 3 0 0 1 0 6m2 3c3 0 4 3 4 6\"/>","Booth":"<path d=\"m3 10 2-6h14l2 6M3 10c0 3 4 4 6 1 2 3 5 3 7 0 2 3 5 2 5-1M5 13v7h14v-7m-10 7v-6h5v6\"/>","Care":"<path d=\"M4 13v-2a8 8 0 0 1 16 0v6c0 3-2 4-5 4\"/><rect x=\"2\" y=\"11\" width=\"5\" height=\"7\" rx=\"2\"/><rect x=\"17\" y=\"11\" width=\"5\" height=\"7\" rx=\"2\"/>"};
 const icon=(shape)=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg>';
 const actions={CHC:['Hire from a CHC','Rent machinery from a Custom Hiring Centre.'],FPO:['Connect with an FPO','Arrange machinery together through a Farmer Producer Organisation.'],Booth:['Find a Local Help Booth','Find in-person help and local contacts.'],Care:['Get Customer Care','Track a booking issue or ask for help.']};
 let onlyBookable=false,onlyPhone=false;let data=null,selected='',section='',contacts=false;
 const norm=s=>String(s||'').trim().toLowerCase();
 function home(){
 const root=document.querySelector('#view');
 root.innerHTML='<div class="fc-page"><button class="fc-back" data-view="home">Back to dashboard</button><h1>Farm Connect</h1><form id="fc-search"><label for="fc-village">Service village</label><div class="fc-search-row"><input id="fc-village" list="fc-places" maxlength="100" autocomplete="off" required><datalist id="fc-places"></datalist><button class="btn btn-primary">Search</button><button type="button" class="btn" id="fc-locate">Use my location</button></div></form><p id="fc-note" role="status"></p><div class="fc-options"></div><section id="fc-results" aria-live="polite"></section><button class="btn" id="fc-partner-home"></button> <button class="btn" id="fc-work">Manage partner requests</button> <a class="btn" href="/equipment-guide.html" target="_blank" rel="noopener">Equipment guide</a></div>';
 const box=root.querySelector('.fc-options'),input=root.querySelector('#fc-village'),note=root.querySelector('#fc-note');
 selected=selected||S.user?.village||'';input.value=selected;
 for(const [kind,[label,desc]] of Object.entries(actions)){
 const b=document.createElement('button');b.type='button';b.className='fc-card';b.innerHTML='<span class="fc-mark">'+icon(shapes[kind])+'</span><strong>'+label+'</strong><span>'+desc+'</span>';
 b.onclick=()=>{if(kind==='Care')return window.fcSupport.open();section=kind;contacts=false;selected=input.value.trim();show();if(!selected)input.focus();};b.dataset.fcKind=kind;box.append(b)}
 const team=document.createElement('button');team.type='button';team.className='fc-card';team.innerHTML='<span class="fc-mark">'+icon(shapes.FPO)+'</span><strong>'+window.fxEmployees.title()+'</strong><span>'+window.fxEmployees.description()+'</span>';team.onclick=window.fxEmployees.open;box.prepend(team);FXPlus.schemeCard(box);
 for(const [title,desc,fn] of [['Booth locator','Explore proposed service areas and local organisations.',window.fxBoothMap],['Booking & complaint helpline','Request support or check the missed-call service.',window.fxHelpline],['Open booth slip','Enter the booking number printed on the farmer’s slip.',()=>location.assign('/booth-slip.html')]]){const b=document.createElement('button');b.className='fc-card';b.innerHTML='<span class="fc-mark">'+icon(title==='Booth locator'?shapes.Booth:shapes.Care)+'</span><strong>'+title+'</strong><span>'+desc+'</span>';b.onclick=fn;box.append(b)}
 const partnerHome=root.querySelector('#fc-partner-home');
 partnerHome.textContent=window.fcPartner.title();
 partnerHome.onclick=window.fcPartner.dashboard;
 root.querySelector('#fc-work').onclick=()=>window.fcPartner.work();
 root.querySelector('#fc-search').onsubmit=e=>{e.preventDefault();selected=input.value.trim();if(!section)section='CHC';show()};
 function places(){return [...new Set([...(data?.places||[]).map(x=>x.village),...(data?.orgs||[]).flatMap(o=>o.villages||[])])]}
 function suggest(){input.focus();input.select();const list=places();note.textContent='';if(list.length){note.append(document.createTextNode('Search another area'));for(const v of list.filter(v=>norm(v)!==norm(selected)).slice(0,6)){let b=document.createElement('button');b.className='fc-link';b.textContent=v;b.onclick=()=>{input.value=selected=v;note.textContent='';show()};note.append(b)}}}
 root.querySelector('#fc-locate').onclick=()=>{if(!navigator.geolocation){note.textContent='Choose your village manually.';return}note.textContent='Finding your location…';navigator.geolocation.getCurrentPosition(pos=>{if(!input.isConnected)return;let a=pos.coords.latitude,b=pos.coords.longitude;const near=(data?.places||[]).filter(p=>p.lat!=null&&p.lng!=null).map(p=>[p,Math.hypot((p.lat-a)*111,(p.lng-b)*111*Math.cos(a*Math.PI/180))]).sort((x,y)=>x[1]-y[1])[0];if(!near||near[1]>20){note.textContent='Choose your village manually.';return}input.value=near[0].village;note.textContent='Nearest listed village. Confirm with Search.';input.focus()},()=>note.textContent='Choose your village manually.',{timeout:12000,maximumAge:60000})};
 function show(){
 const out=root.querySelector('#fc-results');if(!out)return;out.replaceChildren();box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fcKind===section)));
 if(!section)return;
 const heading=document.createElement('h2');heading.textContent=actions[section][0];out.append(heading);
 if(section==='CHC'||section==='FPO'){
   const official=document.createElement('article');official.className='fc-record';
   const link=document.createElement('a');link.className='btn';link.target='_blank';link.rel='noopener noreferrer';
   if(section==='CHC'){link.textContent='Government machinery hire · Tamil Nadu e-Vadagai';link.href='https://kooturavu.tn.gov.in/services/evadagai'}
   else{link.textContent='Coimbatore district · Government FPO directory';link.href='https://www.tnagriculture.in/dashboard/report/13_13.pdf';
     const names=document.createElement('p');names.translate=false;names.textContent='Kovai Farmer Producer Company Ltd. (KG Chavadi) · Karpaga Viruksham Coconut Producer Company Ltd. (Pollachi)';official.append(names)}
   official.append(link);out.append(official)
 }
 if(!selected){out.insertAdjacentHTML('beforeend','<p>Choose a service village to see local contacts.</p>');return}
 if(!data)return;
 const options=document.createElement('div');options.className='fc-tabs';for(const [caption,current,set] of [['Booking available',onlyBookable,v=>onlyBookable=v],['Phone available',onlyPhone,v=>onlyPhone=v]]){const b=document.createElement('button');b.textContent=caption;b.setAttribute('aria-pressed',String(current));b.onclick=()=>{set(!current);show()};options.append(b)}out.append(options);
 if(section==='Booth'){let tabs=document.createElement('div');tabs.className='fc-tabs';for(const [i,label] of ['Find a Booth','Booth Contacts'].entries()){let btn=document.createElement('button');btn.textContent=label;btn.setAttribute('aria-pressed',String(contacts===!!i));btn.onclick=()=>{contacts=!!i;show()};tabs.append(btn)}out.append(tabs)}
 const found=data.orgs.filter(o=>(o.kind===section||(section==='Booth'&&o.kind==='Office'))&&(o.villages||[]).some(v=>norm(v)===norm(selected))&&(!onlyBookable||(o.partner&&o.active_villages?.some(v=>norm(v)===norm(selected))))&&(!(contacts||onlyPhone)||o.phone));
 if(!found.length){out.insertAdjacentHTML('beforeend','<p>No centres match this village and filters.</p><button class="btn fc-other">Search another area</button>');out.querySelector('.fc-other').onclick=suggest;return}
 for(const o of found){const article=document.createElement('article');article.className='fc-record';const title=o.kind==='Office'?'Agricultural Information Centre':o.kind;article.innerHTML='<small>'+E(title)+'</small><h3 translate="no">'+E(o.name)+'</h3>';
 const active=o.partner&&o.active_villages.some(v=>norm(v)===norm(selected));
 if(!contacts){for(const [k,v] of [['Service villages',o.villages.join(', ')],['Services',o.services],['Address',o.address],['Opening hours',o.hours||'Contact the centre for hours.']]){if(v)article.insertAdjacentHTML('beforeend','<p><b>'+k+'</b> · <span>'+E(v)+'</span></p>')}}
 const links=document.createElement('div');links.className='fc-tabs';const add=(label,url)=>{let a=document.createElement('a');a.textContent=label;a.href=url;if(!url.startsWith('tel:')){a.target='_blank';a.rel='noopener noreferrer'}links.append(a)};
 if(o.phone){add('Call','tel:'+o.phone.replace(/[^+0-9]/g,''));links.lastChild.append(document.createTextNode(' '+o.phone))}
 if(o.address)add('Get directions','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.address));if(/^https?:\/\//i.test(o.source))add('Source',o.source);
 if(active&&!contacts){let btn=document.createElement('button');btn.className='btn btn-primary';btn.textContent=o.kind==='Booth'?'Assisted Booking Available':actions[o.kind][0];btn.onclick=()=>window.fcPartner.open(o,selected);links.append(btn)}
 article.append(links);out.append(article)}
 }
 async function load(){note.textContent='Loading directory…';try{const r=await fetch('/api/fc-directory',{cache:'no-store'});if(!r.ok)throw Error();let result=await r.json();if(!input.isConnected)return;data=result;note.textContent='';for(const v of places()){let opt=document.createElement('option');opt.value=v;root.querySelector('#fc-places').append(opt)}show()}catch{if(!input.isConnected)return;note.textContent='Directory unavailable.';let retry=document.createElement('button');retry.className='fc-link';retry.textContent='Retry';retry.onclick=load;note.append(retry)}}
 data=null;load();show();
 }
 window.fcDirectory={home};
})();