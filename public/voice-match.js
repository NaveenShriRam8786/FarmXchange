(()=>{
const languages={en:'English',ta:'தமிழ்',ml:'മലയാളം',te:'తెలుగు',kn:'ಕನ್ನಡ',hi:'हिन्दी',bn:'বাংলা',gu:'ગુજરાતી',mr:'मराठी',pa:'ਪੰਜਾਬੀ',or:'ଓଡ଼ିଆ',ur:'اردو'};
const words={en:['Voice assistant','Speak','Review request','Use reviewed fields','What did you say?','Listening…','Check the transcript and each suggested field.','Microphone unavailable. Type or use keyboard dictation.','No fields identified. Edit the transcript or fill the form.'],ta:['குரல் உதவியாளர்','பேசவும்','விவரங்களைப் பார்க்க','சரிபார்த்த விவரங்களைப் பயன்படுத்து','நீங்கள் சொன்னது','கேட்கிறது…','சொன்னதையும் கண்டறிந்த விவரங்களையும் சரிபார்க்கவும்.','மைக் கிடைக்கவில்லை. தட்டச்சு அல்லது கீபோர்டு குரல் உள்ளீட்டை பயன்படுத்தவும்.','விவரங்களைத் தெளிவாகச் சொல்லவும் அல்லது படிவத்தை நிரப்பவும்.']};
Object.assign(words,{
hi:['वॉइस सहायक','बोलें','अनुरोध जाँचें','चुने हुए विवरण भरें','आपने क्या कहा?','सुन रहा है…','शब्द और विवरण जाँचें।','माइक उपलब्ध नहीं है। टाइप करें।','विवरण पहचान में नहीं आए।'],
ml:['ശബ്ദ സഹായി','സംസാരിക്കുക','വിവരങ്ങൾ പരിശോധിക്കുക','വിവരങ്ങൾ ഉപയോഗിക്കുക','പറഞ്ഞത്','കേൾക്കുന്നു…','വാക്കുകളും വിവരങ്ങളും പരിശോധിക്കുക.','മൈക്ക് ലഭ്യമല്ല. ടൈപ്പ് ചെയ്യുക.','വിവരങ്ങൾ തിരിച്ചറിഞ്ഞില്ല.'],
te:['వాయిస్ సహాయకుడు','మాట్లాడండి','అభ్యర్థనను పరిశీలించండి','వివరాలను వాడండి','మీరు చెప్పినది','వింటోంది…','వివరాలను తనిఖీ చేయండి.','మైక్ అందుబాటులో లేదు. టైప్ చేయండి.','వివరాలను గుర్తించలేకపోయాం.'],
kn:['ಧ್ವನಿ ಸಹಾಯಕ','ಮಾತನಾಡಿ','ವಿವರ ಪರಿಶೀಲಿಸಿ','ವಿವರ ಬಳಸಿ','ನೀವು ಹೇಳಿದ್ದು','ಕೇಳುತ್ತಿದೆ…','ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.','ಮೈಕ್ ಲಭ್ಯವಿಲ್ಲ. ಟೈಪ್ ಮಾಡಿ.','ವಿವರಗಳನ್ನು ಗುರುತಿಸಲಾಗಲಿಲ್ಲ.']});
const towns={Coimbatore:['கோயம்புத்தூர்','கோவை','कोयंबटूर','కోయంబత్తూర్','കോയമ്പത്തൂർ','ಕೊಯಮತ್ತೂರು'],Pollachi:['பொள்ளாச்சி','पोल्लाची','పొల్లాచి','പൊള്ളാച്ചി','ಪೊಳ್ಳಾಚಿ'],Annur:['அன்னூரில்','அன்னூருக்கு','அன்னூர்','अन्नूर','అన్నూర్','അന്നൂർ','ಅನ್ನೂರು'],Ganeshapuram:['கணேசபுரம்','கணேஷ்புரம்']};
const machineAliases={Tractor:'tractor டிராக்டர் டிராக்டரு டிராக்ட்டர் ட்ராக்டர் டிராக்டரை ट्रैक्टर ट्रैक्टरची ಟ್ರ್ಯಾಕ್ಟರ್ ట్రాక్టర్ ട്രാക്ടർ',Rotavator:'rotavator rotavater ரொட்டவேட்டர் ரோட்டவேட்டர் ரோட்டாவேட்டர் रोटावेटर రోటావేటర్ റോട്ടാവേറ്റർ ರೋಟಾವೇಟರ್',Harvester:'harvester அறுவடை हार्वेस्टर హార్వెస్టర్ ഹാർവെസ്റ്റർ ಹಾರ್ವೆಸ್ಟರ್',Sprayer:'sprayer தெளிப்பான் स्प्रेयर స్ప్రేయర్ സ്പ്രേയർ ಸ್ಪ್ರೇಯರ್'};
const numbers={one:1,two:2,three:3,four:4,five:5,ten:10,'ஒரு':1,'இரண்டு':2,'ரெண்டு':2,'மூணு':3,'மூன்று':3,'நாலு':4,'ஐந்து':5,'அஞ்சு':5,'பத்து':10,'पाँच':5,'पांच':5,'ಐದು':5,'ఐదు':5,'അഞ്ച്':5};
function fallback(text){let s=text.toLowerCase(),r={};const put=(k,v,e)=>r[k]={value:v,evidence:e};const hits=Object.entries(machineAliases).map(([k,a])=>[k,a.split(' ').find(w=>s.includes(w))]).filter(x=>x[1]);if(hits.length===1)put('machine',...hits[0]);const places=(window.fxBoothPlaces||[]).filter(p=>s.includes(p.name.toLowerCase()));const local=Object.entries(towns).map(([k,a])=>[k,[k.toLowerCase(),...a].find(n=>s.includes(n))]).filter(x=>x[1]);if(new Set([...places.map(p=>p.name),...local.map(p=>p[0])]).size===1){if(local.length)put('location',...local[0]);else put('location',places[0].name,places[0].name)};
 const units={acres:'acres?|ஏக்கர்|एकड़|ఎకరాలు|ഏക്കർ|ಎಕರೆ',hours:'hours?|மணி நேரம்|மணிநேரம்|மணி|घंटे|గంటలు|മണിക്കൂർ|ಗಂಟೆ',days:'days?|நாட்கள்|दिन|రోజులు|ദിവസം|ದಿನಗಳು'};for(const [k,u] of Object.entries(units)){let matches=[...s.matchAll(new RegExp('([0-9]+(?:[.][0-9]+)?|'+Object.keys(numbers).join('|')+')\\s*(?:'+u+')','gu'))];if(matches.length===1){const m=matches[0];put(k,numbers[m[1]]||Number(m[1]),m[0])}}
 const d=s.match(/tomorrow|நாளைக்கு|நாளை|రేపు|നാളെ|ನಾಳೆ/u);if(d&&!/day after|மறுநாள்|நாளை மற|நாளைக்கு மற|ఎల్లుండి/.test(s))put('date',new Date(Date.now()+86400000+19800000).toISOString().slice(0,10),d[0]);return r;}
function open(){const form=document.getElementById('smart-form');if(!form)return;const lang=window.fxLocale?.lang||'en',w=words[lang]||words.en;const d=document.createElement('dialog');d.className='fc-partner';d.innerHTML='<header><h2>'+w[0]+'</h2><button aria-label="Close">×</button></header><label>Speech language<select>'+Object.entries(languages).map(([k,n])=>'<option value="'+k+'-IN" '+(k===lang?'selected':'')+'>'+n+'</option>').join('')+'</select></label><button data-mic>'+w[1]+'</button><label>'+w[4]+'<textarea maxlength="700" rows="3"></textarea></label><button data-review>'+w[2]+'</button><p role="status"></p><div data-report></div>';document.body.append(d);d.showModal();const q=s=>d.querySelector(s),ta=q('textarea'),status=q('[role=status]'),report=q('[data-report]');let rec,rev=0;
 d.onclose=()=>{rec?.abort();d.remove()};q('header button').onclick=()=>d.close();const invalidate=()=>{rev++;report.replaceChildren()};ta.oninput=invalidate;
 const mic=q('[data-mic]'),langPicker=q('select');
 const reset=()=>{rec=null;mic.textContent=w[1];mic.disabled=false;mic.setAttribute('aria-pressed','false')};
 const stop=()=>{const active=rec;reset();active?.abort()};
 langPicker.onchange=stop;ta.oninput=()=>{stop();invalidate()};
 mic.onclick=()=>{
 if(rec){rec.stop();return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R){status.textContent=w[7];ta.focus();return}
 try{
 const active=rec=new R();active.lang=langPicker.value;active.interimResults=true;active.maxAlternatives=3;let heard=false;
 active.onresult=e=>{if(rec!==active)return;invalidate();heard=true;
 ta.value=Array.from(e.results,r=>r[0].transcript).join(' ').trim().slice(0,700);
 status.textContent=e.results[0].isFinal?w[6]:w[5]};
 active.onerror=e=>{if(rec!==active)return;reset();status.textContent=({'not-allowed':'Allow microphone access in site settings. ','no-speech':'No speech detected. Try again. ',network:'Speech service offline. ','audio-capture':'Check your microphone. '})[e.error]||'';status.textContent+=w[7];ta.focus()};
 active.onend=()=>{if(rec!==active)return;reset();status.textContent=heard?w[6]:w[7]};
 active.start();mic.textContent=lang==='ta'?'நிறுத்து':'Stop';mic.setAttribute('aria-pressed','true');status.textContent=w[5]
 }catch{reset();status.textContent=w[7];ta.focus()}
 };
 q('[data-review]').onclick=async()=>{stop();invalidate();const id=rev,text=ta.value.trim();if(!text)return ta.focus();status.textContent='…';let fields;try{const res=await fetch('/api/voice-match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:AbortSignal.timeout(6000)});if(!res.ok)throw Error();fields={...fallback(text),...(await res.json()).fields}}catch{fields=fallback(text)}if(id!==rev||!d.open)return;let entries=Object.entries(fields).filter(([k,f])=>{const el=form.elements.namedItem(k);if(!el)return false;const trial=el.cloneNode(true);trial.value=f.value;return trial.value&&trial.checkValidity()});status.textContent=entries.length?w[6]:w[8];if(!entries.length)return;
 const chosen=[];for(const [k,f] of entries){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=true;l.append(c,document.createTextNode(k+' · '+f.value+' (“'+f.evidence+'”)'));report.append(l);chosen.push([c,k,f.value])}const b=document.createElement('button');b.textContent=w[3];b.onclick=()=>{for(const [c,k,v] of chosen)if(c.checked)form.elements.namedItem(k).value=v;d.close()};report.append(b)};
}
window.fxVoice={open,fallback};})();