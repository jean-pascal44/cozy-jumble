// Fenêtre de fin de niveau : translucide comme les paniers du haut de l'écran.
// Victoire : annonce du niveau suivant (nom du thème + un objet de ce thème tiré au hasard).
import {THEMES,theme} from '../data/themes.js';
import {FONTE} from '../config.js';
import {box,button,draw,inside,mmss} from '../render/common.js';
import {IMG,ST,X} from '../state.js';

// le niveau suivant est choisi une fois par fin de niveau (réinitialisé par restart())
function prochain(){
  if(!ST.fin){
    const t=THEMES[(ST.level+1)%THEMES.length],type=t.types[Math.random()*t.types.length|0];
    ST.fin={nom:t.nom,type,angle:(Math.random()-.5)*.3};
  }
  return ST.fin;
}
function titre(s,x,y,taille){
  X.save();X.font=FONTE(taille);X.textAlign='center';X.textBaseline='middle';
  X.shadowColor='rgba(40,20,5,.7)';X.shadowBlur=8;X.shadowOffsetY=2;X.fillStyle='#fff6e2';X.fillText(s,x,y,260);X.restore();
}
export function dessinerFin(){
  const {VW,VH,hud,G}=ST,gagne=G.status==='won';
  X.fillStyle='rgba(40,25,15,.62)';X.fillRect(0,0,VW,VH);
  const w=Math.min(300,VW-32),h=gagne?(ST.timed?322:300):210,x=VW/2-w/2,y=VH/2-h/2;
  box(x,y,w,h,24,'rgba(217,160,102,.45)','#8a5530');     // même matière que les paniers
  const cx=VW/2;
  titre(gagne?theme(ST.level).fin:G.status==='timeout'?'Temps écoulé !':'Plateau plein !',cx,y+38,24);
  if(gagne){
    titre('⭐ ⭐ ⭐',cx,y+80,28);
    let dy=y+112;
    if(ST.timed){titre('Il restait '+mmss(ST.left),cx,dy,15);dy+=24}
    const n=prochain(),bh=104;
    box(x+14,dy,w-28,bh,16,'rgba(255,246,226,.5)','#8a5530');
    X.save();X.shadowColor='rgba(0,0,0,.35)';X.shadowBlur=10;X.shadowOffsetY=4;draw(IMG[n.type],x+14+54,dy+bh/2,80,n.angle);X.restore();
    X.save();X.textAlign='center';X.textBaseline='middle';
    X.font=FONTE(13);X.fillStyle='#8a5530';X.fillText('Niveau suivant',x+14+54+(w-28-108)/2+27,dy+bh/2-20,w-28-120);
    X.font=FONTE(21);X.fillStyle='#5b3a24';X.fillText(n.nom,x+14+54+(w-28-108)/2+27,dy+bh/2+10,w-28-120);
    X.restore();
    hud.go={x:cx-90,y:y+h-62,w:180,h:46};button(hud.go,'Niveau suivant');
  }else{
    titre('Encore un essai ?',cx,y+84,18);
    hud.go={x:cx-90,y:y+h-70,w:180,h:46};button(hud.go,'Recommencer');
  }
}
export const tapFin=(x,y)=>inside(ST.hud.go,x,y);
