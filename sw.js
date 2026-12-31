// Keeps a copy of the app on the device so it opens without signal.
const CACHE="hector-v1";
const SDK="https://www.gstatic.com/firebasejs/13.5.1/";
const FILES=["./","apple-touch-icon.png",SDK+"firebase-app.js",SDK+"firebase-auth.js",SDK+"firebase-firestore.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(u=>fetch(u,{cache:"reload"}).then(r=>{if(r.ok)return c.put(u,r)}).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const keep=(key,r)=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(key,copy))}return r};
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!="GET")return;
 if(req.url.startsWith(SDK)){e.respondWith(caches.match(req.url).then(hit=>hit||fetch(req).then(r=>keep(req.url,r))));return}
 if(url.origin!=location.origin)return;
 const page=req.mode=="navigate",key=page?"./":req;
 // newest version when there is signal, saved copy when there is not or it is too slow
 const fresh=fetch(req.url,{cache:"no-cache"}).then(r=>keep(key,r));
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(new Promise((done,fail)=>{const saved=()=>caches.match(key);const t=setTimeout(()=>saved().then(h=>{if(h)done(h)}),4000);
  fresh.then(r=>{clearTimeout(t);if(r.ok)done(r);else saved().then(h=>done(h||r))},err=>{clearTimeout(t);saved().then(h=>h?done(h):fail(err))})}))});
