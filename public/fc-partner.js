(() => {
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const rs=n=>"₹"+Number(n).toLocaleString(document.documentElement.lang||"en-IN",{maximumFractionDigits:2});
 const display=iso=>new Date(iso).toLocaleString(document.documentElement.lang||"en",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"});
 const local=s=>new Date(new Date(s).getTime()+19800000).toISOString().slice(0,16);
 const field=(title,input)=>'<label><span>'+title+'</span>'+input+'</label>';
 const input=(name,type,attrs="")=>'<input name="'+name+'" type="'+type+'" '+attrs+' required>';
 const button=(s,action,extra="")=>'<button type="button" data-fcp="'+action+'" '+extra+'>'+s+'</button>';
 const panel=(title)=>{document.getElementById("fc-partner-dialog")?.remove();const el=document.createElement("dialog");el.id="fc-partner-dialog";el.className="fc-partner";el.innerHTML='<header><h2>'+esc(title)+'</h2>'+button("Close","close")+'</header><div class="fcp-body"></div><div class="fcp-error" role="alert"></div>';document.body.append(el);el.querySelector('[data-fcp=close]').onclick=()=>el.close();el.addEventListener("close",()=>el.remove());el.showModal();return el};
 async function api(body){const r=await fetch("/api/fc-partner",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||"Request unavailable.");return d}
 function fail(dialog,e){dialog.querySelector(".fcp-error").textContent=e.message}
 const fees={base:"Equipment hire",operator:"Operator fee",fuel:"Fuel fee",transport:"Transport fee",deposit:"Security deposit",fee:"Platform fee",total:"Total"};
 function amounts(q){return '<dl>'+Object.entries(fees).map(([k,v])=>'<div><dt>'+v+'</dt><dd>'+rs(q[k])+'</dd></div>').join("")+'</dl>'}
 function member(group,assisted,village,walkIn=false){return '<fieldset class="fcp-member"><legend>Farmer details</legend>'+(walkIn?field("Walk-in farmer name (no phone required)",input("walkin","text",'maxlength="80"')):assisted?field("Farmer mobile number",input("phone","tel",'autocomplete="off" inputmode="tel" maxlength="20"')):"")+(group?field("Village",input("village","text",'value="'+esc(village)+'" maxlength="120"')):"")+field("Acreage",input("acres","number",'min="0.01" step="0.01" value="1"'))+field("Preferred start",input("start","datetime-local"))+field("Preferred end",input("end","datetime-local"))+(group?button("Remove farmer","remove"):"")+'</fieldset>'}
 function availability(busy,id,date){
 if(!date)return "";
 const from=Math.max(Date.now()+60000,Date.parse(date+"T00:00:00+05:30")),until=Date.parse(date+"T23:59:00+05:30");let cursor=from;
 const gaps=[];for(const b of busy.filter(x=>String(x.equipment_id)===String(id)).sort((a,b)=>Date.parse(a.begins)-Date.parse(b.begins))){
 const l=Date.parse(b.begins),r=Date.parse(b.ends);if(r<=cursor||l>=until)continue;if(l>cursor)gaps.push([cursor,l]);cursor=Math.max(cursor,r);
 }if(cursor<until)gaps.push([cursor,until]);
 return gaps.length?gaps.map(([l,r])=>local(l).slice(11)+" – "+local(r).slice(11)).join(" · "):"No available slots";
 }
 async function open(org,village,dashboardOrg){
 const dlg=panel(org.name||"Partner booking"),body=dlg.querySelector(".fcp-body");
 try{const common={org:org.id,village},data=await api({...common,action:"options"});
 if(!dlg.isConnected)return;
 const group=org.kind==="FPO",assisted=org.kind!=="CHC",allowed=assisted?data.staff:data.role==="Farmer",key=crypto.randomUUID();
 if(!data.machines.length){body.textContent="No available machinery";return}
 body.innerHTML='<p translate="no">'+esc(village)+'</p><form>'+field("Equipment",'<select name="machine">'+data.machines.map((m,i)=>'<option value="'+i+'">'+esc(m.name)+' · '+esc(m.provider)+'</option>').join("")+'</select>')+'<div class="fcp-terms"></div>'+field("Available dates",'<input class="fcp-day" type="date" min="'+local(Date.now()).slice(0,10)+'" value="'+local(Date.now()).slice(0,10)+'">')+'<output class="fcp-slots"></output>'+(allowed?'<div class="fcp-members">'+member(group,assisted,village,org.kind==="Booth")+'</div>'+(group?button("Add farmer","add"):"")+'<button type="submit">Review total</button><div class="fcp-review"></div>':'<p>Organisation permission required.</p>')+'</form>';
 const form=body.querySelector("form"),review=form.querySelector(".fcp-review");
 const selected=()=>data.machines[Number(form.elements.machine.value)];
 const terms=()=>{const m=selected();form.querySelector(".fcp-terms").innerHTML='<dl>'+[["Rate",rs(m.price)+" / "+esc(m.unit)],["Minimum hire",esc(m.min_hire)+" "+esc(m.unit)],["Operator fee",rs(m.operator_fee)],["Fuel fee",rs(m.fuel_fee)],["Transport fee",rs(m.transport_fee)]].map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join("")+'</dl>';form.querySelector(".fcp-slots").textContent=availability(data.busy,m.id,form.querySelector(".fcp-day").value)};
 let reviewed=null,epoch=0;function reset(){epoch++;reviewed=null;if(review)review.replaceChildren()}
 terms();form.addEventListener("input",e=>{if(!e.target.matches("[name=consent]"))reset();if(e.target.name==="machine"||e.target.matches(".fcp-day"))terms()});
 form.addEventListener("click",async ev=>{const btn=ev.target.closest("[data-fcp]");if(!btn)return;
 if(btn.dataset.fcp==="add"){if(form.querySelectorAll("fieldset").length>=30)return;form.querySelector(".fcp-members").insertAdjacentHTML("beforeend",member(true,true,village));reset()}
 if(btn.dataset.fcp==="remove"&&form.querySelectorAll("fieldset").length>1){btn.closest("fieldset").remove();reset()}
 if(btn.dataset.fcp==="submit"&&reviewed){if(!form.reportValidity())return;btn.disabled=true;try{const d=await api({...reviewed,action:"submit",consent:form.elements.consent.checked});
 body.innerHTML='<h3>Booking ID</h3><p translate="no">'+d.ids.map(id=>"FX-"+esc(id)).join(", ")+'</p>'+button("Farm Connect requests","work");body.querySelector("button").onclick=()=>work(dashboardOrg);
 if(typeof loadData==="function")loadData().catch(()=>{});
 }catch(e){fail(dlg,e);btn.disabled=false}}
 });
 form.onsubmit=async ev=>{ev.preventDefault();if(!allowed||!form.reportValidity())return;
 const version=++epoch;const m=selected(),members=Array.from(form.querySelectorAll("fieldset"),row=>Object.fromEntries(Array.from(row.querySelectorAll("input"),i=>[i.name,i.value])));
 const request={...common,key,machine:m.id,inventory:m.inventory||"private",members};
 dlg.querySelector(".fcp-error").textContent="";try{const d=await api({...request,action:"quote"});if(version!==epoch)return;
 if(d.ids){await work(dashboardOrg);return}reviewed={...request,amounts:d.amounts};
 review.innerHTML=d.amounts.map((q,i)=>'<section><h3>'+esc(m.name)+' · '+(i+1)+'</h3>'+amounts(q)+'</section>').join("")+field("Agreed to booking",'<input name="consent" required type="checkbox">')+button(group?"Submit group request":"Request slot","submit");
 }catch(e){fail(dlg,e)}};
 }catch(e){fail(dlg,e)}
 }
 const labels={
 en:["CHC / FPO dashboard","Your account must be linked to a verified CHC or FPO by the FarmXchange administrator.","Service village","Start group booking"],
 ta:["CHC / FPO நிர்வாகப் பலகை","FarmXchange நிர்வாகி உங்கள் கணக்கைச் சரிபார்க்கப்பட்ட CHC அல்லது FPO உடன் இணைக்க வேண்டும்.","சேவை கிராமம்","குழு முன்பதிவைத் தொடங்கு"],
 hi:["CHC / FPO डैशबोर्ड","FarmXchange प्रशासक को आपका खाता सत्यापित CHC या FPO से जोड़ना होगा।","सेवा गाँव","समूह बुकिंग शुरू करें"],
 te:["CHC / FPO డ్యాష్‌బోర్డ్","FarmXchange నిర్వాహకులు మీ ఖాతాను ధృవీకరించిన CHC లేదా FPOతో అనుసంధానించాలి.","సేవా గ్రామం","సమూహ బుకింగ్ ప్రారంభించండి"],
 ml:["CHC / FPO ഡാഷ്ബോർഡ്","FarmXchange അഡ്മിൻ നിങ്ങളുടെ അക്കൗണ്ട് അംഗീകൃത CHC അല്ലെങ്കിൽ FPOയുമായി ബന്ധിപ്പിക്കണം.","സേവന ഗ്രാമം","ഗ്രൂപ്പ് ബുക്കിങ് ആരംഭിക്കുക"],
 kn:["CHC / FPO ಡ್ಯಾಶ್‌ಬೋರ್ಡ್","FarmXchange ನಿರ್ವಾಹಕರು ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಪರಿಶೀಲಿಸಿದ CHC ಅಥವಾ FPOಗೆ ಲಿಂಕ್ ಮಾಡಬೇಕು.","ಸೇವಾ ಗ್ರಾಮ","ಗುಂಪು ಬುಕಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ"]
 };
 const words=()=>labels[window.fxLocale?.lang]||labels.en;
 async function dashboard(){
 const dlg=panel(words()[0]),body=dlg.querySelector(".fcp-body");
 try{
 const {orgs}=await api({action:"partners"});
 if(!dlg.isConnected)return;
 if(!orgs.length){body.textContent=words()[1];return}
 if(orgs.length===1)return work(orgs[0]);
 for(const org of orgs){
 const select=document.createElement("button");
 select.textContent=org.kind+" · "+org.name;
 select.onclick=()=>work(org);
 body.append(select);
 }
 }catch(e){fail(dlg,e)}
 }
 async function work(org){
 const dlg=panel(org?org.kind+" · "+org.name:"Farm Connect requests"),body=dlg.querySelector(".fcp-body");
 try{const {list}=await api({action:"work",org:org?.id});if(!dlg.isConnected)return;if(org?.kind==="FPO" && org.villages.length){
 const label=document.createElement("label"),select=document.createElement("select"),start=document.createElement("button");
 label.textContent=words()[2];label.append(select);
 for(const village of org.villages)select.add(new Option(village,village));
 start.textContent=words()[3];start.onclick=()=>open(org,select.value,org);
 body.before(label,start);
 }
 if(!list.length){body.textContent="No requests yet";return}
 body.innerHTML=list.map((b,i)=>'<section class="fcp-record" data-row="'+i+'"><h3>'+esc(b.name)+' · <span translate="no">FX-'+esc(b.id)+'</span></h3><a href="/booth-slip.html?id='+esc(b.id)+'" target="_blank" rel="noopener">Open / print booth slip</a><p>'+esc(b.farmer_name)+' · '+esc(b.location)+'</p><p>'+display(b.begins)+' – '+display(b.ends)+'</p><p>'+esc(b.status)+' · '+rs(b.total_amount)+'</p>'+(b.fc_group&&list.filter(x=>x.fc_group===b.fc_group).length>1?'<p>Group request <span translate="no">'+esc(b.fc_group.slice(0,8))+'</span></p>':'')+(b.fc_proposal?'<p>Proposed slot</p><p>'+display(b.fc_proposal.begins)+' – '+display(b.fc_proposal.ends)+'</p>'+amounts(b.fc_proposal):'')+(b.manage&&b.status==="Pending"?button("Accept request","accept")+button("Decline request","decline")+'<details><summary>Propose changes</summary><form>'+field("Preferred start",input("start","datetime-local",'value="'+local(b.begins)+'"'))+field("Preferred end",input("end","datetime-local",'value="'+local(b.ends)+'"'))+field("Proposed rate",input("rate","number",'min="0.01" step=".01" value="'+esc(b.rate_snapshot)+'"'))+'<button>Send proposal</button></form></details>':'')+(b.mine&&b.status==="Change proposed"?button("Accept changes","confirm")+button("Decline changes","reject"):'')+'</section>').join("");
 async function decide(el,choice,payload={}){const row=el.closest("[data-row]"),b=list[Number(row.dataset.row)];row.querySelectorAll("button").forEach(x=>x.disabled=true);try{await api({action:"decision",booking:b.id,choice,version:b.fc_proposal?.version,...payload});if(typeof loadData==="function")loadData().catch(()=>{});await work(org)}catch(e){fail(dlg,e);row.querySelectorAll("button").forEach(x=>x.disabled=false)}}
 body.onclick=e=>{const el=e.target.closest("[data-fcp]");if(el)decide(el,el.dataset.fcp)};
 body.onsubmit=e=>{e.preventDefault();decide(e.target,"propose",Object.fromEntries(new FormData(e.target)))};
 }catch(e){fail(dlg,e)}
 }
 window.fcPartner={open,work,dashboard,title:()=>words()[0]};
})();