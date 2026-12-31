/* Outroll tanpa internet.
   Laman game: sentiasa minta yang terbaru dari internet dulu. Kalau tiada internet, atau internet terlalu lambat, guna yang tersimpan dalam peranti.
   Fail lain (three.js, ikon, tulisan): guna yang tersimpan, sambil disegarkan di belakang.
   Firebase dan akaun tak disentuh langsung. */
const SIMPAN='outroll-1',LAMAN='./',TETAP=['three.min.js','manifest.json','ikon-192.png','ikon-180.png'];
const taruh=async(k,r)=>{if(r&&r.ok)try{await(await caches.open(SIMPAN)).put(k,r)}catch(e){}};
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(SIMPAN);await c.add(new Request(LAMAN,{cache:'no-cache'}));await Promise.all(TETAP.map(f=>c.add(f).catch(()=>{})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('outroll-')&&k!==SIMPAN)await caches.delete(k);await self.clients.claim()})()));
async function laman(e,kunci){const c=await caches.open(SIMPAN),ada=await c.match(kunci),net=fetch(e.request.url.split('#')[0],{cache:'no-cache',credentials:'same-origin'}).then(async r=>{if(r.ok)await taruh(kunci,r.clone());return r});
 if(!ada)return net;e.waitUntil(net.catch(()=>{}));const lambat=new Promise(s=>setTimeout(()=>s(null),3500)),r=await Promise.race([net.catch(()=>null),lambat]);return r&&r.ok?r:ada}
async function tetap(e){const c=await caches.open(SIMPAN),ada=await c.match(e.request),net=fetch(e.request).then(async r=>{await taruh(e.request,r.clone());return r});if(ada){e.waitUntil(net.catch(()=>{}));return ada}return net}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;const sini=u.origin===self.location.origin,dir=new URL('./',self.location).pathname;
 if(sini&&u.pathname.startsWith(dir)){const f=u.pathname.slice(dir.length);if(q.mode==='navigate')return e.respondWith(laman(e,f===''||f==='index.html'?LAMAN:u.pathname));if(/\.(js|json|png|jpg|webp)$/.test(f)&&f!=='sw.js')e.respondWith(tetap(e));return}
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com')e.respondWith(tetap(e))});
/* fail yang dah dimuat sebelum penyimpan ni hidup (tulisan) */
self.addEventListener('message',e=>{const L=e.data&&e.data.simpan;if(Array.isArray(L))e.waitUntil((async()=>{const c=await caches.open(SIMPAN);for(const u of L.slice(0,20))if(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)&&!await c.match(u))try{await taruh(u,await fetch(u,{mode:'cors'}))}catch(x){}})())});
