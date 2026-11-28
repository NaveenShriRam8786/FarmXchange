(()=>{
const schemes=[["PM-KISAN","Pradhan Mantri Kisan Samman Nidhi","Income support for eligible landholding farm families.","தகுதியுள்ள நிலம் வைத்துள்ள விவசாயக் குடும்பங்களுக்கு வருமான உதவி.","भूमिधारक किसान परिवारों के लिए आय सहायता।","ഭൂമിയുള്ള കർഷക കുടുംബങ്ങൾക്ക് വരുമാന സഹായം.","భూమి ఉన్న రైతు కుటుంబాలకు ఆదాయ మద్దతు.","ಭೂಮಿ ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ಆದಾಯ ನೆರವು."],["PMFBY / RWBCIS","Pradhan Mantri Fasal Bima Yojana","Insures notified crops against covered losses or weather risks.","அறிவிக்கப்பட்ட பயிர்களுக்கு விளைச்சல் இழப்பு அல்லது வானிலை அபாயக் காப்பீடு.","अधिसूचित फसलों के लिए नुकसान और मौसम जोखिम का बीमा।","വിജ്ഞാപനം ചെയ്ത വിളകൾക്ക് വിളനഷ്ടവും കാലാവസ്ഥാ അപകടവും നേരിടാൻ ഇൻഷുറൻസ്.","ప్రకటిత పంటలకు నష్టం, వాతావరణ ముప్పులపై బీమా.","ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳಿಗೆ ನಷ್ಟ ಮತ್ತು ಹವಾಮಾನ ಅಪಾಯದ ವಿಮೆ."],["KCC / MISS","Kisan Credit Card · Modified Interest Subvention Scheme","Helps eligible farmers access short-term crop credit through Kisan Credit Cards.","கிசான் கடன் அட்டை மூலம் தகுதியுள்ள விவசாயிகளுக்குக் குறுகிய காலப் பயிர்க்கடன் வட்டிச் சலுகை.","किसान क्रेडिट कार्ड से पात्र किसानों के अल्पकालीन फसल ऋण पर ब्याज सहायता।","കിസാൻ ക്രെഡിറ്റ് കാർഡ് വഴിയുള്ള ഹ്രസ്വകാല വിളവായ്പയ്ക്ക് പലിശ സഹായം.","కిసాన్ క్రెడిట్ కార్డు ద్వారా స్వల్పకాలిక పంట రుణాలకు వడ్డీ రాయితీ.","ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಮೂಲಕ ಅಲ್ಪಾವಧಿ ಬೆಳೆ ಸಾಲಕ್ಕೆ ಬಡ್ಡಿ ಸಹಾಯ."],["PM-KMY","Pradhan Mantri Kisan Maan Dhan Yojana","A contributory pension for eligible small and marginal farmers.","தகுதியுள்ள சிறு, குறு விவசாயிகளுக்குப் பங்களிப்புடன் கூடிய ஓய்வூதியம்.","पात्र छोटे और सीमांत किसानों के लिए अंशदायी पेंशन।","ചെറുകിട നാമമാത്ര കർഷകർക്ക് അംശദായ പെൻഷൻ.","అర్హులైన చిన్న, సన్నకారు రైతులకు చందాతో పింఛను.","ಅರ್ಹ ಸಣ್ಣ ಮತ್ತು ಅತಿಸಣ್ಣ ರೈತರಿಗೆ ವಂತಿಗೆ ಪಿಂಚಣಿ."],["PDMC","Per Drop More Crop","Supports drip and sprinkler systems to use irrigation water efficiently.","பாசன நீரைச் சிக்கனமாகப் பயன்படுத்த சொட்டுநீர், தெளிப்புநீர் அமைப்புகளுக்கு உதவி.","पानी बचाने के लिए टपक और फव्वारा सिंचाई में सहायता।","ജലം ലാഭിക്കാൻ തുള്ളിനനയ്ക്കും സ്പ്രിങ്ക്ലറിനും സഹായം.","నీటి పొదుపుకు బిందు, తుంపర సేద్యానికి సహాయం.","ನೀರಿನ ಉಳಿತಾಯಕ್ಕೆ ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ನೆರವು."]];
const words=[["India’s Major Schemes for Farmers","Scheme index","Ministry list","Previous slide","Next slide","Play slideshow","Pause slideshow"],["இந்திய விவசாயிகளுக்கான முக்கியத் திட்டங்கள்","திட்டப் பட்டியல்","அமைச்சகப் பட்டியல்","முந்தைய பக்கம்","அடுத்த பக்கம்","இயக்கு","இடைநிறுத்து"],["भारत के किसानों की प्रमुख योजनाएँ","योजना सूची","मंत्रालय की सूची","पिछला पृष्ठ","अगला पृष्ठ","चलाएँ","रोकें"],["ഇന്ത്യയിലെ കർഷകർക്കുള്ള പ്രധാന പദ്ധതികൾ","പദ്ധതിപ്പട്ടിക","മന്ത്രാലയ പട്ടിക","മുൻ പേജ്","അടുത്ത പേജ്","തുടങ്ങുക","നിർത്തുക"],["భారత రైతుల ప్రధాన పథకాలు","పథకాల జాబితా","మంత్రిత్వ శాఖ జాబితా","మునుపటి పేజీ","తదుపరి పేజీ","ప్రారంభించు","పాజ్"],["ಭಾರತದ ರೈತರ ಪ್ರಮುಖ ಯೋಜನೆಗಳು","ಯೋಜನೆಗಳ ಪಟ್ಟಿ","ಸಚಿವಾಲಯದ ಪಟ್ಟಿ","ಹಿಂದಿನ ಪುಟ","ಮುಂದಿನ ಪುಟ","ಚಾಲಿಸಿ","ವಿರಾಮ"]];
const photos=[{"src":"https://commons.wikimedia.org/wiki/File:Paddy_field_in_Tamilnadu.jpg","by":"Thamizhpparithi Maari","license":"CC BY-SA 4.0","file":"field-0.jpg","url":"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2298040"},{"src":"https://commons.wikimedia.org/wiki/File:India_-_Sights_%26_Culture_-_Planting_Rice_Paddy_6_(3245011208).jpg","by":"McKay Savage","license":"CC BY 2.0","file":"field-1.jpg","url":"https://pmkisan.gov.in/"},{"src":"https://commons.wikimedia.org/wiki/File:Flooded_paddy_field_Raichur_Karnataka_India_monsoon_irrigation_July_2025.jpg","by":"Vraj Acharya, WELL Labs","license":"CC BY-SA 4.0","file":"scene-2.jpg","url":"https://www.pmfby.gov.in/"},{"src":"https://commons.wikimedia.org/wiki/File:Field_of_paddy-seedling.jpg","by":"Thamizhpparithi Maari","license":"CC BY-SA 4.0","file":"field-3.jpg","url":"https://rules.myscheme.gov.in/en/check-eligibility/kcc"},{"src":"https://commons.wikimedia.org/wiki/File:India_-_Faces_-_Rural_Farmer_in_Tamil_Nadu_(5182306956).jpg","by":"McKay Savage","license":"CC BY 2.0","file":"farmer-portrait.jpg","url":"https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/jan/doc20221185101.pdf"},{"src":"https://commons.wikimedia.org/wiki/File:Dripperwithdrop.png","by":"Jisl","license":"CC BY-SA 3.0","file":"drip-emitter.png","url":"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2003188"}];
const root=document.querySelector('.fx-stories');
if(!root)return;
const q=s=>root.querySelector(s), stage=q('.fx-stage'), overview=q('.fx-cover'), list=q('.fx-list'), detail=q('.fx-detail');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let page=0,paused=reduced.matches,timer;
for(const [i,scheme] of schemes.entries()){
  const button=document.createElement('button');button.type='button';
  button.textContent=String(i+2).padStart(2,'0')+'  '+scheme[0];button.title=scheme[1];button.onclick=()=>go(i+1,true);list.append(button);
}
function schedule(){
  clearTimeout(timer);
  if(!paused&&!document.hidden&&!root.closest('[hidden]'))timer=setTimeout(()=>go(page+1),page?11000:24000);
}
function draw(){
  const lang=Math.max(0,['en','ta','hi','ml','te','kn'].indexOf(window.fxLocale?.lang)),w=words[lang];
  q('.fx-cover h2').textContent=w[0];root.setAttribute('aria-label',w[0]);q('[data-index]').textContent=w[1];q('.fx-source').textContent=w[2]+' ↗';
  overview.hidden=page!==0;detail.hidden=page===0;q('[data-index]').hidden=page===0;
  const photo=photos[page], action=['Official scheme details','அரசுத் திட்ட விவரங்கள்','आधिकारिक योजना विवरण','ഔദ്യോഗിക പദ്ധതി വിവരങ്ങൾ','అధికారిక పథకం వివరాలు','ಅಧಿಕೃತ ಯೋಜನೆಯ ವಿವರಗಳು'][lang];
  const field=q('.fx-field');field.src='/stories/'+photo.file;field.style.objectPosition=page===4?'50% 30%':'center';
  q('.fx-frame').href=photo.url;q('.fx-frame').setAttribute('aria-label',page?schemes[page-1][0]+' · '+action:w[2]);
  q('.fx-attribution').href=photo.src;q('.fx-attribution').textContent=photo.by+' · '+photo.license;
  if(page){
    const scheme=schemes[page-1];q('.fx-detail small').textContent=scheme[0];
    q('.fx-detail h2').textContent=scheme[1];q('.fx-detail p').textContent=scheme[lang+2];
    q('.fx-action').href=photo.url;q('.fx-action').textContent=action+' ↗';
  }
  q('[data-prev]').setAttribute('aria-label',w[3]);q('[data-next]').setAttribute('aria-label',w[4]);
  q('[data-play]').setAttribute('aria-label',w[paused?5:6]);q('[data-play]').textContent=paused?'▶':'Ⅱ';
  q('.fx-position').textContent=(page+1)+' / '+(schemes.length+1);schedule();
}
function go(target,manual=false){
 page=(target+schemes.length+1)%(schemes.length+1);if(manual)paused=true;draw();
 if(manual&&document.activeElement?.closest('[hidden]'))(page?q('.fx-detail h2'):q('.fx-cover h2')).focus();
}
q('[data-prev]').onclick=()=>go(page-1,true);q('[data-next]').onclick=()=>go(page+1,true);q('[data-index]').onclick=()=>go(0,true);
q('[data-play]').onclick=()=>{paused=!paused;draw()};
list.onfocusin=list.onpointerdown=()=>{paused=true;draw()};
document.addEventListener('visibilitychange',schedule);window.addEventListener('fx-language-changed',draw);
reduced.addEventListener('change',()=>{paused=reduced.matches;draw()});new MutationObserver(schedule).observe(root.closest('#auth-shell'),{attributes:true,attributeFilter:['hidden']});draw();
})();