(()=>{
const rows={"en":"Get Help|Customer care|Close|Agricultural advice|Kisan Call Centre|Report an issue|Linked booking|Issue|Account|Booking|Payment|Cancellation|Equipment arrival|Other|Describe the issue|Send request|My tickets|Support inbox|No tickets yet.|Open|In Progress|Resolved|Support team|Requester|Next action or update|Save update|Reopen ticket|Reason for reopening|Responsible provider|Refresh|Loading…|Ticket created|Enter a description.|Sign in to continue.|Check the request details.|Check the booking reference.|Booking unavailable.|Access denied.|Refresh the ticket and try again.|Support is temporarily unavailable.|Status|Ticket|Update saved","ta":"உதவி பெறுக|வாடிக்கையாளர் உதவி|மூடு|வேளாண் ஆலோசனை|கிசான் அழைப்பு மையம்|சிக்கலைத் தெரிவிக்க|இணைக்கப்பட்ட முன்பதிவு|சிக்கல்|கணக்கு|முன்பதிவு|கட்டணம்|ரத்து செய்தல்|இயந்திர வருகை|மற்றவை|சிக்கலை விவரிக்கவும்|கோரிக்கையை அனுப்புக|என் உதவிக் கோரிக்கைகள்|உதவிக் கோரிக்கைகள்|உதவிக் கோரிக்கைகள் எதுவும் இல்லை.|திறந்துள்ளது|செயலில் உள்ளது|தீர்க்கப்பட்டது|உதவிக் குழு|கோரிக்கை அளித்தவர்|அடுத்த நடவடிக்கை அல்லது தகவல்|தகவலைச் சேமிக்க|கோரிக்கையை மீண்டும் திறக்க|மீண்டும் திறப்பதற்கான காரணம்|பொறுப்பான சேவை வழங்குநர்|புதுப்பிக்க|ஏற்றப்படுகிறது…|கோரிக்கை பதிவானது|விவரத்தை உள்ளிடவும்.|தொடர உள்நுழையவும்.|கோரிக்கை விவரங்களைச் சரிபார்க்கவும்.|முன்பதிவு எண்ணைச் சரிபார்க்கவும்.|முன்பதிவு கிடைக்கவில்லை.|அணுக அனுமதி இல்லை.|கோரிக்கையைப் புதுப்பித்து மீண்டும் முயலவும்.|உதவிச் சேவை தற்காலிகமாகக் கிடைக்கவில்லை.|நிலை|கோரிக்கை|தகவல் சேமிக்கப்பட்டது","ml":"സഹായം നേടുക|ഉപഭോക്തൃ സഹായം|അടയ്ക്കുക|കാർഷിക ഉപദേശം|കിസാൻ കോൾ സെന്റർ|പ്രശ്നം അറിയിക്കുക|ബന്ധിപ്പിച്ച ബുക്കിങ്|പ്രശ്നം|അക്കൗണ്ട്|ബുക്കിങ്|പണമടയ്ക്കൽ|റദ്ദാക്കൽ|യന്ത്രത്തിന്റെ വരവ്|മറ്റുള്ളവ|പ്രശ്നം വിവരിക്കുക|അഭ്യർത്ഥന അയയ്ക്കുക|എന്റെ സഹായ അഭ്യർത്ഥനകൾ|സഹായ ഇൻബോക്സ്|സഹായ അഭ്യർത്ഥനകൾ ഇതുവരെ ഇല്ല.|തുറന്നിരിക്കുന്നു|നടപടി പുരോഗമിക്കുന്നു|പരിഹരിച്ചു|സഹായ സംഘം|അപേക്ഷകൻ|അടുത്ത നടപടി അല്ലെങ്കിൽ വിവരം|വിവരം സംരക്ഷിക്കുക|വീണ്ടും തുറക്കുക|വീണ്ടും തുറക്കാനുള്ള കാരണം|ചുമതലയുള്ള സേവനദാതാവ്|പുതുക്കുക|ലോഡ് ചെയ്യുന്നു…|അഭ്യർത്ഥന രജിസ്റ്റർ ചെയ്തു|വിവരണം നൽകുക.|തുടരാൻ പ്രവേശിക്കുക.|അഭ്യർത്ഥനയുടെ വിശദാംശങ്ങൾ പരിശോധിക്കുക.|ബുക്കിങ് നമ്പർ പരിശോധിക്കുക.|ബുക്കിങ് ലഭ്യമല്ല.|പ്രവേശനാനുമതിയില്ല.|അഭ്യർത്ഥന പുതുക്കി വീണ്ടും ശ്രമിക്കുക.|സഹായം താൽക്കാലികമായി ലഭ്യമല്ല.|സ്ഥിതി|അഭ്യർത്ഥന|വിവരം സംരക്ഷിച്ചു","te":"సహాయం పొందండి|వినియోగదారుల సహాయం|మూసివేయండి|వ్యవసాయ సలహా|కిసాన్ కాల్ సెంటర్|సమస్యను తెలియజేయండి|సంబంధిత బుకింగ్|సమస్య|ఖాతా|బుకింగ్|చెల్లింపు|రద్దు|యంత్రం రాక|ఇతరాలు|సమస్యను వివరించండి|అభ్యర్థనను పంపండి|నా సహాయ అభ్యర్థనలు|సహాయ ఇన్‌బాక్స్|ఇంకా సహాయ అభ్యర్థనలు లేవు.|తెరిచి ఉంది|పరిష్కారం కొనసాగుతోంది|పరిష్కరించబడింది|సహాయ బృందం|అభ్యర్థి|తదుపరి చర్య లేదా సమాచారం|సమాచారం సేవ్ చేయండి|అభ్యర్థనను మళ్లీ తెరవండి|మళ్లీ తెరవడానికి కారణం|బాధ్యత గల సేవాదారు|తాజాగా చూపించు|లోడ్ అవుతోంది…|అభ్యర్థన నమోదైంది|వివరణ ఇవ్వండి.|కొనసాగించడానికి లాగిన్ అవ్వండి.|అభ్యర్థన వివరాలు తనిఖీ చేయండి.|బుకింగ్ సంఖ్యను తనిఖీ చేయండి.|బుకింగ్ అందుబాటులో లేదు.|అనుమతి లేదు.|అభ్యర్థనను రీఫ్రెష్ చేసి మళ్లీ ప్రయత్నించండి.|సహాయం తాత్కాలికంగా అందుబాటులో లేదు.|స్థితి|అభ్యర్థన|సమాచారం సేవ్ అయింది","kn":"ಸಹಾಯ ಪಡೆಯಿರಿ|ಗ್ರಾಹಕ ಸಹಾಯ|ಮುಚ್ಚಿ|ಕೃಷಿ ಸಲಹೆ|ಕಿಸಾನ್ ಕರೆ ಕೇಂದ್ರ|ಸಮಸ್ಯೆ ತಿಳಿಸಿ|ಸಂಬಂಧಿತ ಬುಕಿಂಗ್|ಸಮಸ್ಯೆ|ಖಾತೆ|ಬುಕಿಂಗ್|ಪಾವತಿ|ರದ್ದತಿ|ಯಂತ್ರದ ಆಗಮನ|ಇತರೆ|ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ|ವಿನಂತಿ ಕಳುಹಿಸಿ|ನನ್ನ ಸಹಾಯ ವಿನಂತಿಗಳು|ಸಹಾಯ ವಿನಂತಿಗಳ ಪೆಟ್ಟಿಗೆ|ಇನ್ನೂ ಸಹಾಯ ವಿನಂತಿಗಳಿಲ್ಲ.|ತೆರೆದಿದೆ|ಪ್ರಗತಿಯಲ್ಲಿದೆ|ಪರಿಹರಿಸಲಾಗಿದೆ|ಸಹಾಯ ತಂಡ|ಅರ್ಜಿದಾರ|ಮುಂದಿನ ಕ್ರಮ ಅಥವಾ ಮಾಹಿತಿ|ಮಾಹಿತಿ ಉಳಿಸಿ|ವಿನಂತಿಯನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ|ಮತ್ತೆ ತೆರೆಯಲು ಕಾರಣ|ಜವಾಬ್ದಾರ ಸೇವಾದಾರ|ಮರುಲೋಡ್ ಮಾಡಿ|ಲೋಡ್ ಆಗುತ್ತಿದೆ…|ವಿನಂತಿ ದಾಖಲಾಗಿದೆ|ವಿವರಣೆ ನೀಡಿ.|ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ.|ವಿನಂತಿಯ ವಿವರ ಪರಿಶೀಲಿಸಿ.|ಬುಕಿಂಗ್ ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.|ಬುಕಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ.|ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ.|ವಿನಂತಿಯನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.|ಸಹಾಯ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.|ಸ್ಥಿತಿ|ವಿನಂತಿ|ಮಾಹಿತಿ ಉಳಿಸಲಾಗಿದೆ","hi":"सहायता लें|ग्राहक सहायता|बंद करें|कृषि सलाह|किसान कॉल सेंटर|समस्या दर्ज करें|संबंधित बुकिंग|समस्या|खाता|बुकिंग|भुगतान|रद्दीकरण|मशीन का आगमन|अन्य|समस्या का विवरण दें|अनुरोध भेजें|मेरे सहायता अनुरोध|सहायता इनबॉक्स|अभी कोई सहायता अनुरोध नहीं है।|खुला है|कार्रवाई जारी है|हल हो गया|सहायता टीम|अनुरोधकर्ता|अगली कार्रवाई या जानकारी|जानकारी सहेजें|अनुरोध फिर से खोलें|फिर से खोलने का कारण|ज़िम्मेदार सेवा प्रदाता|रीफ़्रेश करें|लोड हो रहा है…|अनुरोध दर्ज हुआ|विवरण दर्ज करें।|जारी रखने के लिए लॉग इन करें।|अनुरोध का विवरण जाँचें।|बुकिंग संख्या जाँचें।|बुकिंग उपलब्ध नहीं है।|पहुँच की अनुमति नहीं है।|अनुरोध रीफ़्रेश करके फिर प्रयास करें।|सहायता अस्थायी रूप से उपलब्ध नहीं है।|स्थिति|अनुरोध|जानकारी सहेजी गई"};
const en=rows.en.split('|'), packs=Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.split('|')]));
const lang=()=>window.fxLocale?.lang||'en';
const tr=key=>(packs[lang()]||en)[en.indexOf(key)]||key;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cats=['Account','Booking','Payment','Cancellation','Equipment arrival','Breakdown','Callback request','Other'];
const refOf=r=>r.booking_id?'FX-'+r.booking_id:r.reservation_id?'FC-'+r.reservation_id:r.inquiry_id?'RQ-'+r.inquiry_id:'';
let dialog=null,ref='',seq=0,model=null,notice='',key='',draft={};
function button(kind,id){return '<button type="button" class="btn btn-light btn-sm" translate="no" data-fc-help="'+esc(kind+'-'+id)+'">'+tr('Get Help')+'</button>'}
function option(v,sel){return '<option value="'+esc(v)+'"'+(v===sel?' selected':'')+'>'+tr(v)+'</option>'}
async function request(body){
 const response=await fetch('/api/fc-support',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 const result=await response.json();
 if(!response.ok)throw Error(result.error||'Support is temporarily unavailable.');
 return result;
}
function renderTicket(t){
 const code=refOf(t),reopen=t.status==='Resolved'&&t.mine,update=model.staff&&t.status!=='Resolved';
 const phone=String(t.provider_phone||'').replace(/[^+\d]/g,'');
 return '<details class="fcs-ticket"><summary><strong>FXS-'+esc(t.id)+'</strong> · '+tr(t.category)+' <span>'+tr(t.status)+'</span></summary>'+
 (code?'<p>'+tr('Linked booking')+' <b>'+esc(code)+'</b></p>':'')+
 '<p class="fcs-message">'+esc(t.description)+'</p>'+
 (model.staff&&t.provider?'<p>'+tr('Responsible provider')+' · '+esc(t.provider)+(phone?' <a href="tel:'+esc(phone)+'">'+esc(t.provider_phone)+'</a>':'')+'</p>':'')+
 t.updates.map(u=>'<div class="fcs-event"><strong>'+tr(u.staff?'Support team':'Requester')+'</strong> · '+tr(u.status)+'<p class="fcs-message">'+esc(u.message)+'</p></div>').join('')+
 (reopen||update?'<form data-fcs-action="'+(reopen?'reopen':'update')+'" data-id="'+esc(t.id)+'" data-prev="'+esc(t.status)+'">'+
 (update?'<label>'+tr('Status')+'<select name="status">'+option('In Progress')+option('Resolved')+'</select></label>':'')+
 '<label>'+tr(reopen?'Reason for reopening':'Next action or update')+'<textarea name="message" maxlength="3000" required></textarea></label><button class="btn btn-primary">'+tr(reopen?'Reopen ticket':'Save update')+'</button></form>':'')+'</details>';
}
function remember(){
 const f=dialog?.querySelector('[data-fcs-action="create"]');
 if(f)draft={category:f.elements.category.value,message:f.elements.message.value};
}
function render(){
 if(!dialog?.open)return;
 remember();
 dialog.innerHTML='<header><h2>'+tr('Customer care')+'</h2><button class="btn" type="button" data-fcs-close>'+tr('Close')+'</button></header>'+
 '<div role="status" class="fcs-notice">'+esc(notice)+'</div>'+
 '<form data-fcs-action="create"><h3>'+tr('Report an issue')+'</h3>'+(ref?'<p>'+tr('Linked booking')+' <b>'+esc(ref)+'</b></p>':'')+
 '<label>'+tr('Issue')+'<select name="category">'+cats.map(v=>option(v,draft.category||(ref?'Booking':'Account'))).join('')+'</select></label>'+
 '<label>'+tr('Describe the issue')+'<textarea name="message" maxlength="3000" required>'+esc(draft.message||'')+'</textarea></label>'+
 '<button class="btn btn-primary">'+tr('Send request')+'</button></form>'+
 '<section><header><h3>'+tr(model?.staff?'Support inbox':'My tickets')+'</h3><button class="btn" data-fcs-refresh>'+tr('Refresh')+'</button></header>'+
 (model?model.tickets.map(renderTicket).join('')||'<p>'+tr('No tickets yet.')+'</p>':notice?'':'<p>'+tr('Loading…')+'</p>')+'</section>'+
 '<footer><a href="tel:+918807821700">'+tr('Customer care')+' · 8807821700</a><strong>'+tr('Agricultural advice')+'</strong><a href="tel:18001801551">'+tr('Kisan Call Centre')+' · 1800-180-1551</a></footer>';
}
async function refresh(){
 const token=++seq;
 try{const data=await request();if(token!==seq)return;model=data;}catch(error){if(token!==seq)return;notice=tr(en.includes(error.message)?error.message:'Support is temporarily unavailable.');}
 render();
}
function open(booking=''){
 if(dialog?.open)dialog.close();
 dialog=document.createElement('dialog');dialog.className='fcs-dialog';dialog.setAttribute('translate','no');dialog.setAttribute('aria-label',tr('Customer care'));
 const current=dialog;current.addEventListener('close',()=>{current.remove();if(current===dialog){dialog=null;seq++}},{once:true});
 document.body.append(dialog);ref=booking;model=null;notice='';draft={};key=crypto.randomUUID();
 dialog.addEventListener('click',ev=>{if(ev.target.closest('[data-fcs-close]'))current.close();else if(ev.target.closest('[data-fcs-refresh]'))refresh()});
 dialog.addEventListener('submit',submit);dialog.showModal();render();refresh();
}
async function submit(ev){
 const f=ev.target;if(!f.matches('[data-fcs-action]'))return;ev.preventDefault();
 const current=dialog,action=f.dataset.fcsAction,btn=f.querySelector('button');
 btn.disabled=true;const body=Object.fromEntries(new FormData(f));
 const args=action==='create'?{action,ref,key,language:lang(),...body}:{action,id:f.dataset.id,previous:f.dataset.prev,...body};
 try{
  const data=await request(args);
  if(dialog!==current)return;
  if(action==='create'){notice=tr('Ticket created')+' · FXS-'+data.id;f.reset();draft={};key=crypto.randomUUID();}else notice=tr('Update saved');
  await refresh();
 }catch(error){if(dialog===current){notice=tr(en.includes(error.message)?error.message:'Support is temporarily unavailable.');current.querySelector('[role="status"]').textContent=notice;}}
 finally{btn.disabled=false;}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fc-help]');if(b)open(b.dataset.fcHelp)});
window.addEventListener('fx-language-changed',()=>{document.querySelectorAll('[data-fc-help]').forEach(b=>b.textContent=tr('Get Help'));if(dialog?.open)render()});
window.fcSupport={open,button};
})();