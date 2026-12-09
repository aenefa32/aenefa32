/* AeneFlow - master.js: kelola pelanggan & produk (cari, tambah, ubah, aktif/nonaktif, riwayat invoice). */
(window.AeneModules=window.AeneModules||[]).push(function(A){'use strict';
const h=A.h,ui=A.ui,rp=A.rp,fdate=A.fdate,S=A.S,api=A.api;
const PILL={Paid:'p-paid','Partially Paid':'p-part',Unpaid:'p-unpaid',Overdue:'p-over',Draft:'p-draft',Cancelled:'p-cancel'};
const hit=(q,arr)=>{q=q.trim().toLowerCase();return!q||arr.some(x=>String(x||'').toLowerCase().indexOf(q)>=0);};
const act=x=>x.is_active===true||String(x.is_active).toUpperCase()==='TRUE';

// ---------- form pelanggan (dipakai juga oleh editor invoice) ----------
A.custForm=function(b,cur,done){cur=cur||{};const err=h('div');b.appendChild(err);
 const f={name:ui.text({value:cur.name||'',maxlength:'100','aria-label':'Nama',id:'c-name'}),address:ui.area(cur.address||'',{rows:'3',maxlength:'300','aria-label':'Alamat',id:'c-addr'}),whatsapp:ui.text({value:cur.whatsapp||'',inputmode:'tel',maxlength:'30','aria-label':'No. WhatsApp',id:'c-wa'})};
 [['Nama *','name'],['Alamat','address'],['No. WhatsApp','whatsapp']].forEach(x=>b.appendChild(ui.field(x[0],f[x[1]])));
 const go=h('button',{class:'btn pri',type:'button',id:'c-save'},'Simpan');
 go.addEventListener('click',()=>{const v={};Object.keys(f).forEach(k=>{v[k]=f[k].value.trim();});if(!v.name){ui.banner(b,'Nama wajib diisi.');return;}
  ui.run(go,async()=>{if(cur.customer_id)v.customer_id=cur.customer_id;const r=await api('customers.save',v);await done(Object.assign({},cur,v,{customer_id:r.id,is_active:true}));},m=>ui.banner(b,m));});
 b.appendChild(h('div',{class:'btnrow'},go));};

async function vCust(el,my){
 const q=h('input',{class:'search',type:'search',placeholder:'Cari nama, instansi, atau WhatsApp','aria-label':'Cari pelanggan'}),list=h('div');
 el.appendChild(h('div',{class:'row'},h('b',null,'Pelanggan'),h('button',{class:'btn pri',type:'button',id:'c-new',onclick:()=>ui.sheet('Pelanggan baru',(b,close)=>A.custForm(b,null,async()=>{close();A.toast('Pelanggan disimpan');A.render();}))},'+ Pelanggan')));
 el.appendChild(q);el.appendChild(list);A.skel(list);
 const all=await api('customers.list',{all:true});if(my!==S.seq)return;
 function paint(){list.textContent='';const rows=all.filter(c=>hit(q.value,[c.name,c.organization,c.whatsapp,c.email]));
  if(!rows.length){list.appendChild(A.empty(all.length?'Tidak ditemukan':'Belum ada pelanggan',all.length?'Coba kata kunci lain.':'Tekan “+ Pelanggan” untuk menambah.'));return;}
  rows.slice(0,300).forEach(x=>list.appendChild(h('a',{class:'item lnk'+(act(x)?'':' off'),href:'#/customer?id='+encodeURIComponent(x.customer_id)},h('div',{class:'row'},h('b',null,x.name),act(x)?null:h('span',{class:'pill p-cancel'},'Nonaktif')),h('div',{class:'sub'},[x.organization,x.whatsapp].filter(Boolean).join(' · ')))));}
 q.addEventListener('input',paint);paint();}

async function vCustDetail(el,my){const id=A.param('id');A.skel(el);
 const [all,inv]=await Promise.all([api('customers.list',{all:true}),api('invoices.list')]);if(my!==S.seq)return;el.textContent='';
 const c=all.find(x=>x.customer_id===id);if(!c){el.appendChild(A.empty('Pelanggan tidak ditemukan',''));return;}
 const mine=inv.filter(i=>i.customer_id===id).sort((a,b)=>String(b.issue_date).localeCompare(String(a.issue_date)));
 const open=mine.filter(i=>i.state==='Issued').reduce((n,i)=>n+i.balance,0);
 el.appendChild(h('div',{class:'hero'},h('div',{class:'big',id:'cd-name'},c.name),h('div',{class:'sub'},[c.organization,c.whatsapp,c.email].filter(Boolean).join(' · ')),c.address?h('div',{class:'sub'},c.address+(c.city?', '+c.city:'')):null,act(c)?null:h('span',{class:'pill p-cancel'},'Nonaktif')));
 el.appendChild(h('div',{class:'kpis two'},h('div',{class:'kpi'},h('span',{class:'sub'},'Invoice'),h('b',null,mine.length)),h('div',{class:'kpi'},h('span',{class:'sub'},'Piutang'),h('b',null,rp(open)))));
 const eb=h('div',{id:'cd-err'}),bar=h('div',{class:'btnrow wrapb'});el.appendChild(eb);
 bar.appendChild(h('a',{class:'btn pri',href:'#/invoice-edit?cust='+encodeURIComponent(id),id:'cd-inv'},'Buat invoice'));
 bar.appendChild(h('button',{class:'btn',type:'button',id:'cd-edit',onclick:()=>ui.sheet('Ubah pelanggan',(b,close)=>A.custForm(b,c,async()=>{close();A.toast('Perubahan disimpan');A.render();}))},'Ubah'));
 if(!act(c))bar.appendChild(h('button',{class:'btn',type:'button',id:'cd-toggle',onclick:e=>ui.run(e.currentTarget,async()=>{await api('customers.set_active',{customer_id:id,active:true});A.render();})},'Aktifkan kembali'));
 bar.appendChild(h('button',{class:'btn danger',type:'button',id:'cd-del',onclick:async e=>{const btn=e.currentTarget,n=mine.length;
  const r=await ui.confirm({title:'Hapus pelanggan?',message:c.name+' akan dihapus PERMANEN dari daftar pelanggan. '+(n?n+' invoice miliknya tetap ada dan isinya tidak berubah (nama, WhatsApp, dan alamat di invoice tetap), hanya tidak lagi tertaut ke daftar pelanggan. ':'Pelanggan ini belum punya invoice. ')+'Penghapusan tidak bisa dibatalkan dari aplikasi.',danger:true,okText:'Hapus Pelanggan',cancelText:'Kembali'});if(!r)return;
  ui.run(btn,async()=>{await api('customers.delete',{customer_id:id});A.toast('Pelanggan dihapus');location.hash='#/customers';},m=>ui.banner(eb,m));}},'Hapus pelanggan'));
 el.appendChild(bar);if(c.notes)el.appendChild(h('div',{class:'card'},h('div',{class:'sub'},'Catatan'),h('div',{class:'pre'},c.notes)));
 el.appendChild(h('h2',{class:'sec'},'Riwayat invoice'));
 if(!mine.length)el.appendChild(h('p',{class:'sub'},'Belum ada invoice untuk pelanggan ini.'));
 mine.forEach(x=>el.appendChild(h('a',{class:'item lnk',href:'#/invoice?id='+encodeURIComponent(x.invoice_id)},h('div',{class:'row'},h('div',null,h('b',null,x.invoice_number),h('div',{class:'sub'},fdate(x.issue_date))),h('b',null,rp(x.grand_total))),(()=>{const ps=A.payStatus(x.payment_status,x.grand_total,x.balance),pp=A.PILL[ps]||['p-draft',ps];return h('span',{class:'pill '+pp[0],style:'margin-top:6px'},pp[1]);})())));}

// ---------- kategori produk (Versi 18) ----------
// Daftar kategori disimpan di pengaturan (product_categories). Kategori lama yang pernah diketik di produk otomatis ikut muncul (tanpa mengubah data).
function catList(prods){let l=[];try{l=JSON.parse((S.boot.settings||{}).product_categories||'[]');}catch(e){l=[];}if(!Array.isArray(l))l=[];const seen={};
 l=l.filter(c=>c&&c.name&&!seen[String(c.name).toLowerCase()]&&(seen[String(c.name).toLowerCase()]=1)).map(c=>({name:String(c.name),active:c.active!==false}));
 (prods||[]).forEach(p=>{const n=String(p.category||'').trim(),k=n.toLowerCase();if(n&&!seen[k]){seen[k]=1;l.push({name:n,active:true});}});return l;}
async function saveCats(list){const r=await api('settings.save',{settings:{product_categories:list.map(c=>({name:c.name,active:c.active}))}});S.boot.settings=r.settings;}
function catName(v){const n=String(v||'').trim();if(!n)throw new Error('Nama kategori wajib diisi.');if(n.length>50)throw new Error('Nama kategori terlalu panjang (maks 50 karakter).');return n;}
function catSheet(prods,after){ui.sheet('Kategori produk',(b,close)=>{const errBox=h('div'),box=h('div');b.appendChild(errBox);b.appendChild(box);
 function paint(){box.textContent='';const cl=catList(prods),cnt=k=>prods.filter(p=>String(p.category||'').trim().toLowerCase()===k.toLowerCase()).length;
  if(!cl.length)box.appendChild(h('p',{class:'sub'},'Belum ada kategori. Tambahkan di bawah.'));
  cl.forEach(c=>{const row=h('div',{class:'item'+(c.active?'':' off'),'data-cat':c.name}),show=()=>{row.textContent='';
    row.appendChild(h('div',{class:'row'},h('b',null,c.name),h('span',{class:'sub'},cnt(c.name)+' produk'+(c.active?'':' · nonaktif'))));
    row.appendChild(h('div',{class:'btnrow'},h('button',{class:'linkbtn','data-ren':c.name,type:'button',onclick:edit},'Ganti nama'),
     h('button',{class:'linkbtn','data-off':c.name,type:'button',onclick:async e=>{ui.run(e.currentTarget,async()=>{await saveCats(cl.map(x=>x.name===c.name?{name:x.name,active:!x.active}:x));after();paint();},m=>ui.banner(errBox,m));}},c.active?'Nonaktifkan':'Aktifkan')));},
   edit=()=>{row.textContent='';const inp=ui.text({value:c.name,maxlength:'50','aria-label':'Nama kategori baru',class:'cat-in'});const ok=h('button',{class:'btn pri','data-ren-ok':c.name,type:'button'},'Simpan nama');
    ok.addEventListener('click',()=>ui.run(ok,async()=>{const to=catName(inp.value);if(to!==c.name){const r=await api('products.category_rename',{from:c.name,to:to});S.boot.settings=Object.assign({},S.boot.settings,{product_categories:JSON.stringify(r.categories)});prods.forEach(p=>{if(String(p.category||'').trim().toLowerCase()===c.name.toLowerCase())p.category=to;});after();A.toast(r.updated+' produk ikut diperbarui');}paint();},m=>ui.banner(errBox,m)));
    row.appendChild(ui.field('Ganti nama kategori',inp,'Semua produk di kategori ini ikut berganti nama.'));row.appendChild(h('div',{class:'btnrow'},ok,h('button',{class:'btn',type:'button',onclick:show},'Batal')));try{inp.focus();inp.select();}catch(x){}};
   show();box.appendChild(row);});
  const ni=ui.text({maxlength:'50','aria-label':'Kategori baru',placeholder:'Nama kategori baru',id:'cat-new'}),add=h('button',{class:'btn pri',type:'button',id:'cat-add'},'Tambah kategori');
  add.addEventListener('click',()=>ui.run(add,async()=>{const n=catName(ni.value);if(cl.some(c=>c.name.toLowerCase()===n.toLowerCase()))throw new Error('Kategori "'+n+'" sudah ada.');await saveCats(cl.concat([{name:n,active:true}]));after();paint();},m=>ui.banner(errBox,m)));
  box.appendChild(h('div',{class:'card',style:'margin-top:12px'},ui.field('Tambah kategori',ni),h('div',{class:'btnrow'},add)));}
 paint();},after);}

// ---------- produk ----------
function prodForm(b,cur,done,prods){cur=cur||{};prods=prods||[];const err=h('div');b.appendChild(err);
 const f={name:ui.text({value:cur.name||'',maxlength:'150','aria-label':'Nama produk',id:'p-name'}),unit:ui.text({value:cur.unit||'pcs',maxlength:'20','aria-label':'Satuan'}),description:ui.area(cur.description||'',{rows:'2',maxlength:'500','aria-label':'Deskripsi'})};
 let cl=catList(prods);const sel=h('select',{'aria-label':'Kategori',id:'p-cat'}),newBox=h('div',{hidden:true,id:'p-newbox',class:'card'});
 const fill=val=>{sel.textContent='';sel.appendChild(h('option',{value:''},'Tanpa kategori'));cl.filter(c=>c.active||c.name.toLowerCase()===String(val||'').toLowerCase()).forEach(c=>sel.appendChild(h('option',{value:c.name},c.name+(c.active?'':' (nonaktif)'))));sel.appendChild(h('option',{value:'__new'},'＋ Tambah kategori baru…'));sel.value=[].some.call(sel.options,o=>o.value===val)?val:'';};
 fill(cur.category||'');
 const ni=ui.text({maxlength:'50','aria-label':'Nama kategori baru',id:'p-newcat',placeholder:'mis. Pouch'}),ok=h('button',{class:'btn pri',type:'button',id:'p-newok'},'Simpan kategori'),no=h('button',{class:'btn',type:'button',id:'p-newno'},'Batal');
 const prev={v:sel.value};
 sel.addEventListener('change',()=>{if(sel.value==='__new'){newBox.hidden=false;ni.value='';try{ni.focus();}catch(e){}}else{newBox.hidden=true;prev.v=sel.value;}});
 no.addEventListener('click',()=>{newBox.hidden=true;fill(prev.v);});
 ok.addEventListener('click',()=>ui.run(ok,async()=>{const n=catName(ni.value),ex=cl.find(c=>c.name.toLowerCase()===n.toLowerCase());if(ex){if(!ex.active)throw new Error('Kategori "'+n+'" ada tetapi nonaktif. Aktifkan di Kelola kategori.');newBox.hidden=true;prev.v=ex.name;fill(ex.name);return;}
  await saveCats(cl.concat([{name:n,active:true}]));cl=catList(prods.concat([{category:n}]));newBox.hidden=true;prev.v=n;fill(n);ui.banner(err,'');},m=>ui.banner(err,m)));
 newBox.appendChild(ui.field('Nama kategori baru',ni,'Disimpan ke daftar kategori dan langsung dipilih untuk produk ini.'));newBox.appendChild(h('div',{class:'btnrow'},no,ok));
 const sp=ui.money(Number(cur.sell_price)||0,null,{'aria-label':'Harga jual',id:'p-sell'}),cp=ui.money(0,null,{'aria-label':'Harga modal',id:'p-cost',placeholder:'kosong = belum diketahui'});cp.value=(cur.cost_price===''||cur.cost_price==null)?'':ui.fmt(Number(cur.cost_price));
 b.appendChild(ui.field('Nama produk *',f.name));b.appendChild(ui.field('Kategori',sel));b.appendChild(newBox);b.appendChild(h('div',{class:'grid2'},ui.field('Harga jual (Rp) *',sp),ui.field('Satuan',f.unit)));
 b.appendChild(ui.field('Harga modal (Rp, opsional)',cp,'Kosong = belum diketahui (item ini tidak ikut hitungan laba). 0 = memang tanpa modal.'));b.appendChild(ui.field('Deskripsi',f.description));
 const phf=A.photos?A.photos.field(cur):null;if(phf)b.appendChild(phf.el);
 let sellCb=null;const rcf=A.stock?A.stock.recipeField(cur,{getSell:()=>ui.num(sp.value),setCost:n=>{cp.value=ui.fmt(n);},onSell:f=>{sellCb=f;}}):null;if(rcf){b.appendChild(rcf.el);sp.addEventListener('input',()=>{if(sellCb)sellCb();});}
 const go=h('button',{class:'btn pri',type:'button',id:'p-save'},'Simpan');
 go.addEventListener('click',()=>{if(sel.value==='__new'){ui.banner(b,'Simpan atau batalkan kategori baru dulu.');return;}
  const v={name:f.name.value.trim(),category:sel.value,unit:f.unit.value.trim()||'pcs',description:f.description.value.trim(),sell_price:ui.num(sp.value),cost_price:cp.value.trim()===''?'':ui.num(cp.value)};
  if(!v.name){ui.banner(b,'Nama produk wajib diisi.');return;}if(cur.product_id)v.product_id=cur.product_id;
  ui.run(go,async()=>{const r=await api('products.save',v);if(!cur.product_id&&r&&r.id){cur.product_id=r.id;cur.photo_file_id=cur.photo_file_id||'';}// bila foto gagal, coba simpan lagi tidak membuat produk ganda
   if(phf&&phf.changed()){try{await phf.apply(cur.product_id);}catch(e){throw new Error('Produk tersimpan, tetapi foto belum: '+e.message);}}
   if(rcf&&rcf.changed()){try{await rcf.apply(cur.product_id);}catch(e){throw new Error('Produk tersimpan, tetapi resep bahan belum: '+e.message);}}await done();},m=>ui.banner(b,m));});
 b.appendChild(h('div',{class:'btnrow'},go));}

let PCAT='*';// filter kategori di daftar produk ('*' = semua, '' = tanpa kategori)
async function vProd(el,my){
 const q=h('input',{class:'search',type:'search',placeholder:'Cari produk atau kategori','aria-label':'Cari produk'}),list=h('div'),chips=h('div',{class:'chips',role:'group','aria-label':'Kategori'});let all=[];
 el.appendChild(h('div',{class:'row',style:'flex-wrap:wrap;gap:8px'},h('b',{style:'flex:1 1 100%'},'Produk & katalog'),h('span',{style:'display:flex;gap:8px;flex-wrap:wrap;flex:1 1 100%'},h('button',{class:'btn',type:'button',id:'p-catalog',onclick:()=>A.catalog?A.catalog.open():A.toast('Katalog belum termuat.')},'Katalog'),h('button',{class:'btn',type:'button',id:'p-pricelist',onclick:()=>A.pricelist?A.pricelist.open(all):A.toast('Pricelist belum termuat.')},'Pricelist'),h('button',{class:'btn pri',type:'button',id:'p-new',onclick:()=>ui.sheet('Produk baru',(b,close)=>prodForm(b,null,async()=>{close();A.toast('Produk disimpan');A.render();},all))},'+ Produk'))));
 el.appendChild(h('div',{class:'sub',style:'margin:-4px 0 8px'},h('button',{class:'linkbtn',type:'button',id:'p-katsync',onclick:()=>A.katsync?A.katsync.open():A.toast('Cek katalog belum termuat.')},(function(){try{return localStorage.getItem('ae_katalog_url')?'Cek produk vs katalog online ›':'Hubungkan katalog online (produk baru otomatis masuk) ›';}catch(e){return 'Cek produk vs katalog online ›';}})())));
 el.appendChild(q);el.appendChild(chips);el.appendChild(list);A.skel(list);
 all=await api('products.list',{all:true});if(my!==S.seq)return;
 if(A.katsync&&A.katsync.autoAdd){A.katsync.afterAdd=()=>{api('products.list',{all:true}).then(r=>{if(my===S.seq){all=r;paintChips();paint();}});};A.katsync.autoAdd(all).then(n=>{if(n>0&&my===S.seq)api('products.list',{all:true}).then(r=>{all=r;paintChips();paint();A.toast(n+' produk baru dari katalog otomatis ditambahkan');});});}
 const same=(x,k)=>String(x.category||'').trim().toLowerCase()===String(k).toLowerCase();
 function paintChips(){chips.textContent='';const cl=catList(all).filter(c=>c.active&&all.some(x=>same(x,c.name))),none=all.some(x=>!String(x.category||'').trim());
  if(PCAT!=='*'&&PCAT!==''&&!cl.some(c=>c.name.toLowerCase()===PCAT.toLowerCase()))PCAT='*';if(PCAT===''&&!none)PCAT='*';
  const mk=(k,label,on)=>h('button',{class:'chip',type:'button','data-cat':k,'aria-pressed':String(on),onclick:()=>{PCAT=k;paintChips();paint();}},label);
  chips.appendChild(mk('*','Semua',PCAT==='*'));cl.forEach(c=>chips.appendChild(mk(c.name,c.name,PCAT.toLowerCase()===c.name.toLowerCase())));if(none)chips.appendChild(mk('','Tanpa kategori',PCAT===''));
  chips.appendChild(h('button',{class:'chip chip-manage',type:'button',id:'cat-manage',onclick:()=>catSheet(all,()=>{paintChips();paint();})},'Kelola kategori'));}
 function paint(){list.textContent='';const rows=all.filter(p=>hit(q.value,[p.name,p.category])&&(PCAT==='*'||(PCAT===''?!String(p.category||'').trim():same(p,PCAT))));
  if(!rows.length){list.appendChild(A.empty(all.length?'Tidak ditemukan':'Belum ada produk',all.length?'Coba kata kunci atau kategori lain.':'Tekan “+ Produk” untuk menambah.'));return;}
  rows.slice(0,300).forEach(x=>{const noCost=x.cost_price===''||x.cost_price==null;
   list.appendChild(h('div',{class:'item pitem'+(act(x)?'':' off')},x.photo_file_id&&A.photos?A.photos.thumb(x.photo_file_id,56):null,h('div',{class:'pbody'},h('div',{class:'row'},h('b',null,x.name),h('b',null,rp(x.sell_price))),h('div',{class:'sub'},[x.category,x.unit].filter(Boolean).join(' · ')),
    h('div',{class:'row',style:'margin-top:6px'},h('span',{class:'sub'},noCost?'Modal belum diisi':'Modal '+rp(x.cost_price)),act(x)?null:h('span',{class:'pill p-cancel'},'Nonaktif')),
    h('div',{class:'btnrow'},h('button',{class:'linkbtn','data-edit':x.product_id,type:'button',onclick:()=>ui.sheet('Ubah produk',(b,close)=>prodForm(b,x,async()=>{close();A.toast('Perubahan disimpan');A.render();},all))},'Ubah'),
     h('button',{class:'linkbtn','data-toggle':x.product_id,type:'button',onclick:async e=>{ui.run(e.currentTarget,async()=>{await api('products.set_active',{product_id:x.product_id,active:!act(x)});A.render();});}},act(x)?'Nonaktifkan':'Aktifkan')))));});}
 q.addEventListener('input',paint);paintChips();paint();}

A.ROUTES.customers={t:'Customers',nav:'more',back:'more',v:vCust};
A.ROUTES.customer={t:'Pelanggan',nav:'more',back:'customers',v:vCustDetail};
A.ROUTES.products={t:'Products & Catalog',nav:'more',back:'more',v:vProd};
});
