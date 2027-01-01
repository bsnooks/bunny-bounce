const cacheName='bunny-bounce-1.1.2'
const files=['./','./index.html','./style.css?v=1.1.2','./app.js?v=1.1.2','./game.js','./meadow.js','./scenery.js','./manifest.webmanifest','./fredoka.ttf',
  './icon-192.png','./icon-512.png','./icon-180.png',...['title','rest','bunny','family','cat','wolf','carrot','island'].map(id=>'./art/'+id+'.svg')]
const urls=new Set(files.map(f=>new URL(f,self.location.href).href))
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('bunny-bounce-')&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const url=e.request.url.split('#')[0]
  if(e.request.method!=='GET'||!urls.has(url))return
  e.respondWith(fetch(e.request).catch(()=>caches.match(url)))
})
