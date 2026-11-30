
const CACHE="zion-wedding-v11-family-schedules";
const SHELL=["./","index.html","styles.css?release=emily-palette","app.js?release=itinerary-v6","config.js","manifest.json","icons/icon-192.png","icons/icon-512.png","data/guests.json","data/activities.json","data/map_points.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).catch(()=>caches.match("index.html"))));
});
