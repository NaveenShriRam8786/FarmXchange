(()=>{
const words={
en:['Land layout','Illustrative field sketch','acres','Field work','Completed','Remaining','Update progress','Save','Planned area','Completed area','Saved on this device','Could not save this update','Example holding'],
ta:['நில வரைபடம்','விளக்கத்திற்கான நில வரைபடம்','ஏக்கர்','வயல் வேலை','முடிந்தது','மீதமுள்ளது','முன்னேற்றத்தைப் புதுப்பிக்க','சேமிக்க','திட்டமிட்ட பரப்பு','வேலை முடிந்த பரப்பு','இந்தச் சாதனத்தில் சேமிக்கப்பட்டது','புதுப்பிப்பைச் சேமிக்க முடியவில்லை','மாதிரி நிலம்'],
ml:['ഭൂമിയുടെ രൂപരേഖ','മാതൃകാ ഭൂവിന്യാസം','ഏക്കർ','വയൽപ്പണി','പൂർത്തിയായി','ബാക്കി','പുരോഗതി പുതുക്കുക','സംരക്ഷിക്കുക','ലക്ഷ്യ വിസ്തീർണം','പൂർത്തിയായ വിസ്തീർണം','ഈ ഉപകരണത്തിൽ സംരക്ഷിച്ചു','സംരക്ഷിക്കാൻ കഴിഞ്ഞില്ല','മാതൃകാ ഭൂമി'],
te:['భూమి పటం','నమూనా క్షేత్ర పటం','ఎకరాలు','పొలం పని','పూర్తయింది','మిగిలింది','పురోగతిని మార్చండి','సేవ్ చేయండి','ప్రణాళిక విస్తీర్ణం','పూర్తయిన విస్తీర్ణం','ఈ పరికరంలో సేవ్ చేయబడింది','సేవ్ చేయలేకపోయాం','నమూనా భూమి'],
kn:['ಜಮೀನಿನ ನಕ್ಷೆ','ಮಾದರಿ ಜಮೀನಿನ ನಕ್ಷೆ','ಎಕರೆ','ಹೊಲದ ಕೆಲಸ','ಪೂರ್ಣಗೊಂಡಿದೆ','ಬಾಕಿ','ಪ್ರಗತಿ ನವೀಕರಿಸಿ','ಉಳಿಸಿ','ಯೋಜಿತ ವಿಸ್ತೀರ್ಣ','ಪೂರ್ಣಗೊಂಡ ವಿಸ್ತೀರ್ಣ','ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ','ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ','ಮಾದರಿ ಜಮೀನು'],
hi:['भूमि का नक्शा','उदाहरण खेत का रेखाचित्र','एकड़','खेत का काम','पूरा हुआ','बाकी','प्रगति अपडेट करें','सहेजें','नियोजित क्षेत्र','पूरा क्षेत्र','इस डिवाइस पर सहेजा गया','अपडेट सहेजा नहीं जा सका','उदाहरण भूमि']};
const w=i=>(words[window.fxLocale.lang]||words.en)[i];
const num=n=>Number(n.toFixed(4)).toLocaleString('en-IN',{maximumFractionDigits:4});
function area(){const n=Number(S.user?.details?.acres);return Number.isFinite(n)&&n>0?n:5}
function layout(){
 if(S.role!=='Farmer')return '';
 const a=area(), cells=[[20,25,100,90],[120,25,100,90],[220,25,100,90],[20,115,150,60],[170,115,150,60]];
 return '<section class="panel"><h2>'+w(0)+'</h2><p>'+w(1)+' · '+(Number(S.user.details?.acres)>0?'':w(12)+' · ')+num(a)+' '+w(2)+'</p><svg viewBox="0 0 360 195" role="img" aria-label="'+w(1)+'" style="display:block;width:100%;max-width:640px;background:#f6f5eb;border-radius:10px">'+cells.map(([x,y,width,height],i)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+['#dbe6cd','#edf0d9','#d1e3cf','#e6ead0','#d7e4c4'][i]+'" stroke="#46604c" stroke-width="1.5"/><text x="'+(x+width/2)+'" y="'+(y+height/2-4)+'" text-anchor="middle" fill="#284b32" font-size="15">'+String.fromCharCode(65+i)+'</text><text x="'+(x+width/2)+'" y="'+(y+height/2+16)+'" text-anchor="middle" fill="#284b32" font-size="12">'+num(a/5)+' '+w(2)+'</text>').join('')+'<path d="M339 49V30m-4 7 4-8 4 8" fill="none" stroke="#284b32"/><text x="339" y="24" text-anchor="middle" font-size="12">N</text></svg></section>';
}
const key=id=>'fx-field:'+S.user.id+':'+id;
function state(id,initial){
 try{const obj=JSON.parse(localStorage.getItem(key(id)));if(obj&&Number.isFinite(obj.total)&&obj.total>0&&Number.isFinite(obj.done)&&obj.done>=0&&obj.done<=obj.total)return obj}catch{}
 return {total:Number(initial)>0?Number(initial):area(),done:0};
}
function tracker(id,initial){
 if(S.role!=='Farmer')return '';
 const {total,done}=state(id,initial),pending=total-done,pct=Number((100*done/total).toFixed(2));
 return '<section class="fx-field" data-field-id="'+E(id)+'" data-field-total="'+total+'" style="margin:14px 0;padding:12px;border:1px solid #cdddce;border-radius:10px"><b>'+w(3)+'</b><progress style="display:block;width:100%;accent-color:#225e40;margin:8px 0" value="'+done+'" max="'+total+'" aria-label="'+w(3)+'"></progress><p>'+w(4)+' · '+num(done)+' '+w(2)+' ('+pct+'%)<br>'+w(5)+' · '+num(pending)+' '+w(2)+' ('+num(100-pct)+'%)</p><button type="button" class="btn" data-edit-field>'+w(6)+'</button></section>';
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-edit-field]');if(!b||!S.user)return;
 const box=b.closest('[data-field-id]'),id=box.dataset.fieldId,{total,done}=state(id,box.dataset.fieldTotal);
 modal(w(6),'<form id="fx-field-edit" class="fxchoices"><label>'+w(8)+' ('+w(2)+')<input type="number" name="total" required min="0.0001" step="any" value="'+total+'"></label><label>'+w(9)+' ('+w(2)+')<input type="number" name="done" required min="0" max="'+total+'" step="any" value="'+done+'"></label><button class="btn btn-primary">'+w(7)+'</button></form>');
 const form=document.querySelector('#fx-field-edit'),f=form.elements;f.total.oninput=()=>f.done.max=f.total.value;
 form.onsubmit=e=>{e.preventDefault();const total=f.total.valueAsNumber,done=f.done.valueAsNumber;if(!Number.isFinite(total)||!Number.isFinite(done)||total<=0||done<0||done>total)return;
 try{localStorage.setItem(key(id),JSON.stringify({total,done}))}catch{toast(w(11));return}
 document.querySelectorAll('[data-field-id]').forEach(el=>{if(el.dataset.fieldId===id)el.outerHTML=tracker(id,total)});document.querySelector('#modal-root').innerHTML='';toast(w(10));};
});
window.fxField={layout,tracker,area};
})();