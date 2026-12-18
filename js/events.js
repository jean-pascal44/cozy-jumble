// Mode « évènements » : calendrier et effets sur les objets. Aucun accès au DOM (testable avec node).
// Garantie : un mélange ou une rafale ne rend jamais la partie impossible à gagner. On cherche d'abord une solution de la
// partie en cours (trouverSolution), puis on réordonne l'empilement pour que cette solution reste valable quelle que soit
// la nouvelle disposition : le premier objet à prendre est posé tout en haut, le deuxième juste en dessous, etc.
import {W,H} from './config.js';
import {trouverSolution} from './engine.js';

export const TYPES=['melange','seisme','orage','vent','pluie','neige'];
export const NOMS={melange:'Mélange !',seisme:'Tremblement de terre !',orage:'Orage !',vent:'Rafales de vent !',pluie:'Pluie !',neige:'Neige !'};
export const DUREES={melange:2,seisme:9,orage:14,vent:10,pluie:12,neige:14};   // secondes d'effet
export const AVIS=1.5;                                                  // secondes d'annonce avant l'effet
const GAP=12;                                                           // pause minimale entre deux évènements

// Calendrier d'une partie (en secondes de jeu écoulées) : 1 évènement aux niveaux 1 à 5, puis 2 ou 3 (parfois 1).
export function planifier(level,R){
  const int=n=>Math.floor(R()*n);
  const n=level<5?1:R()<.15?1:2+int(2);
  const pool=[...TYPES];for(let i=pool.length-1;i>0;i--){const j=int(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
  const plan=[];let t=15+R()*10;
  for(const type of pool.slice(0,n)){
    const duree=Math.round(DUREES[type]*(.85+R()*.3)*10)/10;
    plan.push({type,debut:t,avis:AVIS,duree});
    t+=AVIS+duree+GAP+R()*18;
  }
  return plan;
}
// l'évènement en cours à l'instant t : {ev, phase:'avis'|'actif', u:avancement 0..1 de la phase}
export function etat(plan,t){
  for(const ev of plan){
    if(t>=ev.debut&&t<ev.debut+ev.avis)return{ev,phase:'avis',u:(t-ev.debut)/ev.avis};
    if(t>=ev.debut+ev.avis&&t<ev.debut+ev.avis+ev.duree)return{ev,phase:'actif',u:(t-ev.debut-ev.avis)/ev.duree};
  }
  return null;
}

// ----- effets sur la disposition -----
const restants=G=>G.items.map((_,i)=>i).filter(i=>!G.items[i].gone);
// empile les objets restants dans l'ordre de la solution `S` (le premier à prendre est au sommet)
export function ordonner(G,S){S.forEach((i,r)=>{G.items[i].z=1000+S.length-r})}
// à appeler après une annulation : l'objet revenu doit retrouver une place compatible avec une solution
export function garantir(G){const S=trouverSolution(G);if(S)ordonner(G,S);return !!S}
// nouvelles positions bien réparties pour les objets restants (même principe que la génération d'un niveau)
function repartir(n,R){
  const pts=[];
  for(let i=0;i<n;i++){let best=-1,p=null;
    for(let k=0;k<30;k++){const c={x:34+R()*(W-68),y:34+R()*(H-68)};let d=1e9;for(const o of pts)d=Math.min(d,Math.hypot(o.x-c.x,o.y-c.y));if(d>best){best=d;p=c}}
    pts.push(p)}
  return pts;
}
// Mélange : les objets restants changent de place. Renvoie les déplacements [{i,dx,dy,da}] (écart ancien - nouveau, pour
// l'animation), ou null si on n'a pas pu garantir une solution (rien n'est alors modifié).
export function melanger(G,R){
  const S=trouverSolution(G);if(!S)return null;
  const idx=restants(G),pts=repartir(idx.length,R),mv=[];
  idx.forEach((i,k)=>{const it=G.items[i],p=pts[k],a=(R()-.5)*.8;mv.push({i,dx:it.x-p.x,dy:it.y-p.y,da:it.a-a});it.x=p.x;it.y=p.y;it.a=a});
  ordonner(G,S);return mv;
}
// Rafale : quelques objets sont poussés vers la gauche (dir=-1) ou la droite (dir=1). Même garantie que melanger.
export function pousser(G,R,dir){
  const S=trouverSolution(G);if(!S)return null;
  const idx=restants(G),mv=[],k=Math.min(idx.length,3+Math.floor(R()*4));
  for(let n=0;n<k;n++){
    const i=idx.splice(Math.floor(R()*idx.length),1)[0],it=G.items[i];
    const x=Math.min(W-34,Math.max(34,it.x+dir*(35+R()*45))),y=Math.min(H-34,Math.max(34,it.y+(R()-.5)*30)),a=it.a+dir*(.2+R()*.4);
    mv.push({i,dx:it.x-x,dy:it.y-y,da:it.a-a});it.x=x;it.y=y;it.a=a;
  }
  ordonner(G,S);return mv;
}
// Secousse : quelques objets (4 à 7, pas tous) sont décalés dans une direction quelconque. Même garantie que melanger.
export function secouerObjets(G,R){
  const S=trouverSolution(G);if(!S)return null;
  const idx=restants(G),mv=[],k=Math.min(idx.length,4+Math.floor(R()*4));
  for(let n=0;n<k;n++){
    const i=idx.splice(Math.floor(R()*idx.length),1)[0],it=G.items[i],ang=R()*Math.PI*2,d=18+R()*26;
    const x=Math.min(W-34,Math.max(34,it.x+Math.cos(ang)*d)),y=Math.min(H-34,Math.max(34,it.y+Math.sin(ang)*d)),a=it.a+(R()-.5)*.6;
    mv.push({i,dx:it.x-x,dy:it.y-y,da:it.a-a});it.x=x;it.y=y;it.a=a;
  }
  ordonner(G,S);return mv;
}
// tremblement de terre : décalage d'un objet (en unités de la pièce) à l'instant `ms`, pour une amplitude `amp` (≈ 0..1)
export function secousse(it,ms,amp){
  if(!amp)return{x:0,y:0};
  const f=it.id*1.7;
  return{x:amp*9*(Math.sin(ms*.021+f)+Math.sin(ms*.037+f*2.3))/2,y:amp*7*(Math.sin(ms*.025+f*1.3)+Math.sin(ms*.041+f*.7))/2};
}
