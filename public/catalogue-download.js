(() => {
const lang=document.documentElement.lang;
const words={en:['Download PDF','Preparing','Try again after reloading the photos.'],ta:['PDF பதிவிறக்கு','தயாராகிறது','படங்களை மீண்டும் ஏற்றி முயற்சிக்கவும்.'],hi:['PDF डाउनलोड करें','तैयार हो रहा है','फ़ोटो फिर से लोड करके प्रयास करें।']}[lang];
const btn=document.createElement('button');btn.textContent=words[0];const print=document.getElementById('print');print.before(btn);
function makePdf(images){
 const chunks=[],offsets=[0];let size=0;const enc=new TextEncoder();
 function write(v){const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);size+=b.length}
 function object(id,body){offsets[id]=size;write(id+' 0 obj\n');write(body);write('\nendobj\n')}
 write('%PDF-1.4\n');object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 images.forEach((bytes,i)=>{let id=3+3*i;object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');offsets[id+1]=size;write((id+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 900 /Height 1274 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');write(bytes);write('\nendstream\nendobj\n');let draw='q 595 0 0 842 0 0 cm /I Do Q';object(id+2,'<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream')});
 const pos=size;write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(const o of offsets.slice(1))write(String(o).padStart(10,'0')+' 00000 n \n');write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF');return new Blob(chunks,{type:'application/pdf'})
}
async function render(s,index){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1274;const ctx=canvas.getContext('2d');ctx.fillStyle='#fffdf5';ctx.fillRect(0,0,900,1274);let y=80;
 function text(str,x,yy,max,font=25,bold=false,color='#183e32'){ctx.fillStyle=color;ctx.font=(bold?'bold ':'')+font+'px system-ui,sans-serif';let line='';for(const part of str.trim().split(/\s+/)){let t=line?line+' '+part:part;if(line&&ctx.measureText(t).width>max){ctx.fillText(line,x,yy);yy+=font*1.48;line=part}else line=t}ctx.fillText(line,x,yy);return yy+font*1.48}
 function rule(yy){ctx.fillStyle='#bacbbb';ctx.fillRect(55,yy,790,1)}
 async function pic(im,x,yy,w,h){im.loading='eager';await im.decode();let f=Math.min(w/im.naturalWidth,h/im.naturalHeight);ctx.fillStyle='#ebeee5';ctx.fillRect(x,yy,w,h);ctx.drawImage(im,x+(w-im.naturalWidth*f)/2,yy+(h-im.naturalHeight*f)/2,im.naturalWidth*f,im.naturalHeight*f)}
 const q=t=>s.querySelector(t),qa=t=>[...s.querySelectorAll(t)];const logo=new Image();logo.src='/logo.svg';await logo.decode();ctx.save();ctx.globalAlpha=.065;ctx.drawImage(logo,260,620,380,76);ctx.restore();ctx.drawImage(logo,55,24,175,35);ctx.fillStyle='#32674d';ctx.fillRect(55,78,790,4);y=text(q('h1,h2').textContent,55,150,790,40,true)+18;
 if(q('.hero')){y=text(q('p').textContent,55,y,790)+25;await pic(q('.hero'),55,y,790,410);y+=485;for(const st of qa('.stats>div'))y=text(st.querySelector('b').textContent+'   '+st.querySelector('small').textContent,55,y,790,29,true)+12}
 else if(q('figure')){for(const [i,fig] of qa('figure').entries()){let x=55+(i%2)*408,yy=y+Math.floor(i/2)*310;await pic(fig.querySelector('img'),x,yy,380,163);ctx.drawImage(logo,0,0,65,68,x+8,yy+8,23,24);text(fig.querySelector('small').textContent,x,yy+188,380,17,false,'#526c5b');text(fig.querySelector('figcaption').textContent,x,yy+224,380,24,true)}}
 else if(q('svg')){y=text(q('p').textContent,55,y,790,22)+8;let svg=q('svg').cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','550');svg.setAttribute('height','296');const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));await pic(im,55,y,790,340);y+=375;qa('li').forEach((li,i)=>{let x=55+Math.floor(i/10)*399,yy=y+i%10*44;text((i+1)+'. '+li.querySelector('a').textContent+'  ·  '+li.querySelector('small').textContent,x,yy,395,16)})}
 else if(q('.links')){y=text(q('p').textContent,55,y,790,24)+24;for(const a of qa('.links a')){y=text(a.textContent,55,y,790,24,true);rule(y-15);y+=12}}
 else{let intro=q('blockquote')||q(':scope > p');if(intro)y=text(intro.textContent,55,y,790,26)+36;for(const r of qa('.row')){let yy=text(r.querySelector('b').textContent+'   '+r.querySelector('h3').textContent,55,y,790,27,true);y=text(r.querySelector('p').textContent,55,yy+4,790,24)+36;rule(y-23)}}
 rule(1205);text('FarmXchange',55,1240,350,17);text(String(index+1).padStart(2,'0'),790,1240,65,19,true);
 const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.79));canvas.width=1;return new Uint8Array(await blob.arrayBuffer())
}
btn.onclick=async()=>{btn.disabled=true;const status=document.getElementById('status');try{await document.fonts.ready;const pages=[...document.querySelectorAll('.sheet')],images=[];for(let i=0;i<pages.length;i++){status.textContent=words[1]+' '+(i+1)+' / '+pages.length;images.push(await render(pages[i],i))}const url=URL.createObjectURL(makePdf(images)),a=document.createElement('a');a.href=url;a.download='FarmXchange-'+lang+'.pdf';a.textContent=words[0];status.replaceChildren(a);a.click()}catch(err){status.textContent=words[2]}finally{btn.disabled=false}};
})();