// ARCHIVE — mode carnage (en attente, version ultérieure 16+). Ce fichier n'est PAS chargé par le jeu.
// Extension du moteur (js/engine.js) : la Mâchoire (liberer/mordre), le Broyeur, le Hachoir.
// Utilise les champs st.bloque, it.vol, st.libre déjà présents (inertes) dans js/engine.js.
function liberer(st){const s=st.bloque,ev=[];st.bloque=-1;if(s<0||st.status!=='play')return ev;absorber(st,s,ev);regler(st,ev);return ev}
// la Mâchoire prend un objet déjà rangé : il reste « en jeu » (vol) jusqu'à ce qu'elle le recrache
function mordre(st,s){const b=st.baskets[s];if(!b||!b.n)return null;const it=st.items[b.ids.pop()];b.n--;it.gone=false;it.vol=true;st.history=[];return it}
// le Broyeur : les objets du plateau retournent à leur place dans la pièce
function broyer(st){const n=st.tids.length;st.tids.forEach(i=>st.items[i].gone=false);st.tray=[];st.tids=[];if(n)st.history=[];return n}
// le Hachoir : débite des cases du bas un objet et ses jumeaux, de quoi remplir un panier à venir
function hacher(st){
  if(st.status!=='play')return null;
  const n={};st.tray.forEach(t=>n[t]=(n[t]||0)+1);
  for(const type of Object.keys(n).sort((a,b)=>n[b]-n[a])){
    const q=st.queue.indexOf(type,st.next);if(q<0)continue;
    const besoin=st.sizes[q],slots=[];st.tray.forEach((t,s)=>{if(t===type&&slots.length<besoin)slots.push(s)});
    const tas=st.items.filter(x=>x.type===type&&!x.gone&&!x.vol).sort((a,b)=>a.z-b.z);   // les plus enfouis d'abord
    if(tas.length<besoin-slots.length)continue;
    const ids=tas.slice(0,besoin-slots.length).map(x=>x.id);
    for(let k=slots.length-1;k>=0;k--){st.tray.splice(slots[k],1);st.tids.splice(slots[k],1)}
    ids.forEach(i=>st.items[i].gone=true);
    st.queue=st.queue.slice();st.sizes=st.sizes.slice();st.queue.splice(q,1);st.sizes.splice(q,1);st.history=[];
    const ev=[];regler(st,ev);
    return{type,slots,ids,ev};
  }
  return null;
}
