/* Keeps the whole app on the phone. It only ever touches its own page copies, never saved data. */
const V='fitness-app-db208047-20261231062502',MARK='fitness-app-page',PAGE='./index.html',FILES=['./icon.png','./manifest.webmanifest'];
/* a sign-in page from hotel Wi-Fi must never replace the app */
const good=async r=>!!r&&r.ok&&!r.redirected&&(await r.clone().text()).includes(MARK);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V),r=await fetch(PAGE,{cache:'reload'});if(!(await good(r)))throw new Error('page');
  await Promise.all(FILES.map(async f=>{const x=await fetch(f,{cache:'reload'});if(!x.ok)throw new Error(f);await c.put(f,x)}));await c.put(PAGE,r);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('fitness-')&&!k.startsWith('fitness-scan-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
const fresh=async()=>{const r=await fetch(PAGE,{cache:'no-cache'});if(!(await good(r)))throw new Error('page');const c=await caches.open(V);await c.put(PAGE,r.clone());return r};
const page=async e=>{const net=fresh();e.waitUntil(net.catch(()=>{}));const c=await caches.open(V),kept=await c.match(PAGE);if(!kept)return net.catch(()=>fetch(e.request));
  return Promise.race([net.catch(()=>kept.clone()),new Promise(r=>setTimeout(()=>r(kept.clone()),2500))])};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),root=new URL('./',self.location.href);
  if(r.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
  const p=u.pathname.slice(root.pathname.length);
  if(r.mode==='navigate'&&(p===''||p==='index.html'))return e.respondWith(page(e));
  if(p==='icon.png'||p==='manifest.webmanifest')return e.respondWith((async()=>{const c=await caches.open(V);try{const x=await fetch(r);if(x.ok&&!x.redirected){e.waitUntil(c.put('./'+p,x.clone()));return x}}catch{}return(await c.match('./'+p))||Response.error()})());
  /* label reader files: the page saves and checks them itself, so only hand back what it kept */
  if(p.startsWith('scan/'))e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r)))});
