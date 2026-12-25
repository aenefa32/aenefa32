// RemindU!: penyimpanan di HP ini saja (localStorage). Tidak ada login, tidak ada data yang dikirim ke mana pun.
window.LOKAL=true;
{const K='remindu-tugas-v1';let cb;
const baca=()=>{const s=localStorage.getItem(K);return s?JSON.parse(s):{}};
const kirim=()=>cb&&cb({docs:Object.entries(baca()).map(([id,d])=>({id,data:()=>d}))});
const ubah=f=>{const o=baca();f(o);localStorage.setItem(K,JSON.stringify(o));kirim()};
addEventListener('storage',e=>e.key===K&&kirim());
navigator.storage?.persist?.();
window.claude={use:async()=>({collection:()=>({onSnapshot:f=>{cb=f;kirim()},doc:id=>({set:async d=>ubah(o=>{o[id]=d}),delete:async()=>ubah(o=>{delete o[id]})})})})}}
