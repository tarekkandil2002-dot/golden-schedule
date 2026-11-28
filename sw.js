const CACHE_NAME='golden-schedule-v114';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE_NAME).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// الكاش أولاً: التطبيق يفتح فوراً من الموبايل حتى من غير نت، وبيتحدّث في الخلفية لما يكون في نت
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const pn=new URL(e.request.url).pathname;if(/\.json$/.test(pn)&&!/manifest\.json$/.test(pn))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const hit=await cache.match(e.request,{ignoreSearch:true});
    if(e.request.mode==='navigate'||/(^|\/)(index\.html)?$/.test(pn)){
      if(hit){e.waitUntil((async()=>{try{const r=await fetch(e.request,{cache:'no-store'});if(r&&r.ok){const o=await hit.clone().text(),n=await r.clone().text();await cache.put(e.request,r.clone());if(o!==n){const cl=await self.clients.matchAll();cl.forEach(c=>c.postMessage('golden-updated'))}}}catch(x){}})());return hit}
      try{const r=await Promise.race([fetch(e.request,{cache:'no-store'}),new Promise((_,j)=>setTimeout(j,4000))]);if(r&&r.ok){cache.put(e.request,r.clone());return r}}catch(x){}
      if(hit)return hit;
    }
    const net=fetch(e.request).then(r=>{if(r&&r.ok&&new URL(e.request.url).origin===location.origin)cache.put(e.request,r.clone());return r}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const r=await net;
    if(r)return r;
    if(e.request.mode==='navigate')return cache.match('./index.html');
    return new Response('',{status:504});
  })());
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
