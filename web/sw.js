const CACHE="zygio-takas-shell-v1";
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["/","/style.css","/app.js"])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/api/")||u.pathname.startsWith("/signin")||u.pathname.startsWith("/signout")||u.pathname==="/admin")return;if(e.request.mode==="navigate"||["/style.css","/app.js"].includes(u.pathname))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request.mode==="navigate"?"/":u.pathname)));});
