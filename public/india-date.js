(()=>{
const pad=n=>String(n).padStart(2,'0'),display=v=>v?v.split('-').reverse().join('/'):'',today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
function mount(src){
 if(src.dataset.indian||!src.isConnected)return;
 src.dataset.indian='1';
 const wrap=document.createElement('span'),box=document.createElement('input'),btn=document.createElement('button');
 wrap.className='inDate';box.type='text';box.inputMode='numeric';box.placeholder='DD/MM/YYYY';box.maxLength=10;box.autocomplete='off';
 box.setAttribute('aria-label',(src.getAttribute('aria-label')||src.closest('label')?.firstChild?.textContent||src.name||'Date')+' DD/MM/YYYY');
 btn.type='button';btn.setAttribute('aria-label','Choose date');btn.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v6m8-6v6"/></svg>';
 src.before(wrap);wrap.append(box,btn);src.hidden=true;src.style.setProperty('display','none','important');
 const prop=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
 function sync(){box.value=display(src.value);box.disabled=btn.disabled=src.disabled;box.required=src.required;box.setCustomValidity(src.validity.valid?'':src.validationMessage)}
 Object.defineProperty(src,'value',{configurable:true,get(){return prop.get.call(src)},set(v){prop.set.call(src,v);sync()}});
 sync();new MutationObserver(sync).observe(src,{attributes:true,attributeFilter:['min','max','disabled','required','value']});
 src.addEventListener('invalid',e=>{e.preventDefault();box.focus()});
 src.form?.addEventListener('reset',()=>queueMicrotask(sync));
 function transmit(type){src.dispatchEvent(new Event(type,{bubbles:true}))}
 box.oninput=e=>{
 e.stopPropagation();
 const digits=box.value.replace(/\D/g,'').slice(0,8);
 if(e.inputType!=='deleteContentBackward'&&box.selectionStart===box.value.length)box.value=[digits.slice(0,2),digits.slice(2,4),digits.slice(4)].filter(Boolean).join('/');
 const iso=digits.length===8?digits.slice(4)+'-'+digits.slice(2,4)+'-'+digits.slice(0,2):'';
 prop.set.call(src,iso);box.setCustomValidity(box.value&&!src.value?'Use DD/MM/YYYY · 21/04/2010':src.validity.rangeUnderflow?'From '+display(src.min):src.validity.rangeOverflow?'Up to '+display(src.max):'');
 if(box.validity.valid)transmit('input')
 };
 box.onchange=e=>{e.stopPropagation();if(box.validity.valid){box.value=display(src.value);transmit('change')}};
 btn.onclick=e=>{
 e.preventDefault();const dlg=document.createElement('dialog');dlg.className='inCal';dlg.setAttribute('translate','no');
 const [year,month]=(src.value||src.min||today()).split('-').map(Number);let y=year,m=month;
 dlg.innerHTML='<header><button type="button">‹</button><select aria-label="Month"></select><select aria-label="Year"></select><button type="button">›</button></header><main></main><footer><button type="button">Cancel</button></footer>';
 const [prev,next,cancel]=dlg.querySelectorAll('button'),[months,years]=dlg.querySelectorAll('select'),grid=dlg.querySelector('main');
 for(let i=1;i<=12;i++)months.add(new Option(new Date(2000,i-1,1).toLocaleString('en-IN',{month:'short'}),i));
 const now=+today().slice(0,4),low=Math.min(y,src.min?+src.min.slice(0,4):now-125),high=Math.max(y,src.max?+src.max.slice(0,4):src.name==='dob'?now:now+20);
 for(let i=high;i>=low;i--)years.add(new Option(i,i));
 function draw(){
 months.value=m;years.value=y;prev.disabled=y===low&&m===1;next.disabled=y===high&&m===12;
 grid.innerHTML=['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>'<small>'+d+'</small>').join('');
 for(let i=0;i<new Date(y,m-1,1).getDay();i++)grid.append(document.createElement('span'));
 for(let i=1;i<=new Date(y,m,0).getDate();i++){
 const date=y+'-'+pad(m)+'-'+pad(i),b=document.createElement('button');b.type='button';b.textContent=i;b.title=display(date);b.disabled=!!((src.min&&date<src.min)||(src.max&&date>src.max));b.setAttribute('aria-pressed',String(src.value===date));
 b.onclick=()=>{src.value=date;dlg.close();transmit('input');transmit('change')};grid.append(b)
 }}
 prev.onclick=()=>{if(--m<1){m=12;y--}draw()};next.onclick=()=>{if(++m>12){m=1;y++}draw()};months.onchange=years.onchange=()=>{m=+months.value;y=+years.value;draw()};
 cancel.onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();document.body.append(dlg);draw();dlg.showModal()
 }
}
const selector='input[type=date]:not([data-indian])';
function init(){document.querySelectorAll(selector).forEach(mount)}
new MutationObserver(init).observe(document.body,{childList:true,subtree:true});init()
})();