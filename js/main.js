// Point d'entrée : charge les images, prépare l'écran, branche les évènements, lance la boucle.
import {FONTE} from './config.js';
import {forcer} from './data/themes.js';
import {IMAGES} from './data/images.js';
import {amorcer} from './audio.js';
import {load,text} from './render/common.js';
import {tirerVitrine} from './render/decor.js';
import {makeFog} from './render/zombie.js';
import {ST,X,cv} from './state.js';
import {defiler} from './ui/apropos.js';
import {frame,layout,restart,tap} from './game.js';
import {balayer,surMare} from './evenements.js';

(async()=>{
  // Taille de la toile et écoute des changements dès le départ (avant le chargement des images), sinon la toile reste à 300x150.
  layout();addEventListener('resize',layout);addEventListener('orientationchange',layout);if(visualViewport)visualViewport.addEventListener('resize',layout);
  X.fillStyle='#96cdc3';X.fillRect(0,0,ST.VW,ST.VH);text('Chargement…',ST.VW/2,ST.VH/2,22);
  ST.test=new URLSearchParams(location.search).has('test');   // ?test : choix du thème en cours de partie (recette)
  await Promise.all(IMAGES.map(k=>load(k,'assets/img/'+k+'.webp')));
  try{await document.fonts.load(FONTE(20))}catch(e){}
  tirerVitrine();ST.fog=makeFog();forcer(ST.choix);layout();restart();
  // Un toucher posé sur une mare de pluie attend la fin du geste : si le doigt glisse, on balaie la mare au lieu de prendre l'objet dessous.
  let glisse=null,doigt=null,attente=null;
  const enJeu=()=>!ST.accueil&&!ST.menu&&!ST.confirmer&&ST.G&&ST.G.status==='play';
  cv.addEventListener('pointerdown',e=>{e.preventDefault();amorcer();glisse=e.clientY;doigt={x:e.clientX,y:e.clientY};
    if(enJeu()&&surMare(e.clientX,e.clientY))attente={x:e.clientX,y:e.clientY,bouge:false};else tap(e.clientX,e.clientY)});
  cv.addEventListener('pointermove',e=>{
    if(glisse!==null&&ST.apropos){defiler(glisse-e.clientY);glisse=e.clientY}
    if(doigt){if(attente&&Math.hypot(e.clientX-attente.x,e.clientY-attente.y)>10)attente.bouge=true;
      if(enJeu())balayer(doigt.x,doigt.y,e.clientX,e.clientY);doigt={x:e.clientX,y:e.clientY}}});
  const lever=()=>{if(attente&&!attente.bouge)tap(attente.x,attente.y);attente=null;doigt=null;glisse=null};
  addEventListener('pointerup',lever);
  addEventListener('pointercancel',()=>{attente=null;doigt=null;glisse=null});
  cv.addEventListener('wheel',e=>{if(ST.apropos){e.preventDefault();defiler(e.deltaY)}},{passive:false});
  if(ST.test){window.__ST=ST;import('./evenements.js').then(m=>window.__ev=m)}   // recette et tests automatisés
  window.__ready=true;   // repère pour les tests automatisés
  requestAnimationFrame(frame);
})();

if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
