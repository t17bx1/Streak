const C='klar-v34';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','style.css','app.js','sounds.js','sync.js','journal.js','daily.js','review.js','fun.js','ob.js','modes.js','shop.js','extras.js','art.js','buzz.js','quest.js','legal.js','icon.png','manifest.webmanifest'].map(u=>new Request(u,{cache:'reload'}))))));
// Erst Netz (damit Updates ankommen), offline aus dem Cache
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  // no-cache: sonst liefert der Browser bis zu 10 Minuten lang die alte Version
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)));
});
