/* AeneFlow - followup.js: "Tindak Lanjut Hari Ini" (tagih pembayaran, deadline produksi, ACC desain, siap kirim, draft belum terbit)
   + Cadangan data (unduh CSV). Hanya membaca data yang sudah ada; satu-satunya tulis adalah lewat halaman invoice. Semua teks lewat textContent. */
(window.AeneModules=window.AeneModules||[]).push(function(A){'use strict';
const h=A.h,ui=A.ui,rp=A.rp,S=A.S,api=A.api;
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const dLabel=d=>{const p=String(d||'').split('-');return p.length===3?Number(p[2])+' '+MON[Number(p[1])-1]:'';};
const dayN=s=>{const p=String(s||'').split('-');return p.length===3?Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000):NaN;};
const OPEN=['Unpaid','Partially Paid','Overdue'];
const biz=()=>String(((S.boot&&S.boot.settings)||{}).business_name||'kami');
// Mengelompokkan baris invoice.list menjadi daftar tindak lanjut. Urut: paling mendesak dulu.
function build(rows,today){const t=dayN(today),G={design:[],late:[],pay:[],ready:[],draft:[]};
 (rows||[]).forEach(x=>{
  if(x.state==='Draft'){G.draft.push({x:x,pri:5,why:'Draft belum diterbitkan',tpl:null});return;}
  if(x.state!=='Issued')return;
  const f=x.fulfillment_status,active=f==='New Order'||f==='In Production';
  if(active&&(x.design_status==='Waiting'||x.design_status==='Revision')){const prod=f==='In Production';G.design.push({x:x,pri:prod?0:1,why:(x.design_status==='Revision'?'Desain direvisi, menunggu ACC ulang':'Desain menunggu ACC pelanggan')+(prod?' · produksi SUDAH jalan':''),tag:prod?'bad':'warn',tpl:'design'});}
  if(active&&x.deadline_date){const d=dayN(x.deadline_date)-t;if(d<=3){G.late.push({x:x,pri:d<0?0:1+Math.max(0,d)/10,why:d<0?'Lewat deadline '+(-d)+' hari ('+dLabel(x.deadline_date)+')':d===0?'Deadline HARI INI':'Deadline '+dLabel(x.deadline_date)+' (H-'+d+')',tag:d<0?'bad':'warn',tpl:'progress'});}}
  if(f==='Ready to Ship')G.ready.push({x:x,pri:2,why:'Siap kirim: kabari pelanggan / isi tanggal kirim',tag:'ok',tpl:'ready'});
  if(OPEN.indexOf(x.payment_status)>=0&&x.balance>0){const dd=x.due_date?dayN(x.due_date)-t:NaN,over=!isNaN(dd)&&dd<0;
   G.pay.push({x:x,pri:over?0.5:(!isNaN(dd)&&dd<=2?1.5:3),why:'Sisa '+rp(x.balance)+(over?' · lewat jatuh tempo '+(-dd)+' hari':(!isNaN(dd)?' · jatuh tempo '+dLabel(x.due_date):'')),tag:over?'bad':'',tpl:'pay'});}});
 Object.keys(G).forEach(k=>G[k].sort((a,b)=>a.pri-b.pri||String(a.x.invoice_number).localeCompare(String(b.x.invoice_number))));
 return G;}
const count=G=>G.design.length+G.late.length+G.pay.length+G.ready.length+G.draft.length;
A.followupBuild=build;
A.followupCount=rows=>{try{const G=build(rows,ui.today());return G.design.length+G.late.length+G.pay.filter(i=>i.pri<3).length+G.ready.length;}catch(e){return 0;}};
function msg(kind,x){const n=String(x.cust_name||'').trim()||'Kak',no=x.invoice_number;
 if(kind==='pay')return 'Halo '+n+', kami mengingatkan invoice '+no+' dengan sisa pembayaran '+rp(x.balance)+'. Mohon konfirmasi bila sudah dibayar ya. Terima kasih 🙏 — '+biz();
 if(kind==='design')return 'Halo '+n+', desain untuk pesanan '+no+' sudah siap. Mohon dicek dan dikonfirmasi (ACC) ya sebelum kami lanjut produksi. Terima kasih 🙏 — '+biz();
 if(kind==='progress')return 'Halo '+n+', pesanan '+no+' sedang kami proses'+(x.deadline_date?' dengan target selesai '+dLabel(x.deadline_date):'')+'. Akan kami kabari bila sudah siap ya. Terima kasih 🙏 — '+biz();
 if(kind==='ready')return 'Halo '+n+', pesanan '+no+' sudah selesai dan siap dikirim. Mohon konfirmasi alamat pengiriman ya. Terima kasih 🙏 — '+biz();
 return '';}
const TITLES=[['design','Desain menunggu ACC'],['late','Deadline produksi'],['pay','Tagih pembayaran'],['ready','Siap kirim'],['draft','Draft belum terbit']];
async function vFollow(el,my){A.skel(el);
 const [rows,cs]=await Promise.all([api('invoices.list'),api('customers.list').catch(()=>[])]);if(my!==S.seq)return;
 S.cache.inv=rows;const wa={};(cs||[]).forEach(c=>{wa[c.customer_id]=c.whatsapp;});
 const G=build(rows,ui.today());el.textContent='';
 el.appendChild(h('p',{class:'sub',id:'fu-sum'},count(G)?count(G)+' hal perlu ditindaklanjuti. Yang paling mendesak ada di atas.':'Semua aman. Tidak ada yang perlu ditindaklanjuti hari ini 🎉'));
 TITLES.forEach(t=>{const L=G[t[0]];if(!L.length)return;
  el.appendChild(h('h2',{class:'sec',id:'fu-'+t[0]},t[1]+' ('+L.length+')'));
  L.slice(0,40).forEach(it=>{const x=it.x,num=A.pdf&&A.pdf.waNumber?A.pdf.waNumber(wa[x.customer_id]||''):'',text=it.tpl?msg(it.tpl,x):'';
   const acts=h('div',{style:'display:flex;gap:8px;margin-top:8px;flex-wrap:wrap'});
   if(it.tpl){if(num)acts.appendChild(h('a',{class:'btn pri','data-wa':x.invoice_number,href:'https://wa.me/'+num+'?text='+encodeURIComponent(text),target:'_blank',rel:'noopener'},'Kirim WA'));else acts.appendChild(h('span',{class:'sub','data-nowa':x.invoice_number},'Nomor WA pelanggan belum diisi'));}
   acts.appendChild(h('a',{class:'btn',href:'#/invoice?id='+encodeURIComponent(x.invoice_id)},'Buka'));
   el.appendChild(h('div',{class:'card fu-item','data-inv':x.invoice_number,style:it.tag==='bad'?'border-color:#d98b9b':''},h('div',{class:'row'},h('b',null,(x.invoice_number||'Draft')+' · '+(x.cust_name||'-')),h('span',{class:'sub'},rp(x.grand_total))),h('div',{class:'sub'},it.why),acts));});
  if(L.length>40)el.appendChild(h('p',{class:'sub'},'Menampilkan 40 pertama dari '+L.length+'.'));});}
A.ROUTES.followup={t:'Tindak Lanjut',nav:'more',back:'home',v:vFollow};

// ---------- Cadangan data (CSV) ----------
const csvCell=v=>{v=v==null?'':String(v);return /[",\n\r;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
const toCsv=(head,rows)=>'﻿'+[head].concat(rows).map(r=>r.map(csvCell).join(',')).join('\r\n');
function save(name,text){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},1500);}
const PS={Unpaid:'Belum bayar','Partially Paid':'Sebagian',Paid:'Lunas',Overdue:'Lewat tempo',Draft:'Draft',Cancelled:'Batal'};
const BK={
 invoice:{label:'Invoice',file:'invoice',run:async()=>{const r=await api('invoices.list');return toCsv(['Nomor','Tanggal terbit','Jatuh tempo','Pelanggan','Status','Total','Dibayar','Sisa','Status bayar','Status pesanan','Deadline'],r.map(x=>[x.invoice_number,x.issue_date,x.due_date,x.cust_name,x.state,x.grand_total,x.paid,x.balance,PS[x.payment_status]||x.payment_status,x.fulfillment_status,x.deadline_date]));}},
 cust:{label:'Pelanggan',file:'pelanggan',run:async()=>{const r=await api('customers.list');return toCsv(['Nama','No. WhatsApp','Alamat'],r.map(x=>[x.name,x.whatsapp,[x.address,x.city].filter(Boolean).join(', ')]));}},
 prod:{label:'Produk',file:'produk',run:async()=>{const r=await api('products.list',{all:true});return toCsv(['Nama','Kategori','Harga jual','Modal','Satuan','Aktif'],r.map(x=>[x.name,x.category,x.sell_price,x.cost_price,x.unit,String(x.is_active)==='false'?'Tidak':'Ya']));}}};
A.backupCard=function(){const out=h('p',{class:'sub',id:'bk-msg'},'');
 const btns=Object.keys(BK).map(k=>{const b=h('button',{class:'btn',type:'button',id:'bk-'+k},BK[k].label+' (CSV)');b.addEventListener('click',()=>ui.run(b,async()=>{const t=await BK[k].run();save('aeneflow-'+BK[k].file+'-'+ui.today()+'.csv',t);out.textContent=BK[k].label+' diunduh ('+ui.today()+').';},m=>{out.textContent=m;}));return b;});
 return h('div',{class:'card',id:'bk-card'},h('p',{class:'sub'},'Salinan ringkas yang bisa dibuka di Excel / Google Sheets. Untuk cadangan LENGKAP otomatis tiap minggu, aktifkan Backup.gs di Apps Script (lihat panduan).'),h('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},...btns),out);};
});
