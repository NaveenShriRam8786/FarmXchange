(() => {
  const languages = window.FX_LANGS;
  const selectors = 'select[data-language-picker]';
  const ignore = 'script,style,textarea,code,[contenteditable="true"],[translate="no"],select[data-language-picker]';
  const originals = new WeakMap(), attributes = ['placeholder','title','alt','aria-label'];
  const packs = new Map();
  let current='en', sequence=0, dictionary=new Map(), matcher=null;
  const normalize = s=>s.trim().replace(/\s+/g,' ').toLowerCase();
  const escapeRegex = s=>s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&');
  function translate(source){
    if(current==='en'||!source||!/[a-z]/i.test(source))return source;
    const exact=dictionary.get(normalize(source));
    if(exact)return source.replace(/\S(?:[\s\S]*\S)?/,()=>exact);
    return source.replace(matcher,word=>dictionary.get(normalize(word))||word);
  }
  function localize(node,key,read,write){
    let fields=originals.get(node);
    if(!fields){fields=new Map();originals.set(node,fields)}
    const value=read(), record=fields.get(key);
    const source=record && record.shown===value?record.source:value;
    const shown=translate(source);
    fields.set(key,{source,shown});
    if(shown!==value)write(shown);
  }
  function visit(node){
    if(node.nodeType===3){
      if(!node.parentElement||node.parentElement.closest(ignore))return;
      localize(node,'text',()=>node.data,v=>{node.data=v});
      return;
    }
    if(node.nodeType!==1||node.closest(ignore))return;
    if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.textContent;
    for(const key of attributes)if(node.hasAttribute(key))localize(node,key,()=>node.getAttribute(key),v=>node.setAttribute(key,v));
    for(const child of node.childNodes)visit(child);
  }
  function formatDate(date,withTime){
    const s=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Asia/Kolkata'}).format(date);
    return withTime?s+' '+date.toLocaleTimeString(current+'-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'}):s;
  }
  function dateTag(value,withTime=false){
    const date=new Date(value);
    if(!Number.isFinite(date.getTime()))return '—';
    return '<time translate="no" datetime="'+date.toISOString()+'" data-fx-date="'+(withTime?'time':'date')+'">'+formatDate(date,withTime)+'</time>';
  }
  function sync(){
    for(const element of document.querySelectorAll('time[data-fx-date]')){
      const date=new Date(element.dateTime);
      if(Number.isFinite(date.getTime()))element.textContent=formatDate(date,element.dataset.fxDate==='time');
    }
    document.documentElement.lang=current;
    document.querySelectorAll(selectors).forEach(el=>{el.value=current});
    if(document.body)visit(document.body);
    if(document.querySelector('title'))visit(document.querySelector('title'));
  }
  async function select(lang){
    if(!Object.hasOwn(languages,lang))lang='en';
    const ticket=++sequence;
    if(lang!=='en'&&!packs.has(lang)){
      const pending=fetch('/locale/'+lang+'.json').then(r=>{if(!r.ok)throw Error('Language file unavailable');return r.json()});
      packs.set(lang,pending);
    }
    let entries;
    try{entries=lang==='en'?{}:await packs.get(lang)}catch(error){
      packs.delete(lang);if(ticket===sequence){sync();if(typeof toast==='function')toast('Could not load the selected language. Please try again.')}return;
    }
    if(ticket!==sequence)return;
    dictionary=new Map(Object.entries({...entries,...window.fxPageWords?.[lang],...window.fcWords?.[lang]}).map(([k,v])=>[normalize(k),v]));
    const phrases=[...dictionary.keys()].filter(Boolean).sort((a,b)=>b.length-a.length).map(escapeRegex);
    const identifier='(?:[\\w.+-]+@[\\w.-]+\\.[a-z]{2,}|https?://[^\\s]+|(?:FX|FC|RQ)-[\\w-]+)';
    matcher=phrases.length?new RegExp(identifier+'|(?<![\\p{L}\\p{N}_])(?:'+phrases.join('|')+')(?![\\p{L}\\p{N}_])','giu'):null;
    current=lang;localStorage.setItem('fx-lang',lang);sync();
    window.dispatchEvent(new Event('fx-language-changed'));
  }
  const options=Object.entries(languages).map(([code,label])=>'<option value="'+code+'">'+label+'</option>').join('');
  const validationFields = new Set();
  function validate(field){
    field.setCustomValidity('');
    const v=field.validity;
    if(v.valid){validationFields.delete(field);return}
    const message=v.valueMissing?'This field is required.':v.typeMismatch&&field.type==='email'?'Enter a valid email address.':v.rangeOverflow||v.rangeUnderflow?'Check the allowed range.':'Enter a valid value.';
    field.setCustomValidity(translate(message));validationFields.add(field);
  }
  function init(){
    document.querySelectorAll(selectors).forEach(el=>{el.dataset.languagePicker='';el.innerHTML=options});
    const observer=new MutationObserver(changes=>{
      for(const change of changes){
        if(change.type==='childList'){for(const child of change.addedNodes)if(child.isConnected)visit(child)}
        else if(change.target.isConnected)visit(change.target);
      }
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
    document.addEventListener('invalid',ev=>{if(ev.target.setCustomValidity)validate(ev.target)},true);
    for(const event of ['input','change'])document.addEventListener(event,ev=>{
      if(validationFields.delete(ev.target))ev.target.setCustomValidity('');
    });
    window.addEventListener('fx-language-changed',()=>{
      for(const field of validationFields)if(field.isConnected)validate(field);else validationFields.delete(field);
    });
    document.addEventListener('change',ev=>{if(ev.target.matches(selectors))select(ev.target.value)});
    select(localStorage.getItem('fx-lang')||'en');
  }
  window.fxLocale={translate,sync,select,options,dateTag,get lang(){return current},searchText(s){return (s+' '+translate(s)).toLowerCase()}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();