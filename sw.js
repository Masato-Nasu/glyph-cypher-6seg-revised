const CACHE_NAME = 'glyph-cypher-6seg-revised-20261212-security1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './glyph_alphabet_substitution_table_v0.1.2.png',
  './glyph_alphabet_substitution_table_terminal_v0.1.2.png',
  './glyph_alphabet_substitution_table_v0.1.2.csv'
];
const scope=new URL(self.registration.scope),root=scope.href;
const urls=ASSETS.filter(p=>p!=='./index.html').map(p=>new URL(p,scope).href);
const allowed=new Set(urls);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 for(const url of urls){
  const response=await fetch(new Request(url,{cache:'reload',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'}));
  if(!response.ok||response.redirected||((response.headers.get('content-type')||'').includes('text/html')!==(url===root)))throw Error('Public asset unavailable');
  await cache.put(url,response);
 }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('glyph-cypher-6seg-v0-1-2-')&&key!==CACHE_NAME)await caches.delete(key);
 for(const key of await caches.keys())if(key.startsWith('glyph-cypher-6seg-revised-20261212-')&&key!==CACHE_NAME)await caches.delete(key);
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||req.headers.has('Authorization')||url.origin!==scope.origin)return;
 if(req.mode==='navigate'){
  if(url.pathname!==scope.pathname&&url.pathname!==new URL('index.html',scope).pathname)return;
  event.respondWith((async()=>{try{return await fetch(req,{cache:'no-store'})}catch{return (await (await caches.open(CACHE_NAME)).match(root))||Response.error()}})());return;
 }
 if(!allowed.has(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);return (await cache.match(url.href))||fetch(req)})());
});
