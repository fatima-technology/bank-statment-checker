/* Bank Checker: install hone layak, aur internet na ho to bhi (PDF/OCR libraries samet) khulta hai */
const C='bank-checker-v5';
const HOME=new URL('./',self.registration.scope).href;
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{
  await c.addAll(['./','./manifest.webmanifest','./bank-checker-192.png','./bank-checker-512.png']).catch(()=>{});
  await Promise.all(LIBS.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{})));
}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!/^https?:/.test(r.url))return;
  const same=new URL(r.url).origin===location.origin;
  /* app ka page: net se taaza lo, na mile to cache wala asal page */
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(HOME,cp));return res}
      return fetch(HOME).then(h=>h.ok?h:caches.match(HOME)).catch(()=>caches.match(HOME)).then(h=>h||res)})
      .catch(()=>caches.match(HOME)));return}
  /* bahar ki libraries aur fonts (pdf.js, OCR, Google Fonts): cache pehle, phir net se taaza karo */
  if(!same){
    e.respondWith(caches.match(r).then(hit=>{
      const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);
      return hit||net}));return}
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
