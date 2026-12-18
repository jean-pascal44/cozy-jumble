// Service worker : met tout le jeu en cache (precache.json, généré par tools/generer.mjs) pour jouer hors-ligne.
// Version du cache : 1df703a46e (écrite par tools/generer.mjs, ne pas modifier)
// Une nouvelle version du jeu = un nouveau precache.json = un nouveau cache ; les anciens sont supprimés.
const PREFIXE='cozy-';
let cache=null;
async function ouvrir(){
  const r=await fetch('precache.json',{cache:'no-store'}),{version,fichiers}=await r.json();
  const c=await caches.open(PREFIXE+version);
  await c.addAll(fichiers);
  return c.name;
}
self.addEventListener('install',e=>e.waitUntil(ouvrir().then(n=>{cache=n;return self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const garde=cache||(await fetch('precache.json').then(r=>r.json()).then(j=>PREFIXE+j.version).catch(()=>null));
  for(const n of await caches.keys())if((n.startsWith(PREFIXE)||n.startsWith('vrac-'))&&n!==garde)await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
