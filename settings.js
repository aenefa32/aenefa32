/* AeneFlow - settings.js: profil usaha, rekening bank (maks 5), jatuh tempo & PPN default, syarat, template WhatsApp. Hanya pemilik yang bisa menyimpan. */
(window.AeneModules=window.AeneModules||[]).push(function(A){'use strict';
const h=A.h,ui=A.ui,S=A.S,api=A.api;
const DEF_WA='Halo {nama}, berikut invoice {nomor} dari {bisnis}. Total {total}, sisa tagihan {sisa}. Terima kasih 🙏';
A.waDefault=DEF_WA;
function banks(s){try{const a=JSON.parse(s.bank_accounts||'[]');return Array.isArray(a)?a:[];}catch(e){return[];}}
// ---- logo usaha: dikecilkan DI PERANGKAT (canvas) sampai <= 40.000 karakter (batas backend 45.000), PNG dulu, lalu JPEG berlatar putih ----
const LOGO_MAX=40000,LOGO_RE=/^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/]+={0,2}$/;
// Tanda tangan: spasi putih di tepi dipotong, lebar maks. 520 px, PNG; diperkecil bertahap sampai muat di satu sel pengaturan (<= 40.000 karakter)
function fitSig(file){return new Promise((res,rej)=>{
 if(!file||!/^image\/(png|jpeg)$/.test(file.type))return rej(new Error('Tanda tangan harus berupa gambar PNG atau JPEG.'));
 if(file.size>8*1024*1024)return rej(new Error('Gambar terlalu besar (maks. 8 MB).'));
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{URL.revokeObjectURL(url);try{if(!img.width||!img.height)throw 0;
  const w0=img.width,h0=img.height,c0=document.createElement('canvas');c0.width=w0;c0.height=h0;const x0=c0.getContext('2d');x0.drawImage(img,0,0);const px=x0.getImageData(0,0,w0,h0).data;let x1=w0,y1=h0,x2=-1,y2=-1;
  for(let y=0;y<h0;y++)for(let x=0;x<w0;x++){const i=(y*w0+x)*4;if(px[i+3]>20&&(px[i]<235||px[i+1]<235||px[i+2]<235)){if(x<x1)x1=x;if(x>x2)x2=x;if(y<y1)y1=y;if(y>y2)y2=y;}}
  if(x2<0)throw new Error('Tanda tangan tidak terlihat di gambar ini.');const pad=Math.round(Math.max(x2-x1,y2-y1)*.02)+2;x1=Math.max(0,x1-pad);y1=Math.max(0,y1-pad);x2=Math.min(w0-1,x2+pad);y2=Math.min(h0-1,y2+pad);
  const cw=x2-x1+1,ch=y2-y1+1;
  for(const mw of [520,420,340,260,200]){const sc=Math.min(1,mw/cw),w=Math.max(1,Math.round(cw*sc)),hh=Math.max(1,Math.round(ch*sc));const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');x.drawImage(c0,x1,y1,cw,ch,0,0,w,hh);const d=c.toDataURL('image/png');if(d.length<=LOGO_MAX&&LOGO_RE.test(d))return res(d);}
  rej(new Error('Tanda tangan terlalu rumit untuk dikecilkan. Coba gambar yang lebih sederhana.'));}catch(e){rej(new Error(e&&e.message&&e.message.length>1?e.message:'Gambar tidak bisa diproses.'));}};
 img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Gambar tidak bisa dibaca.'));};img.src=url;});}
function fitLogo(file){return new Promise((res,rej)=>{
 if(!file||!/^image\/(png|jpeg)$/.test(file.type))return rej(new Error('Logo harus berupa gambar PNG atau JPEG.'));
 if(file.size>8*1024*1024)return rej(new Error('Gambar terlalu besar (maks. 8 MB).'));
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{URL.revokeObjectURL(url);try{if(!img.width||!img.height)throw 0;
  for(const side of [256,200,160,128,96]){const sc=Math.min(1,side/Math.max(img.width,img.height)),w=Math.max(1,Math.round(img.width*sc)),hh=Math.max(1,Math.round(img.height*sc));
   const c=document.createElement('canvas');c.width=w;c.height=hh;c.getContext('2d').drawImage(img,0,0,w,hh);let d=c.toDataURL('image/png');if(d.length<=LOGO_MAX&&LOGO_RE.test(d))return res(d);
   const c2=document.createElement('canvas');c2.width=w;c2.height=hh;const x=c2.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,hh);x.drawImage(img,0,0,w,hh);d=c2.toDataURL('image/jpeg',.85);if(d.length<=LOGO_MAX&&LOGO_RE.test(d))return res(d);}
  rej(new Error('Logo terlalu rumit untuk dikecilkan. Coba gambar yang lebih sederhana.'));}catch(e){rej(new Error('Gambar tidak bisa diproses.'));}};
 img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Gambar tidak bisa dibaca. Pakai PNG atau JPEG.'));};img.src=url;});}
async function vSettings(el){
 // Ambil pengaturan TERBARU dari server dulu: salinan saat login bisa basi bila pengaturan diubah dari perangkat lain, dan menyimpan dari form basi akan menimpa perubahan itu.
 try{const r=await api('bootstrap');if(r&&r.settings)S.boot.settings=r.settings;}catch(e){}
 const owner=S.boot.user.role==='owner',s=S.boot.settings||{};
 const errBox=h('div');el.appendChild(errBox);
 el.appendChild(h('div',{class:'card'},h('div',{class:'sub'},'Akun'),h('div',null,S.boot.user.email+' · '+S.boot.user.role),h('div',{style:'margin-top:10px'},h('button',{class:'btn',type:'button',onclick:()=>window.AeneApp.logout?window.AeneApp.logout('Anda sudah keluar.'):location.reload()},'Keluar'),' ',h('button',{class:'btn',type:'button',onclick:()=>window.AeneApp.logoutAll&&window.AeneApp.logoutAll()},'Keluar dari semua perangkat'))));
 {const TH=window.AeneTheme,box=h('div',{class:'themes',id:'s-themes',role:'group','aria-label':'Pilih tema warna'});
  const draw=()=>{box.textContent='';const cur=TH.get();TH.list.forEach(t=>{const b=h('button',{class:'th',type:'button','aria-pressed':String(cur===t[0]),'data-theme-id':t[0],onclick:()=>{TH.set(t[0]);draw();A.toast('Tema '+t[1]);}},
    h('i',null,h('b',{style:'background:'+t[2]}),h('b',{style:'background:'+t[3]}),h('b',{style:'background:'+t[4]})),t[1]);box.appendChild(b);});};draw();
  el.appendChild(h('div',{class:'card'},h('b',null,'Tema warna'),h('div',{class:'sub'},'Tersimpan di perangkat ini saja. PDF dan surat tetap memakai warna merek.'),box));}
 if(!owner){el.appendChild(h('p',{class:'sub'},'Hanya pemilik yang dapat mengubah pengaturan.'));return;}
 const f={business_name:ui.text({value:s.business_name||'',maxlength:'100','aria-label':'Nama usaha',id:'s-name'}),business_address:ui.area(s.business_address||'',{rows:'2',maxlength:'300','aria-label':'Alamat usaha'}),business_phone:ui.text({value:s.business_phone||'',inputmode:'tel',maxlength:'30','aria-label':'Telepon usaha'}),business_email:ui.text({value:s.business_email||'',inputmode:'email',maxlength:'100','aria-label':'Email usaha'}),business_instagram:ui.text({value:s.business_instagram||'',maxlength:'31',placeholder:'namaakun','aria-label':'Instagram usaha',id:'s-ig',autocapitalize:'none'}),
  default_due_days:ui.text({value:String(s.default_due_days==null||s.default_due_days===''?7:s.default_due_days),inputmode:'numeric','aria-label':'Jatuh tempo default'}),tax_default_rate:ui.text({value:String(s.tax_default_rate||0),inputmode:'decimal','aria-label':'PPN default'}),
  terms_and_conditions:ui.area(s.terms_and_conditions||'',{rows:'5',maxlength:'2000','aria-label':'Syarat dan ketentuan',id:'s-terms'}),wa_template:ui.area(s.wa_template||DEF_WA,{rows:'4',maxlength:'1000','aria-label':'Template WhatsApp',id:'s-wa'})};
 const bk=banks(s).slice(0,5);const bbox=h('div');
 function drawBanks(){bbox.textContent='';bk.forEach((b,n)=>{const bn=ui.text({value:b.bank,placeholder:'Bank (mis. BCA)','aria-label':'Bank '+(n+1),maxlength:'50'}),no=ui.text({value:b.number,placeholder:'Nomor rekening','aria-label':'Nomor rekening '+(n+1),inputmode:'numeric',maxlength:'40'}),ho=ui.text({value:b.holder,placeholder:'Atas nama','aria-label':'Atas nama '+(n+1),maxlength:'80'});
  bn.addEventListener('input',()=>{b.bank=bn.value;});no.addEventListener('input',()=>{b.number=no.value;});ho.addEventListener('input',()=>{b.holder=ho.value;});
  bbox.appendChild(h('div',{class:'card'},h('div',{class:'row'},h('b',null,'Rekening '+(n+1)),h('button',{class:'linkbtn',type:'button',onclick:()=>{bk.splice(n,1);drawBanks();}},'Hapus')),bn,no,ho));});
  if(bk.length<5)bbox.appendChild(h('button',{class:'btn',type:'button',id:'s-addbank',onclick:()=>{bk.push({bank:'',number:'',holder:''});drawBanks();}},'+ Tambah rekening'));}
 drawBanks();
 // katalog biaya tambahan (dipilih dari menu di Editor Invoice)
 const xc=(A.catalogOf?A.catalogOf(s):[]).slice(0,30).map(c=>({name:String(c.name),price:Number(c.price)||0})),xbox=h('div');
 function drawCat(){xbox.textContent='';
  xc.forEach((c,n)=>{const nm=ui.text({value:c.name,placeholder:'Nama biaya (mis. Packaging Tulle)','aria-label':'Nama biaya '+(n+1),maxlength:'60'}),pr=ui.money(c.price,v=>{c.price=v;},{'aria-label':'Harga satuan biaya '+(n+1)});
   nm.addEventListener('input',()=>{c.name=nm.value;});
   xbox.appendChild(h('div',{class:'card'},h('div',{class:'row'},h('b',null,'Biaya '+(n+1)),h('button',{class:'linkbtn',type:'button','aria-label':'Hapus biaya '+(n+1),onclick:()=>{xc.splice(n,1);drawCat();}},'Hapus')),ui.field('Nama',nm),ui.field('Harga satuan (Rp)',pr)));});
  if(!xc.length)xbox.appendChild(h('p',{class:'sub',id:'s-cat-empty'},'Belum ada biaya tambahan. Contoh: Packaging Tulle Rp 2.500, Packaging Mika Rp 2.500, Card.'));
  if(xc.length<30)xbox.appendChild(h('button',{class:'btn',type:'button',id:'s-addcat',onclick:()=>{xc.push({name:'',price:0});drawCat();}},'+ Tambah biaya'));}
 drawCat();
 // logo: perubahan baru dikirim bila diubah (logoDirty), supaya simpan biasa tidak mengirim ulang gambar
 let logo=LOGO_RE.test(s.business_logo||'')?s.business_logo:'',logoDirty=false;const lbox=h('div',{class:'logobox'}),lmsg=h('div');
 function drawLogo(){lbox.textContent='';
  lbox.appendChild(logo?h('img',{class:'logo-prev',id:'s-logo-img',alt:'Logo usaha',src:logo}):h('div',{class:'sub',id:'s-logo-none'},'Belum ada logo. PDF tampil tanpa logo.'));
  const pick=h('input',{type:'file',accept:'image/png,image/jpeg',id:'s-logo-file','aria-label':'Pilih file logo',class:'filein'});
  pick.addEventListener('change',async()=>{const file=pick.files&&pick.files[0];if(!file)return;ui.banner(lmsg,'');
   try{logo=await fitLogo(file);logoDirty=true;drawLogo();ui.banner(lmsg,'');A.toast('Logo siap. Tekan Simpan Pengaturan.');}catch(e){ui.banner(lmsg,e.message);}});
  const row=h('div',{class:'btnrow wrapb'},h('label',{class:'btn filebtn'},logo?'Ganti logo':'Unggah logo',pick));
  if(logo)row.appendChild(h('button',{class:'btn danger',type:'button',id:'s-logo-del',onclick:()=>{logo='';logoDirty=true;drawLogo();A.toast('Logo dihapus. Tekan Simpan Pengaturan.');}},'Hapus logo'));
  lbox.appendChild(row);lbox.appendChild(h('div',{class:'sub'},'PNG atau JPEG. Otomatis dikecilkan (maks. 256 px) dan disimpan bersama pengaturan. Tampil di kiri atas PDF.'));}
 drawLogo();
 let sgi=LOGO_RE.test(s.signature_image||'')?s.signature_image:'',sgDirty=false;const sbox=h('div',{class:'logobox'}),smsg=h('div');
 function drawSig(){sbox.textContent='';
  sbox.appendChild(sgi?h('img',{class:'sig-prev',id:'s-sigimg-img',alt:'Tanda tangan',src:sgi}):h('div',{class:'sub',id:'s-sigimg-none'},'Belum ada gambar. PDF memakai nama di bawah.'));
  const pick=h('input',{type:'file',accept:'image/png,image/jpeg',id:'s-sigimg-file','aria-label':'Pilih gambar tanda tangan',class:'filein'});
  pick.addEventListener('change',async()=>{const file=pick.files&&pick.files[0];if(!file)return;ui.banner(smsg,'');try{sgi=await fitSig(file);sgDirty=true;drawSig();A.toast('Tanda tangan siap. Tekan Simpan Pengaturan.');}catch(e){ui.banner(smsg,e.message);}});
  const row=h('div',{class:'btnrow wrapb'},h('label',{class:'btn filebtn'},sgi?'Ganti tanda tangan':'Unggah tanda tangan',pick));
  if(sgi)row.appendChild(h('button',{class:'btn danger',type:'button',id:'s-sigimg-del',onclick:()=>{sgi='';sgDirty=true;drawSig();A.toast('Tanda tangan dihapus. Tekan Simpan Pengaturan.');}},'Hapus'));
  sbox.appendChild(row);sbox.appendChild(h('div',{class:'sub'},'PNG atau JPEG. Spasi kosong dipotong otomatis. Tampil di bawah "Hormat kami," menggantikan nama.'));}
 drawSig();
 el.appendChild(h('h2',{class:'sec'},'Profil usaha'));el.appendChild(h('div',{class:'card'},ui.field('Nama usaha',f.business_name),ui.field('Alamat',f.business_address),ui.field('Telepon',f.business_phone),ui.field('Email',f.business_email),ui.field('Instagram',f.business_instagram,'Tanpa spasi. Tampil di invoice dan surat jalan.')));
 el.appendChild(h('h2',{class:'sec'},'Logo usaha'));el.appendChild(h('div',{class:'card'},lbox,lmsg));
 el.appendChild(h('h2',{class:'sec'},'Rekening bank'));el.appendChild(bbox);
 el.appendChild(h('h2',{class:'sec'},'Biaya tambahan'));el.appendChild(h('p',{class:'sub'},'Katalog biaya (packaging, kartu, dll). Di Editor Invoice tinggal pilih dari menu lalu isi jumlahnya.'));el.appendChild(xbox);
 el.appendChild(h('h2',{class:'sec'},'Aturan invoice'));el.appendChild(h('div',{class:'card'},h('div',{class:'grid2'},ui.field('PPN default (%)',f.tax_default_rate)),ui.field('Syarat & ketentuan default',f.terms_and_conditions)));
 el.appendChild(h('h2',{class:'sec'},'Template WhatsApp'));el.appendChild(h('div',{class:'card'},ui.field('Pesan',f.wa_template,'Kata kunci: {nama} {nomor} {total} {sisa} {bisnis}. PDF dibuat lewat tombol "PDF & WhatsApp" di detail invoice.')));
 const sig=ui.text({value:s.signature_name||'',placeholder:'Kosong = kata pertama nama usaha','aria-label':'Nama penutup PDF',maxlength:'60',id:'s-sig'});
 el.appendChild(h('h2',{class:'sec'},'Cadangan data'));if(A.backupCard)el.appendChild(A.backupCard());el.appendChild(h('h2',{class:'sec'},'Penutup PDF invoice'));el.appendChild(h('div',{class:'card'},sbox,smsg,ui.field('Nama di bawah "Hormat kami," (dipakai bila tanpa gambar)',sig)));
 const cal=h('input',{type:'checkbox',id:'s-cal','aria-label':'Masukkan deadline ke Google Kalender otomatis'});cal.checked=String(s.calendar_auto)!=='false';const calMsg=h('div');
 const calAll=h('button',{class:'btn',type:'button',id:'s-calall'},'Masukkan semua deadline yang ada ke Kalender');
 calAll.addEventListener('click',()=>ui.run(calAll,async()=>{const r=await api('calendar.sync_all');if(r&&r.status==='no_permission'){ui.banner(calMsg,r.message);return;}ui.banner(calMsg,'');A.toast('Kalender diperbarui: '+(r.created||0)+' baru, '+(r.updated||0)+' diperbarui');},m=>ui.banner(calMsg,m)));
 el.appendChild(h('h2',{class:'sec'},'Google Kalender'));el.appendChild(h('div',{class:'card'},h('label',{class:'check',style:'display:flex;gap:10px;align-items:center;min-height:44px'},cal,h('span',null,'Masukkan deadline produksi otomatis ke Google Kalender')),h('div',{class:'sub'},'Acara sehari penuh dibuat saat invoice diterbitkan dengan deadline, ikut berpindah bila deadline diubah, dan hilang bila pesanan dikirim atau invoice dibatalkan.'),calAll,calMsg));
 const go=h('button',{class:'btn pri',type:'button',id:'s-save'},'Simpan Pengaturan');
 go.addEventListener('click',()=>{const clean=bk.filter(b=>b.bank.trim()||b.number.trim()||b.holder.trim());
  const p={business_name:f.business_name.value.trim(),business_address:f.business_address.value.trim(),business_phone:f.business_phone.value.trim(),business_email:f.business_email.value.trim(),business_instagram:f.business_instagram.value.trim().replace(/^@+/,''),tax_default_rate:ui.num(f.tax_default_rate.value,true),terms_and_conditions:f.terms_and_conditions.value.trim(),wa_template:f.wa_template.value.trim()||DEF_WA,bank_accounts:clean.map(b=>({bank:b.bank.trim(),number:b.number.trim(),holder:b.holder.trim()}))};
  p.signature_name=sig.value.trim();p.calendar_auto=cal.checked?'true':'false';
  p.extra_catalog=xc.filter(c=>c.name.trim()).map(c=>({name:c.name.trim(),price:c.price||0}));
  if(logoDirty)p.business_logo=logo;if(sgDirty)p.signature_image=sgi;
  if(!p.business_name){ui.banner(errBox,'Nama usaha wajib diisi.');return;}
  ui.run(go,async()=>{const r=await api('settings.save',{settings:p});S.boot.settings=r.settings;ui.banner(errBox,'');A.toast('Pengaturan disimpan');A.render();},m=>ui.banner(errBox,m));});
 el.appendChild(go);
 el.appendChild(h('div',{class:'card menu',style:'margin-top:14px'},h('a',{href:'#/cashset',id:'s-cashset'},'Cashflow: saldo awal & kategori',h('span',null,'›')),h('a',{href:'#/import'},'Impor Data Historis',h('span',null,'›'))));
 el.appendChild(h('p',{class:'sub'},'AeneFlow · R2. Manajemen pesanan, Cashflow, dan Google Calendar hadir di rilis berikutnya.'));}
A.ROUTES.settings={t:'Settings',nav:'more',back:'more',v:vSettings};
});
