window.fxBrowse = async function(root, options = {}) {
  const ta = options.lang === 'ta', tr = (en,tm) => ta ? tm : en;
  const h = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ru = x => '₹'+Number(x).toLocaleString('en-IN');
  const q = sel => root.querySelector(sel);
  let types;
  try {
    const response = await fetch('/api/catalogue');
    if (!response.ok) throw Error();
    const payload=await response.json();types=payload.types;
    if(!options.units){options.units=payload.units||[];options.reserved=(e,date)=>(payload.busy||[]).some(b=>String(e.id)===String(b.equipment_id)&&String(b.start_date).slice(0,10)<=date&&String(b.end_date).slice(0,10)>=date);options.openUnit=id=>location.assign('/?equipment='+encodeURIComponent(id));}
    if (!Array.isArray(types)) throw Error();
  } catch {
    root.innerHTML='<p>'+tr('The catalogue could not be loaded.','பட்டியலை ஏற்ற முடியவில்லை.')+'</p><button data-retry>'+tr('Retry','மீண்டும் முயலவும்')+'</button>';
    q('[data-retry]').onclick=()=>fxBrowse(root,options); return;
  }
  const units=options.units||[], filters={}, langCats=['நிலம் தயாரித்தல்','விதைப்பு மற்றும் நடவு','நீர்ப்பாசனம்','தெளிப்பு மற்றும் உரமிடுதல்','அறுவடை','அறுவடைக்குப் பின்','போக்குவரத்து','தோட்டக்கலை','சிறிய கைக்கருவிகள்','வேளாண் ட்ரோன்கள்'];
  const categories=window.FX_CATEGORIES;
  const cn=c=>ta?(langCats[categories.findIndex(v=>v.name===c)]||c):c;
  const op=(value,label)=>'<option value="'+h(value)+'">'+h(label)+'</option>';
  const field=(key,label,html)=>'<label>'+h(label)+html.replace('FIELD','data-filter="'+key+'"')+'</label>';
  const selects=(key,label,all,list)=>field(key,label,'<select FIELD>'+op('',all)+list.map(x=>op(x[0],x[1])).join('')+'</select>');
  const all=tr('All','அனைத்தும்'),search=tr('Machine, brand, model or தமிழ் பெயர்','இயந்திரம், பிராண்ட் அல்லது மாடல்');
  root.classList.add('fx-browser');
  root.innerHTML='<header><p>FarmXchange / '+tr('Explore','தேடல்')+'</p><h1>'+tr('Equipment catalogue','வேளாண் இயந்திரப் பட்டியல்')+'</h1></header><section class="fx-controls">'+field('query',tr('Search','தேடுக'),'<input FIELD type="search" placeholder="'+search+'">')+selects('category',tr('Category','வகை'),all,categories.map(c=>[c.name,cn(c.name)]))+selects('sort',tr('Order','வரிசை'),tr('Relevance','பொருத்தம்'),[['asc',tr('Lowest hourly estimate','குறைந்த மணிநேர மதிப்பீடு')],['desc',tr('Highest hourly estimate','அதிக மணிநேர மதிப்பீடு')],['near',tr('Nearest owner unit','அருகிலுள்ள இயந்திரம்')],['recent',tr('Newest owner listing','புதிய உரிமையாளர் பதிவு')]])+'</section><details class="fx-more"><summary>'+tr('Location, availability and price','இடம், கிடைக்கும் தேதி மற்றும் விலை')+'</summary><div class="fx-controls">'+selects('district',tr('Service district','சேவை மாவட்டம்'),all,window.FX_DISTRICTS.map(d=>[d,d]))+field('place',tr('Village or town','கிராமம் அல்லது நகரம்'),'<input FIELD>')+field('date',tr('Rental date','வாடகை தேதி'),'<input FIELD type="date">')+field('max',tr('Max. catalogue estimate ₹/h','அதிகபட்ச மதிப்பீடு ₹/மணி'),'<input FIELD type="number" min="0">')+selects('operator',tr('Operator','இயக்குபவர்'),all,[['yes',tr('Included','உட்பட')]])+selects('live',tr('Listings','பதிவுகள்'),all,[['yes',tr('Verified units only','சரிபார்க்கப்பட்டவை மட்டும்')]])+selects('radius',tr('Distance','தூரம்'),all,[5,10,25,50,100].map(v=>[v,v+' km']))+'<button type="button" data-gps>'+tr('Use my location','எனது இருப்பிடம்')+'</button></div><small data-location role="status"></small></details><p data-total aria-live="polite"></p><div class="fx-grid"></div><dialog class="fx-dialog"></dialog>';
  const grid=q('.fx-grid'),dialog=q('dialog');
  let gps=null;
  const km=e=>{if(!gps||e.lat==null||e.lng==null)return Infinity;const r=Math.PI/180,a=(e.lat-gps.latitude)*r,b=(e.lng-gps.longitude)*r;return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin(a/2)**2+Math.cos(gps.latitude*r)*Math.cos(e.lat*r)*Math.sin(b/2)**2)))};
  function matches(t){return units.filter(e=>e.type_id===t.id&&e.review_state==='verified'&&e.status==='Available'&&(t.id.slice(3,5)!=='AP'||e.drone_compliant)&&(!options.reserved?.(e,filters.date||new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date())))&&(!filters.district||e.service_district===filters.district)&&(!filters.place||(e.location||'').toLowerCase().includes(filters.place.toLowerCase()))&&(!filters.operator||e.operator_included)&&(!filters.radius||km(e)<=Number(filters.radius)))}
  function photo(p,t,width=480){return '<img loading="lazy" width="'+width+'" height="'+width*0.75+'" src="/machinery/'+h(p.asset)+'-'+width+'.webp" alt="'+h((ta?t.ta:t.name)+' · '+p.view_name)+'">'}
  const unitFilters=()=>filters.district||filters.place||filters.date||filters.radius||filters.operator||filters.live;
  function draw(){
    const words=(filters.query||'').toLowerCase().trim().split(/\s+/);
    const rows=types.map(t=>({t,u:matches(t)})).filter(({t,u})=>(!filters.category||t.category===filters.category)&&words.every(w=>[t.id,t.name,t.ta,t.category,t.specs.brand,t.specs.model,t.specs.detail,...u.map(e=>[e.name,e.model,e.brand,e.capacity,e.location].join(' '))].join(' ').toLowerCase().includes(w))&&(!filters.max||t.hour<=Number(filters.max))&&(!unitFilters()||(options.units?u.length:t.units>0&&!filters.district&&!filters.place&&!filters.date&&!filters.operator&&!filters.radius)));
    const nearest=u=>Math.min(...u.map(km)),newest=u=>Math.max(0,...u.map(e=>Date.parse(e.created_at)||0));
    rows.sort((a,b)=>filters.sort==='asc'?a.t.hour-b.t.hour:filters.sort==='desc'?b.t.hour-a.t.hour:filters.sort==='near'?nearest(a.u)-nearest(b.u):filters.sort==='recent'?newest(b.u)-newest(a.u):categories.findIndex(c=>c.name===a.t.category)-categories.findIndex(c=>c.name===b.t.category)||a.t.id.localeCompare(b.t.id));
    q('[data-total]').textContent=rows.length+' '+tr('equipment types','இயந்திர வகைகள்');
    grid.innerHTML=rows.map(({t,u})=>'<article>'+ (t.photos.length?photo(t.photos[0],t):'<div class="fx-missing">'+h(cn(t.category))+'<small>'+tr('Photo pending','படம் இன்னும் சேர்க்கப்படவில்லை')+'</small></div>')+'<div class="fx-body"><small>'+h(cn(t.category))+' · '+h(t.id)+'</small><h2>'+h(ta?t.ta:t.name)+'</h2><div>'+h(ta?t.name:t.ta)+'</div><p>'+h([t.specs.brand,t.specs.model].filter(Boolean).join(' ')||tr('Model not yet verified','மாடல் இன்னும் சரிபார்க்கப்படவில்லை'))+'</p><strong>'+ru(t.hour)+'</strong> / '+tr('hour · estimate','மணி · மதிப்பீடு')+'<p>'+tr('Available units','கிடைக்கும் இயந்திரங்கள்')+' · '+(options.units?u.length:t.units)+'</p><button data-type="'+h(t.id)+'">'+tr('View details','விவரங்கள்')+'</button></div></article>').join('')||'<p>'+tr('No matches. Try a different filter.','பொருத்தங்கள் இல்லை. வடிகட்டியை மாற்றவும்.')+'</p>';
  }
  root.oninput=e=>{if(e.target.dataset.filter){filters[e.target.dataset.filter]=e.target.value;draw()}};
  root.onchange=root.oninput;
  if(options.category&&options.category!=='All'){filters.category=options.category;q('[data-filter=category]').value=options.category}
  q('[data-gps]').onclick=()=>{const status=q('[data-location]');if(!navigator.geolocation){status.textContent=tr('Choose a service district.','மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.');return}navigator.geolocation.getCurrentPosition(pos=>{gps=pos.coords;status.textContent=tr('Location detected','இருப்பிடம் கண்டறியப்பட்டது');draw()},()=>{status.textContent=tr('Location unavailable. Choose a district.','இருப்பிடம் கிடைக்கவில்லை. மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.')},{timeout:12000})};
  grid.onclick=e=>{const id=e.target.closest('[data-type]')?.dataset.type;if(!id)return;const t=types.find(v=>v.id===id),u=matches(t);
    dialog.innerHTML='<button data-close>'+tr('Close','மூடு')+'</button><p>'+h(t.id)+' · '+h(cn(t.category))+'</p><h2>'+h(ta?t.ta:t.name)+'</h2><div class="fx-gallery">'+t.photos.map(p=>'<figure>'+photo(p,t,1600)+'<figcaption>'+h(p.kind)+' · '+h(p.view_name)+' · '+(p.source?'<a href="'+h(p.source)+'" target="_blank" rel="noopener">'+h(p.credit)+'</a>':h(p.credit))+'</figcaption></figure>').join('')+'</div><p>'+h([t.specs.brand,t.specs.model||tr('Model not yet verified','மாடல் இன்னும் சரிபார்க்கப்படவில்லை'),t.specs.detail].filter(Boolean).join(' · '))+'</p>'+(t.specs.source?'<a target="_blank" rel="noopener" href="'+h(t.specs.source)+'">'+tr('Specification source','தொழில்நுட்ப விவர ஆதாரம்')+'</a>':'')+'<p><b>'+ru(t.hour)+'</b> / '+tr('hour · catalogue estimate','மணி · பட்டியல் மதிப்பீடு')+(t.acre?' · '+ru(t.acre)+' / '+tr('acre','ஏக்கர்'):'')+'</p><h3>'+tr('Verified owner offers','சரிபார்க்கப்பட்ட உரிமையாளர் பதிவுகள்')+'</h3>'+ (u.length?u.map(e=>'<button data-unit="'+h(e.id)+'">'+h(e.name)+' · '+h(e.location)+' · '+ru(e.price)+' / '+h(e.unit)+' · '+(t.service?tr('Request service','சேவையை கோரவும்'):tr('View rental','வாடகை விவரங்கள்'))+'</button>').join(''):!options.units&&t.units?'<a href="/">'+tr('Sign in for owner quotes','உரிமையாளர் விலைக்கு உள்நுழைக')+'</a>':'<p>'+tr('No verified rental available for this selection.','இந்தத் தேர்வுக்கு சரிபார்க்கப்பட்ட வாடகை இயந்திரம் கிடைக்கவில்லை.')+'</p>');
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{dialog.close();options.openUnit?.(b.dataset.unit)});dialog.showModal();
  };
  draw();
};