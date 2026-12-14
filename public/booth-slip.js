(()=>{
const words=[["Booth booking slip","Booking or invoice number","Open","Centre","Farmer","Machine","Place","Rental date","Start","End","Total","Status","Print slip","Driver","Assign driver","Driver assigned","Farmer agreed · Start work","Sign in","Scan to reopen this slip","Check your number and signed-in account","Sign in to continue","Try again","Invoice issued · No money collected","Pending","Accepted","Confirmed","Equipment Dispatched","In Progress","Completed","Cancelled","Rejected","Declined","Loading…","Use the original device","Check the driver’s verified phone","Booking is not ready"],["மைய முன்பதிவுச் சீட்டு","முன்பதிவு அல்லது ரசீது எண்","திறக்கவும்","மையம்","விவசாயி","இயந்திரம்","இடம்","வாடகை தேதி","தொடக்கம்","முடிவு","மொத்தம்","நிலை","அச்சிடுக","ஓட்டுநர்","ஓட்டுநரை நியமிக்கவும்","ஓட்டுநர் நியமிக்கப்பட்டார்","விவசாயி ஒப்புக்கொண்டார் · தொடங்கவும்","உள்நுழைக","சீட்டை மீண்டும் திறக்க ஸ்கேன் செய்யவும்","எண்ணையும் உங்கள் கணக்கையும் சரிபார்க்கவும்","தொடர உள்நுழையவும்","மீண்டும் முயலவும்","ரசீது வழங்கப்பட்டது · பணம் பெறப்படவில்லை","நிலுவை","ஏற்கப்பட்டது","உறுதி செய்யப்பட்டது","இயந்திரம் அனுப்பப்பட்டது","பணி நடைபெறுகிறது","முடிந்தது","ரத்தானது","நிராகரிக்கப்பட்டது","மறுக்கப்பட்டது","ஏற்றுகிறது…","முதலில் பயன்படுத்திய சாதனத்தைப் பயன்படுத்தவும்","ஓட்டுநரின் சரிபார்க்கப்பட்ட எண்ணைச் சரிபார்க்கவும்","முன்பதிவு தயாராக இல்லை"],["केंद्र बुकिंग पर्ची","बुकिंग या बिल नंबर","खोलें","केंद्र","किसान","मशीन","स्थान","किराये की तारीख","आरंभ","समाप्ति","कुल","स्थिति","पर्ची छापें","चालक","चालक चुनें","चालक नियुक्त हुआ","किसान सहमत है · काम शुरू करें","लॉग इन करें","पर्ची फिर खोलने के लिए स्कैन करें","नंबर और खाता जाँचें","जारी रखने के लिए लॉग इन करें","फिर कोशिश करें","बिल जारी हुआ · भुगतान नहीं लिया गया","लंबित","स्वीकृत","पुष्टि हुई","मशीन भेजी गई","काम जारी है","पूरा हुआ","रद्द","अस्वीकृत","मना किया","लोड हो रहा है…","पहले इस्तेमाल किए उपकरण पर खोलें","चालक का सत्यापित नंबर जाँचें","बुकिंग तैयार नहीं है"],["കേന്ദ്ര ബുക്കിങ് സ്ലിപ്പ്","ബുക്കിങ് അല്ലെങ്കിൽ ബിൽ നമ്പർ","തുറക്കുക","കേന്ദ്രം","കർഷകൻ","യന്ത്രം","സ്ഥലം","വാടക തീയതി","തുടക്കം","അവസാനം","ആകെ","നില","അച്ചടിക്കുക","ഡ്രൈവർ","ഡ്രൈവറെ നിയമിക്കുക","ഡ്രൈവറെ നിയമിച്ചു","കർഷകൻ സമ്മതിച്ചു · തുടങ്ങുക","ലോഗിൻ ചെയ്യുക","വീണ്ടും തുറക്കാൻ സ്കാൻ ചെയ്യുക","നമ്പറും അക്കൗണ്ടും പരിശോധിക്കുക","തുടരാൻ ലോഗിൻ ചെയ്യുക","വീണ്ടും ശ്രമിക്കുക","ബിൽ നൽകി · പണം വാങ്ങിയിട്ടില്ല","തീർപ്പായിട്ടില്ല","സ്വീകരിച്ചു","സ്ഥിരീകരിച്ചു","യന്ത്രം അയച്ചു","ജോലി നടക്കുന്നു","പൂർത്തിയായി","റദ്ദാക്കി","നിരസിച്ചു","വേണ്ടെന്ന് വച്ചു","ലോഡ് ചെയ്യുന്നു…","ആദ്യം ഉപയോഗിച്ച ഉപകരണത്തിൽ തുറക്കുക","ഡ്രൈവറുടെ സ്ഥിരീകരിച്ച നമ്പർ പരിശോധിക്കുക","ബുക്കിങ് തയ്യാറല്ല"],["కేంద్ర బుకింగ్ రసీదు","బుకింగ్ లేదా బిల్లు సంఖ్య","తెరవండి","కేంద్రం","రైతు","యంత్రం","ప్రదేశం","అద్దె తేదీ","ప్రారంభం","ముగింపు","మొత్తం","స్థితి","ముద్రించండి","డ్రైవర్","డ్రైవర్‌ను నియమించండి","డ్రైవర్‌ను నియమించారు","రైతు అంగీకరించారు · పని ప్రారంభించండి","లాగిన్ అవ్వండి","మళ్లీ తెరవడానికి స్కాన్ చేయండి","సంఖ్య మరియు ఖాతాను తనిఖీ చేయండి","కొనసాగడానికి లాగిన్ అవ్వండి","మళ్లీ ప్రయత్నించండి","బిల్లు ఇచ్చారు · డబ్బు తీసుకోలేదు","పెండింగ్‌లో ఉంది","అంగీకరించారు","నిర్ధారించారు","యంత్రం పంపారు","పని జరుగుతోంది","పూర్తయింది","రద్దయింది","తిరస్కరించారు","నిరాకరించారు","లోడ్ అవుతోంది…","మొదట వాడిన పరికరంలో తెరవండి","డ్రైవర్ ధృవీకరించిన నంబర్ చూడండి","బుకింగ్ సిద్ధంగా లేదు"],["ಕೇಂದ್ರ ಬುಕಿಂಗ್ ಚೀಟಿ","ಬುಕಿಂಗ್ ಅಥವಾ ಬಿಲ್ ಸಂಖ್ಯೆ","ತೆರೆಯಿರಿ","ಕೇಂದ್ರ","ರೈತ","ಯಂತ್ರ","ಸ್ಥಳ","ಬಾಡಿಗೆ ದಿನಾಂಕ","ಆರಂಭ","ಅಂತ್ಯ","ಒಟ್ಟು","ಸ್ಥಿತಿ","ಮುದ್ರಿಸಿ","ಚಾಲಕ","ಚಾಲಕರನ್ನು ನೇಮಿಸಿ","ಚಾಲಕರನ್ನು ನೇಮಿಸಲಾಗಿದೆ","ರೈತರು ಒಪ್ಪಿದ್ದಾರೆ · ಕೆಲಸ ಆರಂಭಿಸಿ","ಲಾಗಿನ್ ಮಾಡಿ","ಮತ್ತೆ ತೆರೆಯಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ","ಸಂಖ್ಯೆ ಮತ್ತು ಖಾತೆ ಪರಿಶೀಲಿಸಿ","ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ","ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ","ಬಿಲ್ ನೀಡಲಾಗಿದೆ · ಹಣ ಪಡೆದಿಲ್ಲ","ಬಾಕಿ","ಸ್ವೀಕರಿಸಲಾಗಿದೆ","ದೃಢೀಕರಿಸಲಾಗಿದೆ","ಯಂತ್ರ ಕಳುಹಿಸಲಾಗಿದೆ","ಕೆಲಸ ನಡೆಯುತ್ತಿದೆ","ಪೂರ್ಣಗೊಂಡಿದೆ","ರದ್ದಾಗಿದೆ","ತಿರಸ್ಕರಿಸಲಾಗಿದೆ","ನಿರಾಕರಿಸಲಾಗಿದೆ","ಲೋಡ್ ಆಗುತ್ತಿದೆ…","ಮೊದಲು ಬಳಸಿದ ಸಾಧನದಲ್ಲಿ ತೆರೆಯಿರಿ","ಚಾಲಕರ ದೃಢೀಕೃತ ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ","ಬುಕಿಂಗ್ ಸಿದ್ಧವಾಗಿಲ್ಲ"]],langs={en:'English',ta:'தமிழ்',hi:'हिन्दी',ml:'മലയാളം',te:'తెలుగు',kn:'ಕನ್ನಡ'};
const q=s=>document.querySelector(s),picker=q('#lang'),status=q('[role=status]'),input=q('input');
let id,w,lang,code,booking,drivers=[];
for(const [k,v] of Object.entries(langs))picker.add(new Option(v,k));
picker.value=localStorage.getItem('fx-lang')||'en';if(!picker.value)picker.value='en';
function message(i){code=i;status.textContent=w[i]||''}
function change(){
 lang=picker.value;w=words[picker.selectedIndex];document.documentElement.lang=lang;document.title='FarmXchange · '+w[0];
 ['h1','label','form button','strong','a','small'].forEach((s,i)=>q(s).textContent=w[[0,1,2,0,17,18][i]]);
 message(code);if(booking)render(booking)
}
picker.onchange=()=>{localStorage.setItem('fx-lang',picker.value);change()};change();
async function request(action,more={}){
 const r=await fetch('/api/booth-slip',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,action,...more})});
 if(!r.ok)throw Error(r.status===401?20:r.status===409?action==='assign'?34:35:r.status<500?19:21);return r.json()
}
function render(b){
 const url=new URL('/booth-slip.html',location.origin);url.searchParams.set('id',id);history.replaceState(null,'',url);
 q('h2').textContent=/^\d+$/.test(id)?'FX-'+id:id;q('dl').replaceChildren();
 const date=(v,time=false)=>new Date(v).toLocaleString(lang+'-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',...(time?{timeStyle:'short'}:{})});
 const ix=words[0].findIndex((v,i)=>i>=22&&v.toLowerCase()===String(b.status).toLowerCase());
 for(const [k,v] of [[3,b.organisation||'FarmXchange'],[4,b.farmer_name],[5,b.name],[6,b.location],...(b.rental_day?[[7,date(b.rental_day)]]:[[8,date(b.begins,true)],[9,date(b.ends,true)]]),[10,'₹'+Number(b.total_amount).toLocaleString(lang+'-IN')],[11,w[ix]||b.status]]){
 let a=document.createElement('dt'),c=document.createElement('dd');a.textContent=w[k];c.textContent=v||'—';q('dl').append(a,c)}
 const qr=new window.fxQr(8,1);qr.addData(url.href);qr.make();const n=qr.getModuleCount(),canvas=q('canvas');canvas.width=canvas.height=(n+8)*4;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='black';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*4,(y+4)*4,4,4);
 
 const actions=q('.actions');actions.replaceChildren();
 function btn(i,fn){const b=document.createElement('button');b.textContent=w[i];b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){message(+e.message||21)}finally{b.disabled=false}};actions.append(b)}
 btn(12,()=>window.print());
 if(drivers.length){const sel=document.createElement('select');sel.setAttribute('aria-label',w[13]);for(const e of drivers)sel.add(new Option(e.name,e.card_id));actions.append(sel);btn(14,async()=>{await request('assign',{card:sel.value});message(15)})}
 if(b.driver&&['Confirmed','Equipment Dispatched'].includes(b.status))btn(16,async()=>{await request('start',{confirm:true});input.value=id;await load()});
 q('section').hidden=false
}
async function load(){
 booking=null;drivers=[];q('section').hidden=true;message(32);const send=q('form button');send.disabled=input.disabled=true;
 id=q('input').value.trim().toUpperCase().replace(/^#\s*/,'').replace(/^FX-(?=\d+$)/,'').replace(/^FX-IN-/,'FX-BK-');try{let b;if(/^FX-PI-/.test(id)){const r=await fetch('/api/phone-auth',{cache:'no-store'});const u=(await r.json()).user;if(!u)throw Error(20);const i=JSON.parse(localStorage.getItem('fx-match-invoices:'+u.id)||'[]').find(x=>x.id===id);if(!i)throw Error(33);b={name:i.machine,organisation:'FarmXchange',farmer_name:i.name,location:i.place,rental_day:i.day,total_amount:i.total,status:'Invoice issued · No money collected'}}else{({booking:b}=await request('read'))};
 booking=b;message();render(b);
 if(b.owner&&['Pending','Accepted','Confirmed','Equipment Dispatched'].includes(b.status)){
 const r=await fetch('/api/farm-employees',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'list'})});
 if(r.ok){drivers=(await r.json()).employees.filter(x=>x.phone);render(b)}}
 }catch(e){message(+e.message||21)}finally{send.disabled=input.disabled=false}
}
q('form').onsubmit=e=>{e.preventDefault();load()};const initial=new URLSearchParams(location.search).get('id');if(initial){q('input').value=initial;load()}})();