// Sons du jeu : échantillons libres de droits (voir assets/audio/credits.json et « À propos »).
// Effets : Web Audio (décodés une fois, rejouables sans délai). Musique d'ambiance : élément <audio> en boucle.
import {ST} from './state.js';

const DOSSIER='assets/audio/';
const EFFETS=['click','back','refuse','pick-basket','pick-tray','basket-done','win-a','win-b','lose','timeout','tick','start-a','start-b',
  'zombie-1','zombie-2','zombie-3','zombie-4','zombie-5'];
const VOLUME={zombie:.5,tick:1.3};   // réglages de niveau par son (1 par défaut)

let AC=null;const buffers={};
function contexte(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
  if(AC.state==='suspended')AC.resume().catch(()=>{});
  return AC;
}
async function charger(nom){
  if(buffers[nom]!==undefined)return;
  buffers[nom]=null;
  try{
    const r=await fetch(DOSSIER+nom+'.mp3'),a=await r.arrayBuffer();
    buffers[nom]=await new Promise((ok,ko)=>contexte().decodeAudioData(a,ok,ko));
  }catch(e){delete buffers[nom]}
}
// à appeler au premier geste du joueur (les navigateurs interdisent le son avant)
export function amorcer(){if(contexte())EFFETS.forEach(charger)}

// joue un effet ; `delai` en secondes, `vol` multiplicateur
export function play(nom,delai=0,vol=1){
  if(!ST.sound)return;
  if(nom==='zombie')nom='zombie-'+(1+Math.random()*5|0);
  const ac=contexte(),b=buffers[nom];
  if(!ac||!b){charger(nom);return}
  const s=ac.createBufferSource(),g=ac.createGain();
  s.buffer=b;g.gain.value=vol*(VOLUME[nom.replace(/-\d+$/,'')]??1);
  s.connect(g).connect(ac.destination);s.start(ac.currentTime+delai);
}

// ----- musique d'ambiance : un morceau par décor (assets/music/<décor>.mp3, crédits dans « À propos ») -----
const morceaux={};let courant=null,courantCle=null;
// écran d'accueil : 5 morceaux tirés au hasard (jamais deux fois de suite), enchaînés sans fin
const ACCUEIL=5;let accueil=null,dernier=0;
function morceauAccueil(){
  if(!accueil){
    accueil=Object.assign(new Audio(),{volume:.5,preload:'auto'});
    accueil.addEventListener('ended',()=>{morceauAccueil();accueil.play().catch(()=>{})});
  }
  let n;do n=1+Math.random()*ACCUEIL|0;while(n===dernier);
  dernier=n;accueil.src='assets/music/accueil-'+n+'.mp3';
  return accueil;
}
// joue le morceau du décor `cle` (en boucle) ; `null` coupe la musique
export function musique(cle){
  if(!cle||!ST.sound||document.hidden){if(courant&&!courant.paused)courant.pause();return}
  if(cle!==courantCle){
    if(courant)courant.pause();
    courantCle=cle;
    courant=cle==='accueil'?morceauAccueil():morceaux[cle]||(morceaux[cle]=Object.assign(new Audio('assets/music/'+cle+'.mp3'),{loop:true,volume:.5,preload:'auto'}));
  }
  if(courant.paused)courant.play().catch(()=>{});
}
// position de lecture en millisecondes pour caler les éclats du thème Disco (null si la musique du Disco ne joue pas)
export const positionMusique=()=>courantCle==='disco'&&courant&&!courant.paused?courant.currentTime*1000:null;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&courant)courant.pause()});
