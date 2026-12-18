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

(async()=>{
  // Taille de la toile et écoute des changements dès le départ (avant le chargement des images), sinon la toile reste à 300x150.
  layout();addEventListener('resize',layout);addEventListener('orientationchange',layout);if(visualViewport)visualViewport.addEventListener('resize',layout);
  X.fillStyle='#96cdc3';X.fillRect(0,0,ST.VW,ST.VH);text('Chargement…',ST.VW/2,ST.VH/2,22);
  ST.test=new URLSearchParams(location.search).has('test');   // ?test : choix du thème en cours de partie (recette)
  await Promise.all(IMAGES.map(k=>load(k,'assets/img/'+k+'.webp')));
  try{await document.fonts.load(FONTE(20))}catch(e){}
  tirerVitrine();ST.fog=makeFog();forcer(ST.choix);layout();restart();
  let glisse=null;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();amorcer();glisse=e.clientY;tap(e.clientX,e.clientY)});
  cv.addEventListener('pointermove',e=>{if(glisse!==null&&ST.apropos){defiler(glisse-e.clientY);glisse=e.clientY}});
  addEventListener('pointerup',()=>{glisse=null});
  addEventListener('pointercancel',()=>{glisse=null});
  cv.addEventListener('wheel',e=>{if(ST.apropos){e.preventDefault();defiler(e.deltaY)}},{passive:false});
  window.__ready=true;   // repère pour les tests automatisés
  requestAnimationFrame(frame);
})();

if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
