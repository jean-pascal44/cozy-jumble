// Annonce d'un évènement : une pastille (icône + nom) qui glisse sous les paniers, puis reste en version compacte avec une
// jauge du temps restant. Dessinée sur son propre canvas, au-dessus du calque graphique, pour rester lisible pendant la nuit.
import {FONTE,calme} from '../config.js';
import {NOMS} from '../events.js';
import {IMG,ST} from '../state.js';
import {etatCourant} from '../evenements.js';

let cv=null,x=null;
const out=u=>1-(1-u)**3;
function creer(){
  cv=Object.assign(document.createElement('canvas'),{id:'an'});Object.assign(cv.style,{pointerEvents:'none',zIndex:'2'});document.body.appendChild(cv);x=cv.getContext('2d');
}
export function dessinerAnnonce(montrer){
  if(!ST.events){if(cv){cv.remove();cv=x=null}return}
  if(!cv)creer();
  const d=ST.dpr;if(cv.width!==Math.round(ST.VW*d)||cv.height!==Math.round(ST.VH*d)){cv.width=Math.round(ST.VW*d);cv.height=Math.round(ST.VH*d);cv.style.width=ST.VW+'px';cv.style.height=ST.VH+'px'}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,ST.VW,ST.VH);
  const e=montrer&&!ST.accueil?etatCourant():null;if(!e)return;
  const {hud}=ST,type=e.ev.type,nom=NOMS[type],avis=e.phase==='avis';
  if(!avis&&type==='melange')return;   // le mélange se voit tout seul : la pastille part dès qu'il a lieu
  const w0=Math.min(hud.cw-24,avis?300:190),h0=avis?44:32,y0=hud.top+hud.bh+6;
  // entrée : la pastille descend en rebondissant ; sortie : elle se réduit en fin d'annonce
  const u=avis?e.u:1,ent=calme?1:out(Math.min(1,u*3)),z=avis?.85+.15*ent:1,pulse=avis&&!calme?1+.03*Math.sin(e.u*Math.PI*6):1;
  const cx=ST.VW/2,cy=y0+h0/2-(1-ent)*30;
  x.save();x.translate(cx,cy);x.scale(z*pulse,z*pulse);x.globalAlpha=Math.min(1,ent*1.4);
  // même matière translucide que les paniers du haut
  x.beginPath();x.roundRect(-w0/2,-h0/2,w0,h0,h0/2);x.fillStyle=avis?'rgba(217,160,102,.62)':'rgba(217,160,102,.45)';x.fill();
  x.lineWidth=2;x.strokeStyle='#8a5530';x.stroke();
  const ic=IMG['ev-'+type];if(ic)x.drawImage(ic,-w0/2+3,-h0/2+3,h0-6,h0-6);
  x.font=FONTE(avis?19:14);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff6e2';x.shadowColor='rgba(40,20,5,.75)';x.shadowBlur=6;x.shadowOffsetY=1;
  x.fillText(avis?nom:nom.replace(' !',''),(h0-6)/2+4,1,w0-h0-16);x.shadowColor='transparent';
  if(!avis&&type!=='melange'){const bw=w0-h0-6,rest=1-e.u;x.fillStyle='rgba(138,85,48,.25)';x.beginPath();x.roundRect(-w0/2+h0+0,h0/2-8,bw,4,2);x.fill();
    x.fillStyle='#f2785c';x.beginPath();x.roundRect(-w0/2+h0+0,h0/2-8,Math.max(0,bw*rest),4,2);x.fill()}
  x.restore();
}
