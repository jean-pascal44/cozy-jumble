// Confirmation (recommencer / retour accueil), aux couleurs du décor du niveau.
import {FONTE} from '../config.js';
import {theme} from '../data/themes.js';
import {box,draw,pilule,toile} from '../render/common.js';
import {IMG,ST,X} from '../state.js';
const teintes={};
export function teinte(nom){
  if(teintes[nom]!==undefined)return teintes[nom];
  const c=toile(1,1),x=c.getContext('2d');x.drawImage(IMG[nom],0,0,1,1);const [r,v,b]=x.getImageData(0,0,1,1).data;
  const M=Math.max(r,v,b),m=Math.min(r,v,b),d=M-m;let h=!d?30:M===r?((v-b)/d)%6:M===v?(b-r)/d+2:(r-v)/d+4;
  return teintes[nom]=Math.round((h*60+360)%360);
}
export function dessinerConfirmation(){
  const nom=theme(ST.level).bg,img=IMG[nom],h=teinte(nom),fonce=`hsl(${h},45%,24%)`,vif=`hsl(${h},55%,40%)`,[titreC,texteC,boutonC]={refaire:['Recommencer le niveau ?','La partie en cours sera perdue.','Recommencer'],
    accueil:['Retourner à l’ST.accueil ?','La partie en cours sera perdue.','Accueil']}[ST.confirmer];
  X.fillStyle=`hsla(${h},40%,10%,.66)`;X.fillRect(0,0,ST.VW,ST.VH);
  const w=Math.min(320,ST.VW-32),ht=292,x=ST.VW/2-w/2,y=ST.VH/2-ht/2,band=112;
  X.save();X.shadowColor='rgba(0,0,0,.45)';X.shadowBlur=24;X.shadowOffsetY=8;box(x,y,w,ht,24,`hsl(${h},60%,95%)`);X.restore();
  // bandeau : un morceau du décor du niveau en cours
  X.save();X.beginPath();X.roundRect(x,y,w,band,[24,24,0,0]);X.clip();const f=w/img.width;X.drawImage(img,x,y+band/2-img.height*f*.45,w,img.height*f);X.restore();
  box(x,y,w,ht,24,'rgba(0,0,0,0)',vif);
  const types=theme(ST.level).types;X.save();X.shadowColor='rgba(0,0,0,.4)';X.shadowBlur=12;X.shadowOffsetY=4;draw(IMG[types[0]],ST.VW/2,y+band-20,92);X.restore();
  const ligne=(s,dy,tl,c)=>{X.font=FONTE(tl);X.textAlign='center';X.textBaseline='middle';X.fillStyle=c;X.fillText(s,ST.VW/2,y+dy,w-28)};
  ligne(titreC,band+46,21,fonce);
  ligne(texteC,band+78,15,vif);
  const demi=(w-42)/2;
  ST.hud.non={x:x+16,y:y+ht-66,w:demi,h:48};ST.hud.oui={x:x+26+demi,y:y+ht-66,w:demi,h:48};
  pilule(ST.hud.non,'Continuer','#fff',fonce,16);
  pilule(ST.hud.oui,boutonC,vif,'#fff',16);
}
