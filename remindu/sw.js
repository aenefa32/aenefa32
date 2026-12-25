/* RemindU!: cangkang dibuka dari cache (instan, bisa offline), lalu diperbarui diam-diam. Daftar tugas tidak lewat sini. */
const C='ru-v2',SHELL=['./', 'index.html', 'app.html', 'lokal2.js', 'ulfa.js', 'chores.js', 'manifest.json', 'ru-icon-180.png', 'ru-icon-192.png', 'ru-icon-512.png', 'fonts/fraunces-600.woff2', 'fonts/nunito-sans-400.woff2', 'fonts/nunito-sans-600.woff2', 'fonts/nunito-sans-700.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ru-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(Promise.race([fetch(r).then(x=>{if(!x.ok)throw 0;const k=x.clone();caches.open(C).then(c=>c.put(new URL(r.url).pathname,k));return x}),new Promise((_,t)=>setTimeout(t,2500))]).catch(()=>caches.match(new URL(r.url).pathname).then(m=>m||caches.match('index.html')).then(m=>m||fetch(r))));return}
 e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(m=>{const n=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});if(m){n.catch(()=>{});return m}return n.catch(()=>c.match('index.html'))})))});
