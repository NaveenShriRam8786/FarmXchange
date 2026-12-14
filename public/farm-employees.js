(()=>{
const words={
en:'My Farm Partner|Employees and photos|Add employee|Name|Role|Driver|Machine operator|Farm worker|Other|Mobile number|Village|Photos (up to 3)|Save employee|Close|No employees added yet.|View photos|Choose up to three JPG, PNG or WebP photos.|Saving…|Cancel|Optional|Loading…|Please try again.',
ta:'என் பண்ணைக் கூட்டாளர்|ஊழியர்களும் புகைப்படங்களும்|ஊழியரைச் சேர்க்க|பெயர்|பணி|ஓட்டுநர்|இயந்திர இயக்குநர்|பண்ணைத் தொழிலாளர்|மற்றவை|கைபேசி எண்|கிராமம்|புகைப்படங்கள் (அதிகபட்சம் 3)|ஊழியரைச் சேமிக்க|மூடு|இன்னும் ஊழியர்கள் சேர்க்கப்படவில்லை.|புகைப்படங்களைக் காண்க|மூன்று JPG, PNG அல்லது WebP படங்கள் வரை தேர்வுசெய்யவும்.|சேமிக்கப்படுகிறது…|ரத்து செய்|விருப்பத்திற்குரியது|ஏற்றப்படுகிறது…|மீண்டும் முயற்சிக்கவும்.',
hi:'मेरा कृषि साथी|कर्मचारी और फ़ोटो|कर्मचारी जोड़ें|नाम|भूमिका|ड्राइवर|मशीन ऑपरेटर|खेत मज़दूर|अन्य|मोबाइल नंबर|गाँव|फ़ोटो (अधिकतम 3)|कर्मचारी सहेजें|बंद करें|अभी कोई कर्मचारी नहीं है।|फ़ोटो देखें|तीन तक JPG, PNG या WebP फ़ोटो चुनें।|सहेजा जा रहा है…|रद्द करें|वैकल्पिक|लोड हो रहा है…|फिर कोशिश करें।',
ml:'എന്റെ കാർഷിക പങ്കാളി|ജീവനക്കാരും ചിത്രങ്ങളും|ജീവനക്കാരനെ ചേർക്കുക|പേര്|ജോലി|ഡ്രൈവർ|മെഷീൻ ഓപ്പറേറ്റർ|കർഷക തൊഴിലാളി|മറ്റുള്ളവ|മൊബൈൽ നമ്പർ|ഗ്രാമം|ചിത്രങ്ങൾ (പരമാവധി 3)|സംരക്ഷിക്കുക|അടയ്ക്കുക|ജീവനക്കാരെ ചേർത്തിട്ടില്ല.|ചിത്രങ്ങൾ കാണുക|മൂന്ന് JPG, PNG അല്ലെങ്കിൽ WebP ചിത്രങ്ങൾ വരെ തിരഞ്ഞെടുക്കുക.|സംരക്ഷിക്കുന്നു…|റദ്ദാക്കുക|ഐച്ഛികം|ലോഡ് ചെയ്യുന്നു…|വീണ്ടും ശ്രമിക്കുക.',
te:'నా వ్యవసాయ భాగస్వామి|సిబ్బంది మరియు ఫోటోలు|సిబ్బందిని చేర్చండి|పేరు|పాత్ర|డ్రైవర్|యంత్ర నిర్వాహకుడు|వ్యవసాయ కార్మికుడు|ఇతరులు|మొబైల్ నంబర్|గ్రామం|ఫోటోలు (గరిష్ఠంగా 3)|సేవ్ చేయండి|మూసివేయండి|సిబ్బంది ఇంకా లేరు.|ఫోటోలు చూడండి|మూడు JPG, PNG లేదా WebP ఫోటోల వరకు ఎంచుకోండి.|సేవ్ చేస్తోంది…|రద్దు|ఐచ్ఛికం|లోడ్ అవుతోంది…|మళ్లీ ప్రయత్నించండి.',
kn:'ನನ್ನ ಕೃಷಿ ಪಾಲುದಾರ|ನೌಕರರು ಮತ್ತು ಫೋಟೋಗಳು|ನೌಕರರನ್ನು ಸೇರಿಸಿ|ಹೆಸರು|ಪಾತ್ರ|ಚಾಲಕ|ಯಂತ್ರ ನಿರ್ವಾಹಕ|ಕೃಷಿ ಕಾರ್ಮಿಕ|ಇತರೆ|ಮೊಬೈಲ್ ಸಂಖ್ಯೆ|ಗ್ರಾಮ|ಫೋಟೋಗಳು (ಗರಿಷ್ಠ 3)|ಉಳಿಸಿ|ಮುಚ್ಚಿ|ಇನ್ನೂ ನೌಕರರನ್ನು ಸೇರಿಸಿಲ್ಲ.|ಫೋಟೋಗಳನ್ನು ನೋಡಿ|ಮೂರು JPG, PNG ಅಥವಾ WebP ಫೋಟೋಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.|ಉಳಿಸಲಾಗುತ್ತಿದೆ…|ರದ್ದು|ಐಚ್ಛಿಕ|ಲೋಡ್ ಆಗುತ್ತಿದೆ…|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'};
const t=i=>(words[window.fxLocale?.lang]||words.en).split('|')[i];
const roles=['Driver','Machine operator','Farm worker'];
async function api(data){const r=await fetch('/api/farm-employees',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error(t(21));return r.json()}
async function compress(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error(t(16));
 const url=URL.createObjectURL(file),img=new Image();
 try{img.src=url;await img.decode();const c=document.createElement('canvas'),k=Math.min(1,480/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);for(const quality of [.76,.56,.36]){const s=c.toDataURL('image/jpeg',quality);if(s.length<=85000)return s}throw Error(t(16))}finally{URL.revokeObjectURL(url)}
}
function open(){
 const d=document.createElement('dialog');d.className='fc-partner fx-employees';d.innerHTML='<header><h2>'+t(0)+'</h2><button data-close>'+t(13)+'</button></header><div data-body></div><p role="status"></p>';document.body.append(d);d.showModal();d.onclose=()=>d.remove();d.querySelector('[data-close]').onclick=()=>d.close();
 const body=d.querySelector('[data-body]'),status=d.querySelector('[role=status]');
 const tt=FXPlus.t;
 function fields(info={}){
 return '<div class="fxplus worker">'+[[tt('Daily rate (₹)','தினக்கூலி (₹)'),'rate','type="number" min="1" max="9999999"'],[tt('Skills, separated by commas','திறன்கள்'),'skills','maxlength="160"'],[tt('Experience and notes','அனுபவம், குறிப்புகள்'),'note','maxlength="300"']].map(([label,k,attr])=>'<label>'+label+'<input '+attr+' name="'+k+'" value="'+E(info[k])+'"></label>').join('')+'<label>'+tt('Availability','வேலை நிலை')+'<select name="availability">'+['Check availability','Available now','Busy'].map((x,i)=>'<option '+(info.availability===x?'selected':'')+' value="'+x+'">'+tt(x,['கேட்டறியவும்','வேலைக்கு தயார்','வேலையில் உள்ளார்'][i])+'</option>').join('')+'</select></label></div>'
 }
 const read=f=>Object.fromEntries(['rate','skills','note','availability'].map(k=>[k,f.elements[k].value]));
 function enhance(card,e,save){
 const x=e.details||{},wrap=document.createElement('div');wrap.className='fxplus worker';
 const num=(e.phone||'').replace(/[^0-9]/g,''),tel=num.length===10?'91'+num:num;
 wrap.innerHTML='<strong>'+sf.icon('payouts')+(x.rate?M(x.rate)+' / '+tt('day','நாள்'):tt('Rate on request','கூலி கேட்டறியவும்'))+'</strong><p>'+sf.icon('bookings')+E(x.availability||tt('Check availability','கிடைக்கும் நேரம் கேட்டறியவும்'))+'</p><div class="chips">'+(x.skills||e.role).split(',').filter(s=>s.trim()).map(s=>'<span>'+E(s.trim())+'</span>').join('')+'</div><p>'+E(x.note)+'</p><div class="chips">'+(/^[1-9]\d{8,14}$/.test(tel)?'<a href="tel:+'+tel+'">'+tt('Call','அழை')+'</a><a target="_blank" rel="noopener" href="https://wa.me/'+tel+'">WhatsApp</a>':'')+'<button type="button">'+tt('Edit details','மாற்று')+'</button><button type="button">★ '+(x.stars?E(x.stars)+'/5':tt('Rate','மதிப்பிடு'))+'</button></div><p>'+E(x.review)+'</p><div class="editor"></div>';
 card.append(wrap);
 wrap.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 const slot=wrap.querySelector('.editor');
 slot.innerHTML='<form>'+(i?'<strong>'+tt('Your private review','உங்கள் தனிப்பட்ட மதிப்புரை')+'</strong><div class="stars">'+[1,2,3,4,5].map(j=>'<button type="button" aria-label="'+j+' / 5">★</button>').join('')+'</div><textarea name="review" maxlength="500" placeholder="'+tt('Share your experience','உங்கள் அனுபவம்')+'">'+E(x.review)+'</textarea>':fields(x))+'<button type="submit">'+(i?tt('Submit review','பதிவிடு'):tt('Save','சேமி'))+'</button><button type="button" data-stop>'+t(18)+'</button></form>';
 const f=slot.firstChild,btn=f.querySelector('[type=submit]');let stars=Number(x.stars||0);
 function paint(){btn.disabled=!!i&&!stars;f.querySelectorAll('.stars button').forEach((el,j)=>{el.style.color=j<stars?'#cd8006':'#bdc7bc';el.setAttribute('aria-pressed',j<stars);el.onclick=()=>{stars=j+1;paint()}})}
 paint();f.querySelector('[data-stop]').onclick=()=>slot.replaceChildren();
 f.onsubmit=async ev=>{ev.preventDefault();btn.disabled=true;try{await save({...x,...(i?{stars,review:f.elements.review.value}:read(f))});await list()}catch(err){status.textContent=err.message;paint()}}
 })
 }
 function form(){status.textContent='';const field=(label,control)=>'<label>'+label+control+'</label>';body.innerHTML='<form>'+field(t(3),'<input required name="person" maxlength="80">')+field(t(4),'<select name="role">'+[5,6,7,8].map((n,i)=>'<option value="'+i+'">'+t(n)+'</option>').join('')+'</select>')+'<label hidden data-other>'+t(4)+'<input name="other" disabled maxlength="60"></label>'+field(t(9)+' · '+t(19),'<input type="tel" name="phone" maxlength="20">')+field(t(10)+' · '+t(19),'<input name="village" maxlength="100">')+fields()+field(t(11)+' · '+t(19),'<input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple>')+'<button type="submit">'+t(12)+'</button><button type="button" data-cancel>'+t(18)+'</button></form>';
 const f=body.querySelector('form'),el=f.elements,id=crypto.randomUUID();el.role.onchange=()=>{const other=el.role.value==='3';f.querySelector('[data-other]').hidden=!other;el.other.disabled=!other;el.other.required=other};f.querySelector('[data-cancel]').onclick=list;
 f.onsubmit=async ev=>{ev.preventDefault();const save=f.querySelector('[type=submit]');if(save.disabled)return;save.disabled=true;status.textContent=t(17);
 try{if(el.photos.files.length>3)throw Error(t(16));const photos=[];for(const file of el.photos.files)photos.push(await compress(file));await api({action:'add',details:read(f),id,name:el.person.value,role:roles[el.role.value]||el.other.value,phone:el.phone.value,village:el.village.value,photos});if(d.open)await list()}catch(e){status.textContent=e.message}finally{save.disabled=false}};
 }
 async function list(){body.replaceChildren();status.textContent=t(20);
 try{const {employees}=await api({action:'list'});status.textContent='';const add=document.createElement('button');add.textContent=t(2);add.onclick=()=>form();body.append(add);const heading=document.createElement('h3');heading.textContent='Tamil Nadu machinery operators';body.append(heading);const note=document.createElement('small');note.textContent=tt('Operator notes and ratings below stay on this device.','இந்த இயக்குநர்களின் குறிப்புகள் மற்றும் மதிப்பீடுகள் இந்தச் சாதனத்தில் சேமிக்கப்படும்.');body.append(note);const crew=document.createElement('div');crew.className='crew';body.append(crew);
 const operators=[['Arun','Tractor','Pollachi',0],['Karthik','Rotavator','Annur',2],['Senthil','Baler','Udumalpet',4],['Dinesh','Power weeder','Bhavani',5],['Murugan','Seed drill','Dharapuram',7],['Saravanan','Tractor loader','Coimbatore',9]];
 operators.forEach(([name,machine,village,i])=>{const a=document.createElement('article');a.innerHTML='<div class="fx-uniform"><img loading="lazy" src="/crew/operator-'+i+'.webp" alt="'+name+'"><img class="fx-shirt-badge" src="/logo.svg" alt="FarmXchange"></div><h3>'+name+'</h3><p>'+machine+' operator</p><small>'+sf.icon('pin')+village+'</small>';const key='fx-operator:'+S.user.id+':'+i;let details={};try{details=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 enhance(a,{role:machine,details},x=>localStorage.setItem(key,JSON.stringify(x)));crew.append(a)});if(employees.length){const h=document.createElement('h3');h.textContent=t(1);body.append(h)}
 for(const e of employees){const card=document.createElement('section');card.className='fcp-record';const name=document.createElement('h3'),details=document.createElement('p');name.textContent=e.name;details.textContent=[roles.includes(e.role)?t(5+roles.indexOf(e.role)):e.role,e.phone,e.village].filter(Boolean).join(' · ');card.append(name,details);body.append(card);enhance(card,e,details=>api({action:'update',id:e.card_id,details}));
 if(e.photo_count>0){const b=document.createElement('button');b.textContent=t(15)+' ('+e.photo_count+')';card.append(b);b.onclick=async()=>{b.disabled=true;try{const {photos}=await api({action:'photos',id:e.card_id});for(const src of photos){const img=new Image();img.src=src;img.alt=e.name;card.append(img)}b.remove()}catch(err){status.textContent=err.message;b.disabled=false}}}}
 }catch(err){status.textContent=err.message;const retry=document.createElement('button');retry.textContent=t(21);retry.onclick=list;body.append(retry)}}
 list();
}
window.fxEmployees={open,title:()=>t(0),description:()=>t(1)};
})();