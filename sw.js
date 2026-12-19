const CACHE='swordxstaff-tool-v4';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  // 同網域還有個人頁面／星期五／貓戰，只清杖劍工具自己的舊快取
  await Promise.all(keys.filter(k=>k.startsWith('swordxstaff-tool-')&&k!==CACHE).map(k=>caches.delete(k)));
  await clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  const sameOrigin=url.origin===self.location.origin;
  if(!sameOrigin)return;
  // 版本化靜態檔（?v=）：快取優先，命中直接用，不向伺服器確認
  const versioned=/\.(js|css|png|jpg|webp|svg)$/.test(url.pathname)&&url.search.includes('v=');
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(versioned){
      const hit=await cache.match(e.request);
      if(hit)return hit;
    }
    try{
      const res=await fetch(e.request);
      if(res.ok)cache.put(e.request,res.clone());
      return res;
    }catch(err){
      const hit=await cache.match(e.request,{ignoreSearch:true});
      if(hit)return hit;
      if(e.request.mode==='navigate'){
        const index=await cache.match('index.html',{ignoreSearch:true})||await cache.match('./',{ignoreSearch:true});
        if(index)return index;
      }
      throw err;
    }
  })());
});
