// تطبيق الروضة — IGH-SOFT — الفتح بلا إنترنت
// الشبكة أولًا حتى تصل التحديثات. إذا لم تجب خلال 4 ثوان: آخر نسخة محفوظة على الجهاز.
// لا يمس بيانات Firebase: لها ذاكرتها الخاصة.
const C='rawda-1',SHELL=['./','manifest.json','icons/icon-32.png','icons/icon-192.png','icons/icon-512.png'];
const FONT=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//,HOME=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rawda-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const save=async(k,r)=>{try{await (await caches.open(C)).put(k,r)}catch(e){}};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(FONT.test(q.url)){e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>{if(r.ok||r.type==='opaque')e.waitUntil(save(q,r.clone()));return r})));return}
  if(u.origin!==self.location.origin||!u.href.startsWith(HOME))return;
  const p=u.href.slice(HOME.length).split(/[?#]/)[0],page=p===''||p==='index.html';
  if(!page&&!SHELL.includes(p))return; // لوحة IGH-SOFT والنموذج: من الشبكة دائمًا
  const key=page?HOME:q.url;
  const net=fetch(page?new Request(q.url,{cache:'no-cache'}):q).then(async r=>{
    // نحفظ الصفحة فقط إذا كانت صفحتنا فعلًا، لا صفحة دخول شبكة واي فاي
    if(r.ok&&!r.redirected&&(!page||(await r.clone().text()).includes("const BUILD='r")))await save(key,r.clone());
    else if(page)throw 0;
    return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{const old=await caches.match(key);if(!old)return net.catch(()=>fetch(q));
    return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])})())});
