/* AeneFlow - stock.js (Versi 21): menu Stok Bahan, resep bahan per produk, dan isian "Tambah ke stok" di form Pengeluaran. Hanya pemilik.
   Stok bertambah dari pengeluaran dan berkurang otomatis saat pesanan Dalam Produksi (dihitung server). Semua teks lewat textContent. */
(window.AeneModules=window.AeneModules||[]).push(function(A){'use strict';
const h=A.h,ui=A.ui,S=A.S,api=A.api;
const UNITS=['m','pcs','cm','kg','roll','lembar'];
const isOwner=()=>!!(S.boot&&S.boot.user&&S.boot.user.role==='owner');
const r6=n=>Math.round(Number(n)*1e6)/1e6;
const fq=n=>{const v=Math.round(Number(n||0)*1000)/1000;return v.toLocaleString('id-ID',{maximumFractionDigits:3});};
// resep disimpan dalam satuan bahan. Bahan dalam meter diisi dalam cm (lebih mudah: 5,25 cm), lalu dibagi 100.
const toInput=(unit,q)=>unit==='m'?r6(q*100):q,fromInput=(unit,q)=>unit==='m'?r6(q/100):q,inUnit=u=>u==='m'?'cm':u;
const dnum=v=>ui.num(v,true);
async function mats(){try{const r=await api('stock.list',{});return r&&r.ready?r.materials:[];}catch(e){return[];}}
function sheetMat(m,done){ui.sheet(m.name,(b,close)=>{const err=h('div');b.appendChild(err);
 b.appendChild(h('div',{class:'row'},h('span',{class:'sub'},'Stok sekarang'),h('b',{id:'sm-stock',class:m.stock<0?'cf-out':''},fq(m.stock)+' '+m.unit)));
 const q=ui.text({id:'sm-qty',inputmode:'decimal','aria-label':'Stok sebenarnya',placeholder:'mis. 12,5'}),nt=ui.text({id:'sm-note',maxlength:'200','aria-label':'Catatan',placeholder:'mis. hitung ulang di rak (boleh kosong)'});
 b.appendChild(ui.field('Koreksi stok: isi jumlah sebenarnya ('+m.unit+')',q,'Selisihnya dicatat di riwayat.'));b.appendChild(ui.field('Catatan',nt));
 const go=h('button',{class:'btn pri',type:'button',id:'sm-go'},'Simpan koreksi');
 go.addEventListener('click',()=>{if(q.value.trim()===''){ui.banner(err,'Isi jumlah stok yang sebenarnya.');return;}ui.run(go,async()=>{await api('stock.adjust',{material_id:m.material_id,mode:'set',qty:dnum(q.value),note:nt.value.trim()});close();A.toast('Stok dikoreksi');done();},x=>ui.banner(err,x));});
 b.appendChild(go);
 const nm=ui.text({id:'sm-name',value:m.name,maxlength:'80','aria-label':'Nama bahan'}),pc=ui.money(Number(m.price)||0,null,{id:'sm-price','aria-label':'Harga per satuan'}),mn=ui.text({id:'sm-min',value:m.min_stock?String(m.min_stock):'',inputmode:'decimal','aria-label':'Batas minimum'});
 b.appendChild(h('h2',{class:'sec'},'Ubah bahan'));b.appendChild(ui.field('Nama',nm));b.appendChild(ui.field('Harga per satuan (Rp per '+m.unit+')',pc,'Terisi otomatis dari pembelian terakhir (pengeluaran dengan stok). Bisa kamu ubah.'));b.appendChild(ui.field('Batas menipis ('+m.unit+')',mn,'Stok di bawah angka ini ditandai menipis. Kosong = tidak ditandai.'));
 const sv=h('button',{class:'btn',type:'button',id:'sm-save'},'Simpan perubahan');sv.addEventListener('click',()=>ui.run(sv,async()=>{await api('stock.save',{material_id:m.material_id,name:nm.value.trim(),unit:m.unit,price:pc.value.trim()===''?0:ui.num(pc.value),min_stock:mn.value.trim()===''?0:dnum(mn.value)});close();A.toast('Tersimpan');done();},x=>ui.banner(err,x)));
 const off=h('button',{class:'btn',type:'button',id:'sm-off'},'Nonaktifkan bahan');off.addEventListener('click',()=>ui.run(off,async()=>{await api('stock.set_active',{material_id:m.material_id,active:false});close();A.toast('Bahan dinonaktifkan');done();},x=>ui.banner(err,x)));
 b.appendChild(h('div',{class:'btnrow'},sv,off));
 const hist=h('div',{id:'sm-hist'},h('p',{class:'sub'},'Memuat riwayat...'));b.appendChild(h('h2',{class:'sec'},'Riwayat'));b.appendChild(hist);
 api('stock.moves_list',{material_id:m.material_id}).then(r=>{hist.textContent='';if(!r.moves.length){hist.appendChild(h('p',{class:'sub'},'Belum ada riwayat.'));return;}
  r.moves.forEach(x=>hist.appendChild(h('div',{class:'mini'},h('span',null,(x.at||'').slice(0,10)+' · '+(x.note||x.kind)),h('span',{class:x.qty<0?'cf-out':'cf-in'},(x.qty>0?'+':'')+fq(x.qty)+' '+r.material.unit))));}).catch(()=>{hist.textContent='Riwayat tidak bisa dimuat.';});});}
function addMat(done){ui.sheet('Tambah bahan',(b,close)=>{const err=h('div');b.appendChild(err);
 const nm=ui.text({id:'am-name',maxlength:'80','aria-label':'Nama bahan',placeholder:'mis. Kanvas'}),un=ui.select(UNITS.map(u=>[u,u]),'m',{id:'am-unit','aria-label':'Satuan'}),op=ui.text({id:'am-open',inputmode:'decimal','aria-label':'Stok awal',placeholder:'mis. 64'}),mn=ui.text({id:'am-min',inputmode:'decimal','aria-label':'Batas menipis',placeholder:'boleh kosong'});
 b.appendChild(ui.field('Nama bahan *',nm));b.appendChild(h('div',{class:'grid2'},ui.field('Satuan',un),ui.field('Stok awal',op)));b.appendChild(ui.field('Batas menipis (opsional)',mn));
 const go=h('button',{class:'btn pri',type:'button',id:'am-save'},'Simpan');go.addEventListener('click',()=>{if(!nm.value.trim()){ui.banner(err,'Nama bahan wajib diisi.');return;}
  ui.run(go,async()=>{await api('stock.save',{name:nm.value.trim(),unit:un.value,opening_qty:op.value.trim()===''?0:dnum(op.value),min_stock:mn.value.trim()===''?0:dnum(mn.value)});close();A.toast('Bahan ditambahkan');done();},x=>ui.banner(err,x));});
 b.appendChild(go);});}
async function vStock(el,my){
 if(!isOwner())return el.appendChild(h('div',{class:'card'},h('p',{class:'sub'},'Stok bahan hanya untuk pemilik.')));
 const box=h('div');el.appendChild(h('button',{class:'btn pri',type:'button',id:'st-add',style:'width:100%;margin:0 0 8px'},'+ Tambah bahan'));el.appendChild(box);box.appendChild(h('div',{class:'skel'}));
 let r;try{r=await api('stock.list',{});}catch(e){if(my!==S.seq)return;box.textContent='';box.appendChild(h('div',{class:'banner',role:'alert'},e.message));return;}
 if(my!==S.seq)return;box.textContent='';const reload=()=>A.render();document.getElementById('st-add').addEventListener('click',()=>addMat(reload));
 if(!r.materials.length){box.appendChild(h('div',{class:'card',id:'st-empty'},h('p',{class:'sub'},'Belum ada bahan. Ketuk "+ Tambah bahan", isi stok awal, lalu atur resep pemakaian di Products & Catalog (ubah produk, bagian "Resep bahan").')));return;}
 const low=x=>x.stock<0||(x.min_stock>0&&x.stock<=x.min_stock);
 r.materials.slice().sort((a,b)=>(low(b)?1:0)-(low(a)?1:0)).forEach(x=>{
  const it=h('button',{type:'button',class:'item stk'+(low(x)?' low':''),'data-mat':x.material_id,onclick:()=>sheetMat(x,reload)},
   h('div',{class:'row'},h('b',null,x.name),h('b',{class:x.stock<0?'cf-out':''},fq(x.stock)+' '+x.unit)),
   h('div',{class:'row'},h('span',{class:'sub'},x.last_in?'Terakhir beli '+x.last_in:'Belum ada pembelian'),low(x)?h('span',{class:'pill p-over'},x.stock<0?'Minus':'Menipis'):null));
  box.appendChild(it);});
 box.appendChild(h('p',{class:'sub'},'Stok berkurang otomatis saat pesanan masuk Dalam Produksi (sesuai resep produk), dan kembali bila status dimundurkan atau invoice dibatalkan. Bertambah lewat isian "Tambah ke stok" saat mencatat pengeluaran.'));}
A.ROUTES.stock={t:'Stok Bahan',nav:'more',back:'more',v:vStock};
// ---------- resep + HPP di form produk ----------
const rpf=n=>'Rp '+Math.round(Number(n)||0).toLocaleString('id-ID');
// hitung HPP per 1 pcs: bahan (jumlah x harga per satuan; bahan tanpa harga tidak dihitung) + biaya lain
function calcHpp(lines,extras){let mat=0,noPrice=[];lines.forEach(l=>{if(l.price>0)mat+=l.qty*l.price;else noPrice.push(l.name);});const ex=extras.reduce((t,x)=>t+(Number(x.amount)||0),0);return{mat:mat,extra:ex,total:Math.round(mat+ex),noPrice:noPrice};}
function recipeField(cur,ctx){if(!isOwner())return null;ctx=ctx||{};const root=h('div',{class:'card',id:'rc-box'}),list=h('div',{id:'rc-list'}),xl=h('div',{id:'rc-xlist'}),sum=h('div',{class:'hpp',id:'rc-sum'});let M=[],rows=[],xrows=[],touched=false,ready=false;
 let orig=[],ox=[];try{orig=cur&&cur.recipe_json?JSON.parse(cur.recipe_json):[];}catch(e){}try{ox=cur&&cur.extra_costs_json?JSON.parse(cur.extra_costs_json):[];}catch(e){}
 root.appendChild(h('b',null,'Resep bahan & HPP (per 1 pcs)'));root.appendChild(h('p',{class:'sub'},'Stok berkurang sebanyak ini tiap pesanan produk ini masuk Dalam Produksi. Bahan dalam meter diisi dalam cm.'));root.appendChild(list);
 const add=h('button',{class:'btn',type:'button',id:'rc-add'},'+ Tambah bahan');root.appendChild(add);
 root.appendChild(h('b',{style:'display:block;margin-top:12px'},'Biaya lain per 1 pcs'));root.appendChild(h('p',{class:'sub'},'Cetak, jahit, ongkir, dan lainnya (Rp). Tidak mengurangi stok.'));root.appendChild(xl);
 const addx=h('button',{class:'btn',type:'button',id:'rc-addx'},'+ Tambah biaya lain');root.appendChild(addx);root.appendChild(sum);
 const lines=()=>rows.map(x=>{const m=M.find(k=>k.material_id===x.sel.value),q=dnum(x.qi.value);return m&&q>0?{material_id:m.material_id,name:m.name,price:m.price,qty:fromInput(m.unit,q)}:null;}).filter(Boolean);
 const extras=()=>xrows.map(x=>({name:x.nm.value.trim(),amount:ui.num(x.am.value)})).filter(x=>x.name&&x.amount>=0&&(x.name||x.amount));
 function redraw(){rows.forEach(x=>{const m=M.find(k=>k.material_id===x.sel.value),q=dnum(x.qi.value);x.un.textContent=m?inUnit(m.unit):'';x.cost.textContent=m&&q>0?(m.price>0?rpf(fromInput(m.unit,q)*m.price):'belum ada harga'):'';});
  const L=lines(),E=extras(),r=calcHpp(L,E);sum.textContent='';if(!L.length&&!E.length)return;
  const sell=ctx.getSell?ctx.getSell():0;sum.appendChild(h('div',{class:'row'},h('span',null,'HPP per pcs'),h('b',{id:'rc-hpp'},rpf(r.total))));
  if(sell>0)sum.appendChild(h('div',{class:'row'},h('span',null,'Laba per pcs'),h('b',{id:'rc-laba',class:sell-r.total<0?'cf-out':'cf-in'},rpf(sell-r.total)+' ('+Math.round((sell-r.total)/sell*100)+'%)')));
  if(r.noPrice.length)sum.appendChild(h('p',{class:'sub',id:'rc-np'},'Belum ada harga, tidak dihitung: '+r.noPrice.join(', ')+'.'));
  if(ctx.setCost)sum.appendChild(h('button',{class:'btn',type:'button',id:'rc-use',onclick:()=>{ctx.setCost(r.total);A.toast('Harga modal diisi '+rpf(r.total)+'. Ketuk Simpan untuk menyimpan.');}},'Pakai sebagai Harga modal'));}
 function addRow(mid,q){const sel=h('select',{'aria-label':'Bahan'}),qi=ui.text({inputmode:'decimal','aria-label':'Pemakaian'}),un=h('span',{class:'sub'}),cost=h('span',{class:'sub rc-cost'}),row=h('div',{class:'rc-row'});
  sel.appendChild(h('option',{value:''},'Pilih bahan'));M.forEach(m=>sel.appendChild(h('option',{value:m.material_id},m.name)));
  sel.addEventListener('change',()=>{touched=true;redraw();});qi.addEventListener('input',()=>{touched=true;redraw();});
  if(mid){sel.value=mid;const m=M.find(x=>x.material_id===mid);if(m&&q!==undefined)qi.value=String(toInput(m.unit,q)).replace('.',',');}
  const rm=h('button',{class:'btn',type:'button','aria-label':'Hapus baris',onclick:()=>{touched=true;rows=rows.filter(x=>x.row!==row);row.remove();redraw();}},'×');
  row.appendChild(sel);row.appendChild(h('div',{class:'row rc-in'},qi,un,cost,rm));list.appendChild(row);rows.push({row:row,sel:sel,qi:qi,un:un,cost:cost});redraw();}
 function addX(name,amount){const nm=ui.text({maxlength:'40','aria-label':'Nama biaya',placeholder:'mis. Jahit'}),am=ui.money(0,null,{'aria-label':'Nominal biaya (Rp)',placeholder:'Rp'}),row=h('div',{class:'rc-row'});
  if(name!==undefined){nm.value=name;am.value=ui.fmt(amount);}
  nm.addEventListener('input',()=>{touched=true;redraw();});am.addEventListener('input',()=>{touched=true;redraw();});
  const rm=h('button',{class:'btn',type:'button','aria-label':'Hapus biaya',onclick:()=>{touched=true;xrows=xrows.filter(x=>x.row!==row);row.remove();redraw();}},'×');
  row.appendChild(nm);row.appendChild(h('div',{class:'row rc-in'},am,rm));xl.appendChild(row);xrows.push({row:row,nm:nm,am:am});redraw();}
 add.addEventListener('click',()=>{if(!M.length){list.appendChild(h('p',{class:'sub'},'Belum ada bahan. Tambahkan dulu di More > Stok Bahan.'));return;}touched=true;addRow();});
 addx.addEventListener('click',()=>{touched=true;addX();});
 if(ctx.onSell)ctx.onSell(redraw);
 mats().then(m=>{M=m;ready=true;if(!M.length&&!orig.length)root.appendChild(h('p',{class:'sub'},'Belum ada bahan. Tambahkan dulu di More > Stok Bahan.'));orig.forEach(c=>{if(M.some(x=>x.material_id===c.material_id))addRow(c.material_id,c.qty);});redraw();});
 ox.forEach(x=>addX(x.name,x.amount));
 return{el:root,changed:()=>ready&&touched,apply:async pid=>{await api('products.recipe_set',{product_id:pid,recipe:lines().map(l=>({material_id:l.material_id,qty:l.qty})),extra_costs:extras()});}};}
// ---------- isian stok di form pengeluaran ----------
function cashField(getAmt){if(!isOwner())return null;const root=h('div',{class:'card',id:'sk-box',hidden:true});let M=[];
 const sel=h('select',{id:'sk-mat','aria-label':'Bahan'}),qi=ui.text({id:'sk-qty',inputmode:'decimal','aria-label':'Jumlah',placeholder:'mis. 64'}),un=h('span',{class:'sub',id:'sk-unit'}),hint=h('p',{class:'sub',id:'sk-hint'});
 const upd=()=>{const m=M.find(x=>x.material_id===sel.value);un.textContent=m?m.unit:'';const q=dnum(qi.value),a=getAmt?getAmt():0;hint.textContent=m&&q>0&&a>0?'Harga per satuan '+m.name+' jadi '+rpf(a/q)+' per '+m.unit+' (dari pengeluaran ini).':'';};
 sel.addEventListener('change',upd);qi.addEventListener('input',upd);
 root.appendChild(h('b',null,'Tambah ke stok bahan (opsional)'));root.appendChild(ui.field('Bahan',sel));root.appendChild(ui.field('Jumlah dibeli',h('div',{class:'row'},qi,un)));root.appendChild(hint);
 mats().then(m=>{M=m;if(!M.length)return;sel.appendChild(h('option',{value:''},'Tidak ditambahkan ke stok'));M.forEach(x=>sel.appendChild(h('option',{value:x.material_id},x.name)));root.hidden=false;});
 return{el:root,get:()=>{const q=dnum(qi.value);return sel.value&&q>0?{material_id:sel.value,qty:q}:null;},partial:()=>!!sel.value!==(dnum(qi.value)>0)};}
A.stock={recipeField:recipeField,cashField:cashField};
});
