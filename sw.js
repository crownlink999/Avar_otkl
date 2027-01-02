const C='energy-v17';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js?v=19','anime.min.js','v2.js?v=20','v3.js?v=18','v4.js?v=16','v5.js?v=16','v6.js?v=16','v7.js?v=16','v8.js?v=20','v2.css?v=16','pwa.js?v=16','v9.js?v=19','flower.js?v=3','x.js?v=4','x.css?v=4','data.enc.json','manifest.json','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})))});
