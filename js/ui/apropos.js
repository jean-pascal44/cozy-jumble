// Fenêtre « À propos » : auteur, version et crédits des sons / musiques libres de droits (assets/audio/credits.json).
import {DATE,FONTE,VERSION} from '../config.js';
import {box,inside,pilule} from '../render/common.js';
import {ST,X} from '../state.js';
import {play} from '../audio.js';

let credits=null,defil=0,lignes=[],largeurMiseEnPage=0,hauteurContenu=0,zone=null;

async function chargerCredits(){
  credits=[];
  try{credits=await (await fetch('assets/audio/credits.json')).json()}catch(e){console.error('credits.json illisible',e)}
  largeurMiseEnPage=0;
}
// découpe un texte en lignes qui tiennent dans `w` pixels
function decouper(s,taille,w){
  X.font=FONTE(taille);const res=[];let cur='';
  // un mot plus long que la ligne (une adresse web) est coupé en morceaux qui tiennent
  const mots=s.split(' ').flatMap(m=>{
    const morceaux=[];
    while(X.measureText(m).width>w){let n=m.length-1;while(n>1&&X.measureText(m.slice(0,n)).width>w)n--;morceaux.push(m.slice(0,n));m=m.slice(n)}
    return [...morceaux,m];
  });
  for(const m of mots){const t=cur?cur+' '+m:m;if(cur&&X.measureText(t).width>w){res.push(cur);cur=m}else cur=t}
  if(cur)res.push(cur);return res;
}
function mettreEnPage(w){
  lignes=[];let y=0;
  const ajouter=(s,taille,couleur,avant=0)=>{y+=avant;for(const l of decouper(s,taille,w)){lignes.push({s:l,taille,couleur,y:y+taille/2});y+=taille*1.3}};
  ajouter('Sons et musique libres de droits',17,'#f2785c');
  for(const c of credits||[]){
    ajouter(c.titre,14,'#5b3a24',10);
    ajouter(c.auteur+' · '+c.licence,13,'#8a6a52',2);
    if(c.modifications&&c.modifications!=='Aucune')ajouter('Modifications : '+c.modifications,12,'#8a6a52',1);
    ajouter(c.url.replace(/^https?:\/\//,''),12,'#4a7fb5',1);
    if(c.licenceUrl)ajouter(c.licenceUrl.replace(/^https?:\/\//,''),12,'#4a7fb5',1);
    for(const t of c.pistes||[])ajouter(t.decor+' : « '+t.titre+' »',12,'#5b3a24',1);
  }
  ajouter('Police Fredoka (SIL Open Font License 1.1)',13,'#5b3a24',16);
  ajouter('Effets du mode Événements : PixiJS 8 (licence MIT, pixijs.com)',13,'#5b3a24',8);
  ajouter('Version '+VERSION+' · '+DATE,13,'#8a6a52',12);
  hauteurContenu=y;largeurMiseEnPage=w;
}
export function defiler(dy){if(zone)defil=Math.max(0,Math.min(Math.max(0,hauteurContenu-zone.h),defil+dy))}

export function dessinerApropos(){
  if(!credits)chargerCredits();
  const {VW,VH}=ST;
  X.fillStyle='rgba(40,25,15,.65)';X.fillRect(0,0,VW,VH);
  const bw=Math.min(340,VW-24),bh=Math.min(VH-40,480),bx=VW/2-bw/2,by=VH/2-bh/2;
  box(bx,by,bw,bh,24,'#fff6e2','#a9713f');
  const centre=(s,dy,tl,c)=>{X.font=FONTE(tl);X.textAlign='center';X.textBaseline='middle';X.fillStyle=c;X.fillText(s,VW/2,by+dy,bw-28)};
  centre('Cozy Jumble',36,28,'#f2785c');
  zone={x:bx+16,y:by+66,w:bw-32,h:bh-66-118};
  if(largeurMiseEnPage!==zone.w)mettreEnPage(zone.w);
  defiler(0);
  X.save();X.beginPath();X.rect(zone.x,zone.y,zone.w,zone.h);X.clip();
  X.textAlign='center';X.textBaseline='middle';
  for(const l of lignes){X.font=FONTE(l.taille);X.fillStyle=l.couleur;X.fillText(l.s,zone.x+zone.w/2,zone.y+l.y-defil)}
  X.restore();
  if(hauteurContenu>zone.h){   // petite barre de défilement
    const k=zone.h/hauteurContenu,bhh=Math.max(24,zone.h*k),ty=zone.y+(zone.h-bhh)*(defil/(hauteurContenu-zone.h));
    box(bx+bw-9,ty,4,bhh,2,'rgba(138,85,48,.5)');
  }
  centre('Visuels générés par IA (Gemini)',bh-90,14,'#8a6a52');
  centre('Un jeu conçu par hypo59',bh-68,15,'#5b3a24');
  ST.hud.fermer={x:VW/2-70,y:by+bh-54,w:140,h:42};pilule(ST.hud.fermer,'Fermer','#f2785c','#fff',17);
}
export function tapApropos(x,y){
  if(inside(ST.hud.fermer,x,y)){ST.apropos=false;defil=0;play('click')}
}
