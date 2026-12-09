/* AeneFlow - katsync.js: bandingkan produk AeneFlow dengan katalog online (nama saja) dan pasang foto dari katalog ke produk yang belum punya foto.
   Hanya membaca katalog.json PUBLIK (nama, kategori, harga jual, foto). Harga modal tidak pernah dikirim ke mana pun. */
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
async function fetchPhoto(k){const r=await fetch(BASE+k.photo,{cache:'force-cache'});if(!r.ok)throw new Error('Foto tidak ditemukan');const b=await r.blob();return A.photos.compress(new File([b],'foto.jpg',{type:'image/jpeg'}));}
function open(){ui.sheet('Sinkron dengan katalog online',(body,close)=>{
 BASE=getUrl();if(!okUrl(BASE)){const inp=h('input',{type:'url',class:'search',placeholder:'https://namamu.github.io/Katalog/','aria-label':'Alamat katalog online',id:'ks-url',style:'width:100%'}),er=h('p',{class:'sub',id:'ks-err'});
  body.appendChild(h('p',{class:'sub'},'Tempel alamat katalog online (yang berakhiran .github.io). Disimpan hanya di perangkat ini.'));body.appendChild(inp);body.appendChild(er);
  body.appendChild(h('div',{class:'btnrow'},h('button',{class:'btn pri',type:'button',id:'ks-save',onclick:()=>{const u=fixUrl(inp.value);if(!okUrl(u)){er.textContent='Alamat harus https dan berakhiran .github.io';return;}try{localStorage.setItem(KEY,u);}catch(e){}close();setTimeout(open,0);}},'Simpan')));return;}
 const msg=h('p',{class:'sub',id:'ks-msg'},'Memuat katalog online…'),out=h('div',{id:'ks-out'});body.appendChild(msg);body.appendChild(out);
 (async()=>{let kat,app;try{[kat,app]=await Promise.all([loadKat(),api('products.list',{all:true})]);}catch(e){msg.textContent=String(e.message||e);return;}
  const R=compare(app.filter(p=>p.is_active!==false&&String(p.is_active)!=='false'),kat);msg.textContent='Produk AeneFlow aktif: '+app.length+' · di katalog: '+kat.length+'.';
  const sec=(t,list,fn,id)=>{out.appendChild(h('h3',{class:'sec',id:id},t+' ('+list.length+')'));if(!list.length)out.appendChild(h('p',{class:'sub'},'Tidak ada.'));list.forEach(x=>out.appendChild(fn(x)));};
  const rows=[];
  const mk=(x,checked)=>{const cb=h('input',{type:'checkbox','aria-label':'Pasang foto '+x.p.name});cb.checked=checked&&!x.p.photo_file_id;cb.disabled=!!x.p.photo_file_id&&false;rows.push({x:x,cb:cb});
   return h('label',{class:'row',style:'gap:8px;align-items:center'},cb,h('span',{style:'flex:1'},h('b',null,x.p.name),h('div',{class:'sub'},'katalog: '+x.k.name+(x.p.photo_file_id?' · sudah punya foto (akan diganti jika dicentang)':' · belum ada foto'))));};
  sec('Nama sama dengan katalog',R.exact,x=>mk(x,true),'ks-exact');
  sec('Mirip, cek dulu',R.near,x=>mk(x,false),'ks-near');
  sec('Belum ada di katalog online (hanya di AeneFlow)',R.onlyApp,p=>h('div',{class:'row'},h('span',{style:'flex:1'},p.name)),'ks-onlyapp');
  sec('Belum ada di AeneFlow (hanya di katalog)',R.onlyKat,k=>h('div',{class:'row'},h('span',{style:'flex:1'},k.name),h('span',{class:'sub'},k.category||'')),'ks-onlykat');
  const go=h('button',{class:'btn pri',type:'button',id:'ks-go'},'Pasang foto terpilih'),prog=h('p',{class:'sub',id:'ks-prog'});
  go.onclick=async()=>{const sel=rows.filter(r=>r.cb.checked);if(!sel.length){prog.textContent='Belum ada yang dicentang.';return;}go.disabled=true;let ok=0,bad=[];
   for(let i=0;i<sel.length;i++){const r=sel[i];prog.textContent='Memasang foto '+(i+1)+' dari '+sel.length+'…';try{const data=await fetchPhoto(r.x.k);const res=await api('products.photo_set',{product_id:r.x.p.product_id,data:data});if(A.photos&&res&&res.photo_id){}ok++;r.cb.checked=false;}catch(e){bad.push(r.x.p.name+': '+String(e.message||e));}}
   prog.textContent=ok+' foto terpasang'+(bad.length?'. Gagal: '+bad.join('; '):'.')+' Tutup lalu buka ulang daftar produk untuk melihat hasilnya.';go.disabled=false;if(ok)A.toast(ok+' foto terpasang');};
  out.appendChild(h('div',{class:'btnrow'},go));out.appendChild(prog);
 })();});}
A.katsync={open:open};
});
