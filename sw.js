/* Keeps the empty app available offline and delivers new versions. It never sees contract data.
   To release: change VERSION here and in index.html to the same value. */
const VERSION='1.5.2', PREFIX='mydocman-', CACHE=PREFIX+VERSION;
const FILES=['manifest.webmanifest','apple-touch-icon.png','icon-152.png','icon-167.png','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png',
  'pdf/pdf.min.mjs','pdf/pdf.worker.min.mjs','pdf/jbig2.wasm','pdf/openjpeg.wasm','pdf/qcms_bg.wasm'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // The version in the address avoids an old copy from GitHub's own cache.
  const get=async f=>{const r=await fetch(f+'?v='+VERSION,{cache:'reload'});if(!r.ok)throw Error(f);return r};
  const page=await(await get('index.html')).text();
  if(!page.includes("VERSION='"+VERSION+"'"))throw Error('index.html is not updated yet'); // browser retries later
  const c=await caches.open(CACHE);
  await c.put('index.html',new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  for(const f of FILES)await c.put(f,await get(f));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
})()));
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true});
    return hit||fetch(e.request);
  })());
});
