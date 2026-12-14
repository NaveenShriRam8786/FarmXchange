const equipmentRatingWords = {
  en: ['Sample rating', 'Rating', 'No reviews yet'],
  ta: ['மாதிரி மதிப்பீடு', 'மதிப்பீடு', 'இன்னும் மதிப்புரைகள் இல்லை'],
  hi: ['नमूना रेटिंग', 'रेटिंग', 'अभी कोई समीक्षा नहीं'],
  ml: ['മാതൃകാ റേറ്റിങ്', 'റേറ്റിങ്', 'ഇതുവരെ അവലോകനങ്ങളില്ല'],
  te: ['నమూనా రేటింగ్', 'రేటింగ్', 'ఇంకా సమీక్షలు లేవు'],
  kn: ['ಮಾದರಿ ರೇಟಿಂಗ್', 'ರೇಟಿಂಗ್', 'ಇನ್ನೂ ವಿಮರ್ಶೆಗಳಿಲ್ಲ']
};
window.fxEquipmentRating = function(input) {
  const words = equipmentRatingWords[window.fxLocale?.lang] || equipmentRatingWords.en;
  const units = Array.isArray(input) ? input : [input];
  const labels = [];
  for (const sample of [false, true]) {
    const scores = units.filter(e => !!e.catalogue_unit === sample)
      .map(e => Number(sample ? e.sample_rating : e.rating)).filter(n => n >= 1 && n <= 5);
    if (!scores.length) continue;
    const low = Math.min(...scores).toFixed(1), high = Math.max(...scores).toFixed(1);
    labels.push(words[1] + ' ★ ' + (low === high ? low : low + '–' + high) + '/5');
  }
  return labels.join(' · ') || words[2];
};
window.fxAvailableOn = function(payload,day) {
  const occupied = rows => new Set((rows||[]).filter(b=>String(b.start_date).slice(0,10)<=day && String(b.end_date).slice(0,10)>=day).map(b=>String(b.equipment_id)));
  const rented=occupied(payload.busy), held=occupied(payload.fleetBusy);
  return [...payload.units.filter(e=>e.review_state==='verified' && e.status==='Available' && (!String(e.type_id).startsWith('FX-AP-') || e.drone_compliant) && !rented.has(String(e.id))),
    ...payload.fleet.filter(e=>e.status==='Available' && !held.has(String(e.id)))];
};
window.fxRentalDay = () => new Date(Date.now()+19800000).toISOString().slice(0,10);
window.fxBrowse = async function(root, options = {}) {

  const h = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ru = x => '₹'+Number(x).toLocaleString('en-IN');
  const q = sel => root.querySelector(sel);
  let types, payload;
  try {
    const response = await fetch('/api/catalogue');
    if (!response.ok) throw Error();
    payload=await response.json();types=payload.types;
    if(!options.units){options.units=payload.units||[];options.reserved=(e,date)=>(payload.busy||[]).some(b=>String(e.id)===String(b.equipment_id)&&String(b.start_date).slice(0,10)<=date&&String(b.end_date).slice(0,10)>=date);options.openUnit=id=>location.assign('/?equipment='+encodeURIComponent(id));}
    if(options.units){
      const owners=new Map(options.units.map(e=>[String(e.id),e]));
      payload.units=payload.units.map(e=>({...e,location:owners.get(String(e.id))?.location||e.location}));
    }
    if (!Array.isArray(types)) throw Error();
  } catch {
    root.innerHTML='<p>'+'The catalogue could not be loaded.'+'</p><button data-retry>'+'Retry'+'</button>';
    q('[data-retry]').onclick=()=>fxBrowse(root,options); return;
  }
  let units=[]; const filters={};
  const categories=window.FX_CATEGORIES;
  const cn=c=>c;
  const op=(value,label)=>'<option value="'+h(value)+'">'+h(label)+'</option>';
  const field=(key,label,html)=>'<label>'+h(label)+html.replace('FIELD','data-filter="'+key+'"')+'</label>';
  const selects=(key,label,all,list)=>field(key,label,'<select FIELD>'+op('',all)+list.map(x=>op(x[0],x[1])).join('')+'</select>');
  const all='All',search='Machine, brand, model or local name';
  root.classList.add('fx-browser');
  root.innerHTML='<header><p>FarmXchange / '+'Explore'+'</p><h1>'+'Equipment catalogue'+'</h1></header><section class="fx-controls">'+field('query','Search','<input FIELD type="search" placeholder="'+search+'">')+selects('category','Category',all,categories.map(c=>[c.name,cn(c.name)]))+selects('sort','Order','Relevance',[['asc','Lowest hourly estimate'],['desc','Highest hourly estimate'],['near','Nearest unit'],['recent','Newest owner listing']])+'</section><details open class="fx-more"><summary>'+'Location, availability and price'+'</summary><div class="fx-controls">'+selects('district','Service district',all,window.FX_DISTRICTS.map(d=>[d,d]))+field('place','Village or town','<input FIELD>')+field('date','Rental date','<input FIELD type="date">')+field('max','Max. catalogue estimate ₹/h','<input FIELD type="number" min="0">')+selects('operator','Operator',all,[['yes','Included']])+selects('live','Listings',all,[['yes','Available units only']])+selects('radius','Distance',all,[5,10,25,50,100].map(v=>[v,v+' km']))+'<button type="button" data-gps>'+'Use my location'+'</button></div><small data-location role="status"></small></details><p data-total aria-live="polite"></p><small>Catalogue ratings are illustrative. Only verified owner listings use customer reviews.</small><div class="fx-grid"></div><dialog class="fx-dialog"></dialog>';
  const grid=q('.fx-grid'),dialog=q('dialog');
  let gps=null;
  q('[data-filter=date]').min=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date());
  const km=e=>{if(!gps||e.lat==null||e.lng==null)return Infinity;const r=Math.PI/180,a=(e.lat-gps.latitude)*r,b=(e.lng-gps.longitude)*r;return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin(a/2)**2+Math.cos(gps.latitude*r)*Math.cos(e.lat*r)*Math.sin(b/2)**2)))};
  function matches(t){return units.filter(e=>e.type_id===t.id&&(!filters.district||e.service_district===filters.district)&&(!filters.place||window.fxLocale.searchText(e.location||'').includes(filters.place.toLowerCase()))&&(!filters.operator||e.operator_included)&&(!filters.radius||km(e)<=Number(filters.radius)))}
  const extraPhotos={"FX-HV-001":["Elmschrat","CC BY-SA 4.0","01-rice_combine_harvester.jpg"],"FX-HV-002":["David Hawgood","CC BY-SA 2.0","Combine_harvester_cutting_wheat_field_-_geograph.org.uk_-_520759.jpg"],"FX-HV-003":["Ermell","CC BY-SA 4.0","Claas_Lexion_480-20080806-RM-133435.jpg"],"FX-HV-007":["The Rising Maratha","CC BY-SA 4.0","Groundnut_Digger_with_Vibration_Pads.jpg"],"FX-HV-008":["AVR bv","CC BY-SA 4.0","AVR_Puma_4.0_self-propelled_potato_harvester.jpg"],"FX-HV-009":["Gtmhim","CC BY-SA 4.0","Tractor_Driven_Onion_Harvester_-_Front_View.jpg"],"FX-HV-006":["Kimberly Vardeman","CC BY 2.0","John_Deere_cotton_harvester_kv01.jpg"],"FX-HV-011":["PekePON","CC BY-SA 3.0","Honda_Reaper-binder_T55_HCH.jpg"],"FX-AP-001":["Vis M","CC BY-SA 4.0","Sprinkler_drone.jpg"],"FX-IR-001":["Longhair","CC BY 2.5","Diesel_pump_irrigation.jpg"],"FX-SP-001":["Alan Murray-Rust","CC BY-SA 2.0","Seed_drill_-_geograph.org.uk_-_1771557.jpg"],"FX-TR-001":["SnapMeUp","CC BY-SA 4.0","Mahindra_Arjun_605_DI_tractor_with_trailer.JPG"],"FX-LP-002":["Evelyn Simak","CC BY-SA 2.0","1966_BMC_Mini_tractor_-_geograph.org.uk_-_5498049.jpg"],"FX-LP-003":["Bidemi Bernice","CC0","A_tractor_ploughing_a_farm_site.jpg"],"FX-LP-004":["Asurnipal","CC BY-SA 4.0","Kennelbach-MAN-tractor_(four-wheel_drive)r-Diesel-02ASD.jpg"],"FX-LP-005":["Timothy A. Gonsalves","CC BY-SA 4.0","Mitsubishi_Shakti_Power_Tiller_Coorg_Feb24_A7C_09418.jpg"],"FX-LP-006":["Dave Hitchborne","CC BY-SA 2.0","A_tractor_and_rotavator_tractor_mounted_tiller_at_Dalby_-_geograph.org.uk_-_554755.jpg"],"FX-LP-007":["Katzekorva","CC BY-SA 4.0","Disc_ploughs_in_field.jpg"],"FX-LP-009":["Kowloonese","CC BY 3.0","Disc_harrow_by_Case_IH.JPG"],"FX-LP-010":["Nigel Jones","CC BY-SA 2.0","Tractor_with_cultivator_-_geograph.org.uk_-_459621.jpg"],"FX-LP-014":["Sasu photography","CC BY-SA 4.0","Tractor_making_ridges.jpg"]};
  const photoRows=t=>{const a=(t.photos||[]).filter(x=>x.asset&&/^[A-Za-z0-9-]+$/.test(x.asset)).map(x=>({url:'/machinery/'+x.asset+'-480.webp',source:x.source,credit:x.credit,kind:x.kind,slot:x.slot}));const z=extraPhotos[t.id];if(z&&!a.some(x=>x.slot===1))a.push({url:'/catalogue-images/'+t.id+'-1.jpg',source:'https://commons.wikimedia.org/wiki/File:'+z[2],credit:z[0]+' · '+z[1],kind:'Reference photo',slot:1});return a.sort((x,y)=>x.slot-y.slot)};
  function photo(t,slot){
    const p=photoRows(t).find(x=>x.slot===slot);
    if(!p)return '<div style="min-height:150px;aspect-ratio:1.6;display:grid;place-content:center;text-align:center;padding:12px;background:#eef3e8;color:#395341"><img src="/equipment-placeholder.svg" alt="" style="width:76px;height:55px;object-fit:contain;margin:auto"><strong>'+h(t.name)+'</strong><small>'+'Reference photo unavailable'+'</small></div>';
    return '<img loading="lazy" width="384" height="240" style="width:100%;height:auto;aspect-ratio:1.6;object-fit:contain;background:#f2f5ed" src="'+h(p.url)+'" onerror="this.onerror=null;this.src=\'/equipment-placeholder.svg\'" alt="'+h(t.name+' · reference photo')+'">';
  }
  function photoCaption(t,slot){const p=photoRows(t).find(x=>x.slot===slot);if(!p)return '';const label=h([p.kind||'Reference photo',p.credit].filter(Boolean).join(' · '));return p.source&&/^https?:\/\//.test(p.source)?'<a href="'+h(p.source)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':label}
  function distance(e){const n=km(e);return Number.isFinite(n)?' · '+n.toFixed(1)+' km (approx.)':''}
  function listingNote(e){return e.catalogue_unit?' · '+'Catalogue pickup option; owner confirmation required':''}
  const bookLabel='Book Now';
  const bookButton=t=>'<button type="button" class="fx-book" data-book-type="'+h(t.id)+'">'+bookLabel+'</button>';
  function openOffer(e){if(!e)return;if(options.bookUnit && S.role==='Farmer'){window.fxMatchCheckout.explore(e,filters.date);return}if(e.catalogue_unit&&options.reserveFleet)options.reserveFleet(e,filters.date);else if(options.bookUnit)options.bookUnit(e.id,filters.date);else options.openUnit?.(e.id)}
  function book(t){
    const offers=matches(t).sort((a,b)=>{const d=km(a)-km(b);return Number.isFinite(d)?d:0});
    if(!offers.length){if(options.bookUnit && S.role==='Farmer'){window.fxMatchCheckout.explore({name:t.name,price:t.hour,unit:'hour',catalogue_unit:true,location:'Pickup to be confirmed'},filters.date);return}if(options.requestType)options.requestType(t);return}
    if(offers.length===1){openOffer(offers[0]);return}
    dialog.innerHTML='<h2>'+h(t.name)+'</h2><strong class="fxRating">'+h(window.fxEquipmentRating(offers))+'</strong><p>'+'Choose a pickup location'+'</p>'+offers.map(e=>'<button data-offer="'+h(e.id)+'">'+h(e.name)+' · '+h(e.location)+h(distance(e))+h(listingNote(e))+' · '+'<strong class="fxRating">'+h(window.fxEquipmentRating(e))+'</strong>'+' · '+ru(e.price)+' / '+h(e.unit)+'</button>').join('')+'<button data-close>'+'Close'+'</button>';
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    dialog.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>{dialog.close();openOffer(offers.find(e=>String(e.id)===b.dataset.offer))});
    dialog.showModal();
  }
  const unitFilters=()=>filters.district||filters.place||filters.date||filters.radius||filters.operator||filters.live;
  function draw(){
    units=window.fxAvailableOn(payload,filters.date||window.fxRentalDay());
    const words=(filters.query||'').toLowerCase().trim().split(/\s+/);
    const rows=types.map(t=>({t,u:matches(t)})).filter(({t,u})=>(!filters.category||t.category===filters.category)&&words.every(w=>window.fxLocale.searchText([t.id,t.name,t.ta,t.category,t.specs.brand,t.specs.model,t.specs.detail,...u.map(e=>[e.name,e.model,e.brand,e.capacity,e.location].join(' '))].join(' ')).includes(w))&&(!filters.max||t.hour<=Number(filters.max))&&(!unitFilters()||(options.units?u.length:t.units>0&&!filters.district&&!filters.place&&!filters.date&&!filters.operator&&!filters.radius)));
    const nearest=u=>Math.min(...u.map(km)),newest=u=>Math.max(0,...u.map(e=>Date.parse(e.created_at)||0));
    rows.sort((a,b)=>filters.sort==='asc'?a.t.hour-b.t.hour:filters.sort==='desc'?b.t.hour-a.t.hour:filters.sort==='near'?nearest(a.u)-nearest(b.u):filters.sort==='recent'?newest(b.u)-newest(a.u):categories.findIndex(c=>c.name===a.t.category)-categories.findIndex(c=>c.name===b.t.category)||a.t.id.localeCompare(b.t.id));
    q('[data-total]').textContent=rows.length+' '+'equipment types'+' · '+rows.reduce((n,r)=>n+r.u.length,0)+' '+'pickup options';
    grid.innerHTML=rows.map(({t,u})=>'<article>'+ photo(t,1)+'<div class="fx-body"><small>'+h(cn(t.category))+' · '+h(t.id)+'</small><h2>'+h(t.name)+'</h2><p class="fxRating">'+h(window.fxEquipmentRating(u))+'</p><p>'+h([t.specs.brand,t.specs.model].filter(Boolean).join(' ')||'Model not yet verified')+'</p><strong>'+ru(t.hour)+'</strong> / '+'hour · estimate'+'<p>'+'Pickup options'+' · '+u.length+(u.some(e=>e.catalogue_unit)?' · '+'confirmation required':'')+'</p><button data-type="'+h(t.id)+'">'+'View Details'+'</button> '+bookButton(t)+'</div></article>').join('')||'<p>'+'No matches. Try a different filter.'+'</p>';
  }
  root.oninput=e=>{if(e.target.dataset.filter){filters[e.target.dataset.filter]=e.target.value;draw()}};
  root.onchange=root.oninput;
  if(options.category&&options.category!=='All'){filters.category=options.category;q('[data-filter=category]').value=options.category;filters.live='yes';q('[data-filter=live]').value='yes';filters.date=window.fxRentalDay();q('[data-filter=date]').value=filters.date}
  q('[data-gps]').onclick=()=>{const status=q('[data-location]');if(!navigator.geolocation){status.textContent='Choose a service district.';return}navigator.geolocation.getCurrentPosition(pos=>{gps=pos.coords;status.textContent='Location detected';draw()},()=>{status.textContent='Location unavailable. Choose a district.'},{timeout:12000})};
  if(options.query){filters.query=options.query;q('[data-filter=query]').value=options.query}
  grid.onclick=e=>{e.stopPropagation();const button=e.target.closest('[data-book-type]');if(button){book(types.find(t=>t.id===button.dataset.bookType));return}const id=e.target.closest('[data-type]')?.dataset.type;if(!id)return;const t=types.find(v=>v.id===id),u=matches(t);
    dialog.innerHTML='<button data-close>'+'Close'+'</button><p>'+h(t.id)+' · '+h(cn(t.category))+'</p><h2>'+h(t.name)+'</h2><strong class="fxRating">'+h(window.fxEquipmentRating(u))+'</strong><p>'+h(t.specs.use)+'</p><div class="fx-gallery">'+(photoRows(t).length?photoRows(t).map(p=>'<figure>'+photo(t,p.slot)+'</figure>').join(''):photo(t,1))+'</div>'+(photoRows(t).length?'<details><summary>Photo sources</summary>'+photoRows(t).map(p=>'<p>'+photoCaption(t,p.slot)+'</p>').join('')+'</details>':'')+'<p>'+'Reference brand and model / series'+' · '+h([t.specs.brand,t.specs.model||'Model not yet verified',t.specs.detail].filter(Boolean).join(' · '))+'</p>'+(t.specs.source?'<a target="_blank" rel="noopener" href="'+h(t.specs.source)+'">'+'Specification source'+'</a>':'')+'<p><b>'+ru(t.hour)+'</b> / '+'hour · catalogue estimate'+(t.acre?' · '+ru(t.acre)+' / '+'acre':'')+'</p>'+bookButton(t)+'<h3>'+'Pickup locations'+'</h3>'+ (u.length?u.map(e=>'<button data-unit="'+h(e.id)+'">'+h(e.name)+' · '+h(e.location)+h(distance(e))+h(listingNote(e))+' · '+h(window.fxEquipmentRating(e))+' · '+ru(e.price)+' / '+h(e.unit)+' · '+(t.service?'Request service':'View rental')+'</button>').join(''):!options.units&&t.units?'<a href="/">'+'Sign in for owner quotes'+'</a>':'<p>'+'No verified rental available for this selection.'+'</p>');
    dialog.querySelector('[data-book-type]').onclick=()=>{dialog.close();book(t)};dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{dialog.close();(()=>{const e=u.find(x=>String(x.id)===b.dataset.unit);if(e.catalogue_unit || (options.bookUnit && S.role==='Farmer'))openOffer(e);else options.openUnit?.(e.id)})()});dialog.showModal();
  };
  draw();
};