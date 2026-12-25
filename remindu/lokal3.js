// RemindU!: penyimpanan di HP ini saja (localStorage). Tidak ada login, tidak ada data yang dikirim ke mana pun.
window.LOKAL=true;
{const K='remindu-tugas-v1',KB='remindu-bekal';let cb;
const baca=()=>{const s=localStorage.getItem(K);return s?JSON.parse(s):{}};
const kirim=()=>cb&&cb({docs:Object.entries(baca()).map(([id,d])=>({id,data:()=>d}))});
const ubah=f=>{const o=baca();f(o);localStorage.setItem(K,JSON.stringify(o));kirim()};
addEventListener('storage',e=>e.key===K&&kirim());
navigator.storage?.persist?.();
// Bekal: daftar yang ikut di alamat (#b=...). Dipasang sekali saja, ikon boleh dibuka berkali-kali.
const bekal=(async()=>{const k=location.hash.match(/[#&]s=([\w-]{20,200})\.([\w-]{16,80})$/);if(k)localStorage.setItem('remindu-kalender',JSON.stringify({d:k[1],k:k[2]}));try{window.KALENDER=JSON.parse(localStorage.getItem('remindu-kalender'))}catch{}
 const m=location.hash.match(/^#b=([\w-]+)/);if(!m)return;try{
 const c=Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));
 const l=JSON.parse(await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
 const tanda=m[1].length+':'+m[1].slice(-40);
 window.BEKAL={l:Array.isArray(l)?l:[],baru:localStorage.getItem(KB)!==tanda,ada:id=>id in baca(),selesai:()=>localStorage.setItem(KB,tanda)}}catch{}})();
window.claude={use:async()=>{await bekal;return{collection:()=>({onSnapshot:f=>{cb=f;kirim()},doc:id=>({set:async d=>ubah(o=>{o[id]=d}),delete:async()=>ubah(o=>{delete o[id]})})})}}}}
