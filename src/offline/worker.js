/* The build injects a hash of the public fallback files. */
const cacheName='rung-shell-'+RUNG_SHELL_VERSION;
const shell=['./offline.html','./offline-page.js','./offline.css','./assets/rung.svg','./assets/rung-192.png','./assets/rung-512.png','./rung.webmanifest'];
const staticFiles=new Set(shell.map(path=>new URL(path,self.registration.scope).href));
const fallback=new URL('./offline.html',self.registration.scope).href;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell.map(path=>new Request(path,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith('rung-shell-')&&name!==cacheName)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const {request}=event,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||url.search)return;
  url.hash='';
  if(request.mode==='navigate'&&(url.href===self.registration.scope||url.href===fallback)){
    event.respondWith((async()=>{
      try{return await fetch(request)}
      catch{return await (await caches.open(cacheName)).match(fallback)||Response.error()}
    })());
  }else if(staticFiles.has(url.href)){
    event.respondWith(caches.open(cacheName).then(async cache=>await cache.match(request)||fetch(request)));
  }
});
