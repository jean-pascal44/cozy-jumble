// Mode « évènements » côté jeu : déroule le calendrier (events.js) pendant la partie, déclenche les effets sur les objets,
// les graphismes (render/fx.js, PixiJS) et les sons. Les règles pures et la garantie « la partie reste gagnable » sont dans events.js.
import {boucle,couper,play,precharger} from './audio.js';
import {AVIS,DUREES,TYPES,etat,garantir,melanger,planifier,pousser,secouerObjets} from './events.js';
import {rng} from './engine.js';
import * as fx from './render/fx.js';
import {ST,cv} from './state.js';

let boucles={},cur=null;

// à l'ouverture du mode : charge le calque graphique et les sons (sans bloquer le jeu)
export async function preparer(){
  precharger();
  if(await fx.chargerFx()){fx.redim()}
}
export const redim=()=>fx.redim();
export const infoTapis=fx.infoTapis;   // recette (window.__ev dans main.js)
export function reinit(){
  arreter();
  if(!ST.events||!ST.G){ST.ev=null;return}
  const graine=(Math.random()*1e9)|0;
  let plan=planifier(ST.level,rng(graine));
  // recette : ?evt=orage,vent impose les évènements (le premier démarre 2 s après le premier objet pris)
  const force=new URLSearchParams(location.search).get('evt');
  if(force){let t=2;plan=force.split(',').filter(k=>TYPES.includes(k)).map(type=>{const e={type,debut:t,avis:AVIS,duree:DUREES[type]};t+=AVIS+DUREES[type]+3;return e})}
  ST.ev={plan,t:0,vu:null,R:rng(graine+1)};
}
export function arreter(){
  cur=null;ST.seisme=0;
  for(const k in boucles)boucles[k].arreter();boucles={};
  fx.toutArreter();secousseEcran(0,0);
}
const secousseEcran=(x,y)=>{const t=x||y?`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`:'';cv.style.transform=t;const f=document.getElementById('fx');if(f)f.style.transform=t};
export const etatCourant=()=>ST.ev&&ST.ev.vu;   // {ev,phase,u} pour l'annonce

// appelé à chaque image où la partie avance (dt en secondes)
export function avancer(dt,now){
  const E=ST.ev;if(!E)return;
  E.t+=dt;
  const e=etat(E.plan,E.t);E.vu=e;
  const cle=e?e.ev.type+e.phase:null;
  if(cle!==(cur&&cur.cle)){
    if(cur&&cur.phase==='actif')terminer(cur);
    cur=e?{cle,ev:e.ev,phase:e.phase,h:null,t:0,nb:0,suivant:0}:null;
    if(cur){if(cur.phase==='avis')annoncer(cur);else demarrer(cur,now)}
  }
  if(cur&&cur.phase==='actif'){cur.t+=dt;en_cours(cur,e.u,dt,now)}
  for(const k in boucles){const b=boucles[k];if(b.vol!==b.dernier){b.dernier=b.vol;b.niveau(b.vol)}}
}
// démarre une boucle sonore rattachée à l'évènement en cours
function lancerBoucle(c,cle,nom,vol){const b=boucle(nom,vol);b.vol=vol;b.dernier=vol;boucles[cle]=b;(c.boucles=c.boucles||[]).push(cle)}
const jouer=(nom,vol,delai)=>play(nom,delai||0,vol||1);   // renvoie de quoi le couper (couper)
function annoncer(c){jouer('start-b',.8)}
function demarrer(c,now){
  const type=c.ev.type,G=ST.G,R=ST.ev.R;
  if(type==='melange'){
    const mv=melanger(G,R);jouer('ev-melange',1);
    if(mv)mv.forEach(m=>{G.items[m.i].mv={dx:m.dx,dy:m.dy,da:m.da,t0:now+R()*180,d:900}});
    c.h=fx.pret()?fx.melange():null;
  }else if(type==='seisme'){
    c.h=fx.pret()?fx.seisme():null;lancerBoucle(c,'seisme','ev-seisme',.9);
    c.secousses=[1.2,3.8,6.4].filter(t=>t<c.ev.duree-1.5);   // instants où quelques objets sont décalés
  }else if(type==='orage'){
    c.tonnerres=[];
    c.h=fx.pret()?fx.orage(()=>{c.tonnerres.push(jouer('ev-tonnerre',.6+Math.random()*.4,.25+Math.random()*1.1))}):null;
    lancerBoucle(c,'pluie','ev-pluie',.9);
  }else if(type==='vent'){
    c.h=fx.pret()?fx.vent():null;lancerBoucle(c,'vent','ev-vent',.08);
    c.rafales=[0,1,2,3].map(i=>1+i*2.6+Math.random()*.8).filter(t=>t<c.ev.duree-1.5);
  }else if(type==='pluie'){
    c.h=fx.pret()?fx.pluie(false):null;lancerBoucle(c,'pluie','ev-pluie',.75);c.mares=0;c.suivant=1.2;
  }else if(type==='neige'){
    c.h=fx.pret()?fx.neige():null;lancerBoucle(c,'vent','ev-vent',.3);c.tas=0;c.suivant=1.2;
  }
}
// objet restant au hasard (renvoie sa position dans la pièce)
function auHasard(R,libre){
  const l=ST.G.items.filter(i=>!i.gone);if(!l.length)return null;
  const p=l.filter(i=>!libre||l.every(o=>o===i||o.z<i.z||Math.hypot(o.x-i.x,o.y-i.y)>40));
  const it=(p.length?p:l)[Math.floor(R()*(p.length||l.length))];
  return{x:it.x+(R()-.5)*14,y:it.y+(R()-.5)*14};
}
function en_cours(c,u,dt,now){
  const type=c.ev.type,R=ST.ev.R,d=c.ev.duree;
  if(type==='orage'&&c.h)c.h.restant=d-c.t;   // plus d'éclair dans les dernières secondes
  if(type==='seisme'){
    while(c.secousses.length&&c.t>=c.secousses[0]){c.secousses.shift();
      const mv=secouerObjets(ST.G,R);if(mv)mv.forEach(m=>{ST.G.items[m.i].mv={dx:m.dx,dy:m.dy,da:m.da,t0:now+Math.random()*140,d:420}})}
    const t=c.t,amp=Math.min(1,t/.6,(d-t)/1.2);ST.seisme=Math.max(0,amp);if(c.h)c.h.intensite=ST.seisme;
    secousseEcran(Math.sin(now*.047)*3.5*ST.seisme,Math.cos(now*.059)*3*ST.seisme);
    c.suivant-=dt;if(c.suivant<=0&&ST.seisme>.5){c.suivant=.8+Math.random()*1.4;jouer('ev-pierre',.8)}
  }else if(type==='vent'){
    while(c.rafales.length&&c.t>=c.rafales[0]){
      c.rafales.shift();const dir=Math.random()<.5?-1:1,mv=pousser(ST.G,R,dir);
      if(mv)mv.forEach(m=>{ST.G.items[m.i].mv={dx:m.dx,dy:m.dy,da:m.da,t0:now+160+Math.random()*320,d:1100}});
      if(c.h)c.h.rafale(dir);
      if(boucles.vent)boucles.vent.vol=.95;c.reprise=c.t+1.6;
    }
    if(boucles.vent&&c.reprise&&c.t>c.reprise)boucles.vent.vol=.08;
  }else if(type==='pluie'||type==='neige'){
    const cle=type==='pluie'?'mares':'tas',max=type==='pluie'?4:3;
    if(c.h&&c[cle]<max&&c.t>=c.suivant&&d-c.t>3){
      const p=auHasard(R,type==='neige');
      if(p){const larg=ST.view.k*(type==='pluie'?115+R()*40:120+R()*35);fx.poserTapis(type==='pluie'?'mare':'neige',p.x,p.y,larg);c[cle]++;
      }   // pas de son quand une mare ou un tas apparaît
      c.suivant=c.t+(type==='pluie'?2.4:2.8)+R()*1.5;
    }
  }
}
function terminer(c){
  if(c.h&&c.h.fin)c.h.fin();
  const type=c.ev.type;
  if(c.tonnerres)c.tonnerres.forEach(t=>couper(t,.7));   // un tonnerre dure jusqu'à 14 s : on le coupe avec l'orage
  if(type==='seisme'){ST.seisme=0;secousseEcran(0,0)}
  if(type==='pluie')fx.fondreTapis('mare');
  if(type==='neige')fx.fondreTapis('neige');
  for(const k of c.boucles||[]){if(boucles[k]){boucles[k].arreter();delete boucles[k]}}
}
// une image du calque graphique : dt en secondes ; `montrer` = false pendant les fenêtres (menu, fin de niveau…)
export function dessiner(dt,montrer){fx.dessiner(dt,montrer)}
// l'annulation ramène un objet : on vérifie que la partie reste gagnable
export function apresAnnulation(){if(ST.ev)garantir(ST.G)}

// ----- doigt : balayer les mares et la neige -----
export function balayer(x0,y0,x1,y1){
  if(!ST.ev||!fx.pret())return false;
  const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/10));let r=null;
  for(let i=1;i<=n;i++){const q=fx.balayerEn(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,d/n);if(q==='oui')r='oui';else if(q&&!r)r=q}
  if(r==='oui'&&(performance.now()-dernierBalai>380)){dernierBalai=performance.now();play('ev-balai',0,.8)}
  return r==='oui';
}
let dernierBalai=0;
export const surMare=(x,y)=>ST.ev&&fx.pret()&&fx.surMare(x,y);
// un objet situé en (x,y) à l'écran est-il enseveli sous la neige ?
export function enseveli(x,y){const t=fx.pret()&&fx.neigeEn(x,y);if(t){fx.secouer(t);return true}return false}
