/* AeneFlow - katsync.js: membandingkan NAMA produk AeneFlow dengan katalog online (hanya baca). Tidak mengubah data apa pun.
   Membaca katalog.json PUBLIK (nama, kategori, harga jual). Harga modal tidak pernah dikirim ke mana pun. */
(window.AeneModules=window.AeneModules||[]).push(function(A){'use strict';
const h=A.h,ui=A.ui,api=A.api;
const KEY='ae_katalog_url';let BASE='';
const okUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/\.github\.io$/.test(x.hostname);}catch(e){return false;}};
const fixUrl=u=>{u=String(u||'').trim();if(!u)return'';if(!/\/$/.test(u))u+='/';return u;};
const getUrl=()=>{try{return fixUrl(localStorage.getItem(KEY)||'');}catch(e){return'';}};
const norm=s=>String(s||'').toLowerCase().replace(/[×x]/g,'x').replace(/[^a-z0-9]+/g,' ').trim();
const toks=s=>norm(s).split(' ').filter(Boolean);
function sim(a,b){const A1=new Set(toks(a)),B1=new Set(toks(b));if(!A1.size||!B1.size)return 0;let i=0;A1.forEach(t=>{if(B1.has(t))i++;});return i/(A1.size+B1.size-i);}
// hasil: exact (nama sama), near (mirip, perlu dicek), onlyApp (belum ada di katalog), onlyKat (belum ada di AeneFlow)
function compare(app,kat){const usedK=new Set(),exact=[],near=[],onlyApp=[];
 app.forEach(p=>{const k=kat.findIndex((x,i)=>!usedK.has(i)&&norm(x.name)===norm(p.name));if(k>=0){usedK.add(k);exact.push({p:p,k:kat[k]});}else onlyApp.push(p);});
 const rest=[];onlyApp.forEach(p=>{let best=-1,bs=0;kat.forEach((x,i)=>{if(usedK.has(i))return;const s=sim(p.name,x.name);if(s>bs){bs=s;best=i;}});if(best>=0&&bs>=0.5){usedK.add(best);near.push({p:p,k:kat[best],s:bs});}else rest.push(p);});
 return{exact:exact,near:near,onlyApp:rest,onlyKat:kat.filter((x,i)=>!usedK.has(i))};}
window.AeneKatCompare=compare;
async function loadKat(){const r=await fetch(BASE+'katalog.json',{cache:'no-store'});if(!r.ok)throw new Error('Katalog online tidak bisa dibuka ('+r.status+').');const j=await r.json();if(!j||!Array.isArray(j.products))throw new Error('Format katalog tidak dikenal.');return j.products.filter(x=>x&&x.name);}
function open(){ui.sheet('Cek produk vs katalog online',(body,close)=>{
 BASE=getUrl();if(!okUrl(BASE)){const inp=h('input',{type:'url',class:'search',placeholder:'https://namamu.github.io/Katalog/','aria-label':'Alamat katalog online',id:'ks-url',style:'width:100%'}),er=h('p',{class:'sub',id:'ks-err'});
  body.appendChild(h('p',{class:'sub'},'Tempel alamat katalog online (yang berakhiran .github.io). Disimpan hanya di perangkat ini.'));body.appendChild(inp);body.appendChild(er);
  body.appendChild(h('div',{class:'btnrow'},h('button',{class:'btn pri',type:'button',id:'ks-save',onclick:()=>{const u=fixUrl(inp.value);if(!okUrl(u)){er.textContent='Alamat harus https dan berakhiran .github.io';return;}try{localStorage.setItem(KEY,u);}catch(e){}close();setTimeout(open,0);}},'Simpan')));return;}
 const msg=h('p',{class:'sub',id:'ks-msg'},'Memuat katalog online…'),out=h('div',{id:'ks-out'});body.appendChild(msg);body.appendChild(out);
 (async()=>{let kat,app;try{[kat,app]=await Promise.all([loadKat(),api('products.list',{all:true})]);}catch(e){msg.textContent=String(e.message||e);return;}
  const R=compare(app.filter(p=>p.is_active!==false&&String(p.is_active)!=='false'),kat);msg.textContent='Produk AeneFlow aktif: '+app.length+' · di katalog: '+kat.length+'.';
  const sec=(t,list,fn,id)=>{out.appendChild(h('h3',{class:'sec',id:id},t+' ('+list.length+')'));if(!list.length)out.appendChild(h('p',{class:'sub'},'Tidak ada.'));list.forEach(x=>out.appendChild(fn(x)));};
  sec('Nama sama dengan katalog',R.exact,x=>h('div',{class:'row'},h('span',{style:'flex:1'},h('b',null,x.p.name),h('div',{class:'sub'},'katalog: '+x.k.name))),'ks-exact');
  sec('Mirip, cek dulu (mungkin beda penulisan nama)',R.near,x=>h('div',{class:'row'},h('span',{style:'flex:1'},h('b',null,x.p.name),h('div',{class:'sub'},'katalog: '+x.k.name))),'ks-near');
  sec('Belum ada di katalog online (hanya di AeneFlow)',R.onlyApp,p=>h('div',{class:'row'},h('span',{style:'flex:1'},p.name)),'ks-onlyapp');
  sec('Belum ada di AeneFlow (hanya di katalog)',R.onlyKat,k=>h('div',{class:'row'},h('span',{style:'flex:1'},k.name),h('span',{class:'sub'},k.category||'')),'ks-onlykat');

 })();});}
const BK='ae_kat_known',TK='ae_kat_auto';let busy=false;
const getKnown=()=>{try{const j=JSON.parse(localStorage.getItem(BK)||'null');return Array.isArray(j)?j:null;}catch(e){return null;}};
const setKnown=l=>{try{localStorage.setItem(BK,JSON.stringify(l));}catch(e){}};
const mkBody=k=>({name:k.name,category:k.category||'',sell_price:Number(k.price)||0,unit:'pcs'});
// Produk katalog yang belum ada di AeneFlow -> otomatis dibuat. Pertama kali: minta konfirmasi dulu (nama bisa beda dengan yang sudah ada).
async function autoAdd(app){if(busy)return 0;BASE=getUrl();if(!okUrl(BASE))return 0;
 let last=0;try{last=Number(localStorage.getItem(TK)||0);}catch(e){}if(Date.now()-last<300000)return 0;
 busy=true;try{const kat=await loadKat(),known=getKnown(),R=compare(app,kat);
  if(known===null){if(!R.onlyKat.length){setKnown(kat.map(x=>x.name));return 0;}
   ui.sheet('Produk katalog belum ada di AeneFlow',(b,close)=>{b.appendChild(h('p',{class:'sub',id:'ka-info'},'Ada '+R.onlyKat.length+' produk di katalog online yang belum ada di AeneFlow. Mulai sekarang produk baru di katalog akan otomatis ditambahkan. Tambahkan yang ini juga?'));
    R.onlyKat.forEach(x=>b.appendChild(h('div',{class:'row'},h('span',{style:'flex:1'},x.name),h('span',{class:'sub'},rpf(x.price)))));
    const yes=h('button',{class:'btn pri',type:'button',id:'ka-yes'},'Tambahkan semua'),no=h('button',{class:'btn',type:'button',id:'ka-no',onclick:()=>{setKnown(kat.map(x=>x.name));close();}},'Lewati (sudah ada dengan nama lain)');
    yes.addEventListener('click',()=>ui.run(yes,async()=>{let n=0;for(const x of R.onlyKat){await api('products.save',mkBody(x));n++;}setKnown(kat.map(x=>x.name));close();A.toast(n+' produk ditambahkan dari katalog');if(A.katsync.afterAdd)A.katsync.afterAdd();},m=>ui.banner(b,m)));
    b.appendChild(h('div',{class:'btnrow'},yes,no));});
   return 0;}
  const fresh=R.onlyKat.filter(x=>known.indexOf(x.name)<0);let n=0;
  for(const x of fresh){await api('products.save',mkBody(x));n++;}
  if(n||kat.length)setKnown(kat.map(x=>x.name));try{localStorage.setItem(TK,String(Date.now()));}catch(e){}return n;
 }catch(e){return 0;}finally{busy=false;}}
const rpf=v=>'Rp '+(Number(v)||0).toLocaleString('id-ID');
A.katsync={autoAdd:autoAdd,open:open,load:async()=>{BASE=getUrl();if(!BASE||!okUrl(BASE))return null;try{return await loadKat();}catch(e){return null;}}};
});
