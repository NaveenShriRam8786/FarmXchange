window.fxStatements=(()=>{
 const monthOf=date=>String(date||'').slice(0,7);
 function months(){
  const now=new Date(Date.now()+19800000);
  const periods=Array.from({length:6},(_,i)=>new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i,1)).toISOString().slice(0,7));
  return [...new Set([...periods,...(S.d.transactions||[]).map(t=>monthOf(t.rental_date)).filter(x=>/^\d{4}-\d{2}$/.test(x))])].sort().reverse();
 }
 function panel(){
  const periods=months();
  return '<section class="panel fx-statement"><h2>Monthly owner statement</h2><div class="action-row"><label>Month <select id="fx-period">'+periods.map(m=>'<option>'+E(m)+'</option>').join('')+'</select></label><label>Ledger <select id="fx-ledger"><option value="plan">Operating forecast</option><option value="actual">Account transactions</option></select></label></div><div id="fx-ledger-body">'+ledger(periods[0],'plan')+'</div><div class="action-row"><button class="btn" data-statement="statement">Print monthly statement</button><button class="btn" data-statement="invoice">Generate monthly invoice summary</button></div></section>';
 }
 function invoiceSummary(month,mode){
  const actual=mode==='actual';
  const jobs=[19,23,21,18,26,20,24,15,25,22,17,20][Number(month.slice(5))-1];
  const items=actual?(S.d.transactions||[]).filter(t=>monthOf(t.rental_date)===month).map(t=>[String(t.rental_date).slice(0,10),'FX-'+t.booking_id,t.equipment_name,Number(t.gross_amount)]):[[month,'Monthly tractor hire',jobs+' rentals × '+M(1500),jobs*1500]];
  return '<p>'+E(month)+' · '+(actual?'Account transactions':'Operating forecast')+'</p><table><thead><tr><th>Period</th><th>Reference</th><th>Description</th><th>Rental charge</th></tr></thead><tbody>'+items.map(r=>'<tr><td>'+E(r[0])+'</td><td>'+E(r[1])+'</td><td>'+E(r[2])+'</td><td>'+M(r[3])+'</td></tr>').join('')+'</tbody><tfoot><tr><th colspan="3">Total rental charges</th><td>'+M(items.reduce((a,r)=>a+r[3],0))+'</td></tr></tfoot></table>';
 }
 function ledger(month,mode){
  const actual=mode==='actual',rows=[];
  if(actual){
   for(const t of (S.d.transactions||[]).filter(t=>monthOf(t.rental_date)===month)){
    rows.push([t.equipment_name+' · FX-'+t.booking_id,'Rental income',Number(t.gross_amount)]);
    rows.push(['FX-'+t.booking_id,'Commission',-Number(t.commission)]);
    const other=Number(t.gross_amount)-Number(t.commission)-Number(t.net_amount);
    if(other)rows.push(['FX-'+t.booking_id,'Other deductions',-other]);
   }
  }else{
   const jobs=[19,23,21,18,26,20,24,15,25,22,17,20][Number(month.slice(5))-1];
   for(const [name,rate] of [['Tractor hire',1500],['FarmXchange commission',-150],['Diesel',-400],['Operator wages',-300],['Maintenance reserve',-150]])rows.push([name,jobs+' rentals × '+M(Math.abs(rate)),jobs*rate]);
  }
  const incoming=rows.reduce((a,r)=>a+Math.max(0,r[2]),0),outgoing=rows.reduce((a,r)=>a+Math.max(0,-r[2]),0);
  return '<p>'+E(month)+' · '+(actual?'Recorded rental transactions':'Operating forecast · ₹1,500 per tractor rental')+'</p><div class="table-wrap"><table><thead><tr><th>Entry</th><th>Basis</th><th>Amount</th></tr></thead><tbody>'+rows.map(([name,basis,amount])=>'<tr><td>'+E(name)+'</td><td>'+E(basis)+'</td><td>'+(amount<0?'− ':'')+M(Math.abs(amount))+'</td></tr>').join('')+(rows.length?'':'<tr><td colspan="3">No transactions recorded for this month.</td></tr>')+'</tbody><tfoot>'+[['Inflow',incoming],['Outflow',outgoing],['Net income',incoming-outgoing]].map(([k,v])=>'<tr><th colspan="2">'+k+'</th><td>'+M(v)+'</td></tr>').join('')+'</tfoot></table></div>';
 }
 document.addEventListener('change',e=>{if(e.target.matches('#fx-period,#fx-ledger'))document.querySelector('#fx-ledger-body').innerHTML=ledger(document.querySelector('#fx-period').value,document.querySelector('#fx-ledger').value)});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-statement]');if(!b)return;
  const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print.');return}w.opener=null;
  const title=b.dataset.statement==='invoice'?'Monthly invoice summary':'Monthly owner statement';
  w.document.write('<!doctype html><meta charset="utf-8"><title>'+title+'</title><style>body{font:16px/1.5 system-ui;color:#193c2a;margin:8%}svg{width:210px}table{width:100%;border-collapse:collapse}th,td{text-align:left;border-bottom:1px solid #ccd9d0;padding:8px}td:last-child{text-align:right}</style>'+"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 352 70\" role=\"img\" aria-labelledby=\"t\"><title id=\"t\">FarmXchange</title><rect x=\"2\" y=\"4\" width=\"62\" height=\"62\" rx=\"17\" fill=\"#185333\"/><g fill=\"none\" stroke=\"#fff\" stroke-width=\"3.4\" stroke-linejoin=\"round\"><path d=\"M14 42V28h18l6 10h12v7H15\"/><path d=\"M18 28V19h13l5 16\"/></g><circle cx=\"21\" cy=\"45\" r=\"8.5\" fill=\"#185333\" stroke=\"#fff\" stroke-width=\"3.5\"/><circle cx=\"46\" cy=\"46\" r=\"5.8\" fill=\"#185333\" stroke=\"#fff\" stroke-width=\"3.5\"/><path d=\"M42 30q-2-13 12-15-1 13-12 15\" fill=\"#c8e775\"/><text x=\"76\" y=\"47\" font-family=\"Arial, sans-serif\" font-size=\"41\" font-weight=\"750\" letter-spacing=\"-2\" fill=\"#17492d\">Farm<tspan fill=\"#388444\">Xchange</tspan></text></svg>"+'<h1>'+title+'</h1><p>'+E(S.user.name)+'</p>'+(b.dataset.statement==='invoice'?invoiceSummary(document.querySelector('#fx-period').value,document.querySelector('#fx-ledger').value):document.querySelector('#fx-ledger-body').innerHTML));w.document.close();w.focus();w.print();
 });
 return {panel};
})();