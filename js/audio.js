// Sons du jeu : échantillons libres de droits (voir assets/audio/credits.json et « À propos »).
// Effets : Web Audio (décodés une fois, rejouables sans délai). Musique du thème Disco : élément <audio> en boucle.
import {ST} from './state.js';

const DOSSIER='assets/audio/';
const EFFETS=['click','back','refuse','pick-basket','pick-tray','basket-done','win-a','win-b','lose','timeout','tick','start-a','start-b',
  'zombie-1','zombie-2','zombie-3','zombie-4','zombie-5'];
const VOLUME={zombie:.5,tick:.6};   // réglages de niveau par son (1 par défaut)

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

// ----- musique d'ambiance (Disco) -----
let musique=null;
export function musiqueDisco(actif){
  if(actif&&ST.sound){
    if(!musique){musique=new Audio(DOSSIER+'disco-loop.mp3');musique.loop=true;musique.volume=.55;musique.preload='auto'}
    if(musique.paused)musique.play().catch(()=>{});
  }else if(musique&&!musique.paused)musique.pause();
}
// position de lecture de la musique en millisecondes (null si elle ne joue pas)
export const positionMusique=()=>musique&&!musique.paused?musique.currentTime*1000:null;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&musique)musique.pause()});
