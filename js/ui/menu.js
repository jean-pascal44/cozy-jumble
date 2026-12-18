// Choix du thème (mode test : ouvrir le jeu avec ?test dans l'URL).
import {THEMES} from '../data/themes.js';
import {box,button,text} from '../render/common.js';
import {IMG,ST,X} from '../state.js';
export const PAR_PAGE=16;   // thèmes par page (2 colonnes × 8 lignes)
export function drawMenu(){
  const pages=Math.ceil(THEMES.length/PAR_PAGE),pg=ST.menuPage=Math.min(ST.menuPage||0,pages-1),debut=pg*PAR_PAGE,liste=THEMES.slice(debut,debut+PAR_PAGE),
    n=Math.ceil(liste.length/2)+3,pas=Math.min(52,(ST.VH-110)/n),w=Math.min(340,ST.VW-20),h=n*pas+62,x=ST.VW/2-w/2,y=ST.VH/2-h/2,demi=(w-30)/2;
  X.fillStyle='rgba(40,25,15,.6)';X.fillRect(0,0,ST.VW,ST.VH);box(x,y,w,h,22,'#fff6e2','#a9713f');text('Choisir un thème',ST.VW/2,y+28,19);
  const noms=['Automatique (selon le niveau)',...liste.map(t=>t.nom)];
  ST.hud.choix=noms.map((nom,k)=>{const i=k?debut+k:0,r=k?{x:x+12+((k-1)%2)*(demi+6),y:y+52+(1+((k-1)>>1))*pas,w:demi,h:pas-6}:{x:x+12,y:y+52,w:w-24,h:pas-6},sel=i-1===ST.choix;
    r.i=i;
    box(r.x,r.y,r.w,r.h,12,sel?'#d9a066':'#fff','#a9713f');
    const v=Math.min(38,r.h-8);
    if(k)X.drawImage(IMG[THEMES[i-1].bg],150,400,600,600,r.x+5,r.y+(r.h-v)/2,v,v);
    text((sel?'✓ ':'')+nom,k?r.x+(r.w+v+5)/2:r.x+r.w/2,r.y+r.h/2+1,k?13:14);return r});
  const yp=y+52+(n-2)*pas;
  ST.hud.prev={x:x+12,y:yp,w:demi,h:pas-6};ST.hud.next={x:x+18+demi,y:yp,w:demi,h:pas-6};
  button(ST.hud.prev,'◀ '+(pg>0?'Page '+pg:'—'));button(ST.hud.next,pg<pages-1?'Page '+(pg+2)+' ▶':'— ▶');
  ST.hud.spin={x:x+12,y:y+52+(n-1)*pas,w:demi,h:pas-6};button(ST.hud.spin,'🔄 Tourne : '+(ST.spin?'Oui':'Non'));
  ST.hud.home={x:x+18+demi,y:ST.hud.spin.y,w:demi,h:pas-6};button(ST.hud.home,'🏠 Accueil');
}
