// Choix du thème (mode test : ouvrir le jeu avec ?test dans l'URL).
import {THEMES} from '../data/themes.js';
import {box,button,text} from '../render/common.js';
import {IMG,ST,X} from '../state.js';
export function drawMenu(){
  const noms=['Automatique (selon le niveau)',...THEMES.map(t=>t.nom)],n=Math.ceil(THEMES.length/2)+2,pas=Math.min(52,(ST.VH-110)/n),w=Math.min(340,ST.VW-20),h=n*pas+62,x=ST.VW/2-w/2,y=ST.VH/2-h/2,demi=(w-30)/2;
  X.fillStyle='rgba(40,25,15,.6)';X.fillRect(0,0,ST.VW,ST.VH);box(x,y,w,h,22,'#fff6e2','#a9713f');text('Choisir un thème',ST.VW/2,y+28,19);
  ST.hud.choix=noms.map((nom,i)=>{const r=i?{x:x+12+((i-1)%2)*(demi+6),y:y+52+(1+((i-1)>>1))*pas,w:demi,h:pas-6}:{x:x+12,y:y+52,w:w-24,h:pas-6},sel=i-1===ST.choix;
    box(r.x,r.y,r.w,r.h,12,sel?'#d9a066':'#fff','#a9713f');
    const v=Math.min(38,r.h-8);
    if(i)X.drawImage(IMG[THEMES[i-1].bg],150,400,600,600,r.x+5,r.y+(r.h-v)/2,v,v);
    text((sel?'✓ ':'')+nom,i?r.x+(r.w+v+5)/2:r.x+r.w/2,r.y+r.h/2+1,i?13:14);return r});
  ST.hud.spin={x:x+12,y:y+52+(n-1)*pas,w:demi,h:pas-6};button(ST.hud.spin,'🔄 Tourne : '+(ST.spin?'Oui':'Non'));
  ST.hud.home={x:x+18+demi,y:ST.hud.spin.y,w:demi,h:pas-6};button(ST.hud.home,'🏠 Accueil');
}
