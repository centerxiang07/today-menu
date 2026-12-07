const C="menu-v12";
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"]).catch(()=>{})));
  self.skipWaiting();
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  const isHTML=e.request.mode==="navigate"||url.pathname.endsWith(".html")||url.pathname.endsWith("/");
  if(isHTML){
    e.respondWith(fetch(e.request).then(r=>{
      const c=r.clone();caches.open(C).then(cache=>cache.put(e.request,c)).catch(()=>{});
      return r;
    }).catch(()=>caches.match(e.request).then(m=>m||caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{
    const c=r.clone();caches.open(C).then(cache=>cache.put(e.request,c)).catch(()=>{});
    return r;
  }).catch(()=>m)));
});
