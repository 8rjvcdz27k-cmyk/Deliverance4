// Legt das Spiel auf dem Handy ab, damit es ohne Internet laeuft. Die Bilder und Toene packt das Spiel selbst aus.
const NAME="deliverance-b42a5462",L=["./", "index.html", "spiel.js", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NAME);await c.addAll(L.map(u=>new Request(u,{cache:'reload'})));self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('deliverance-')&&k!==NAME)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/\.dat/.test(e.request.url))return;e.respondWith((async()=>{const c=await caches.open(NAME);return await c.match(e.request,{ignoreSearch:true})||fetch(e.request)})())});
