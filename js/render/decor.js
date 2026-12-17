// Décor (fond de pièce, décor tournant, accueil), sprites avec ombre et masques de clic.
import {TOUR} from '../config.js';
import {THEMES,theme} from '../data/themes.js';
import {toile} from '../render/common.js';
import {neons,spooky} from '../render/zombie.js';
import {DIM,IMG,MASK,ST,X} from '../state.js';
import {store} from '../store.js';
// pièce à bords fondus + arrière-plan flou : calculés une seule fois, ensuite on ne fait que pivoter
export function fond(){
  const nom=theme(ST.level).bg,cle=nom+ST.VW+'x'+ST.VH;if(ST.fonds.cle===cle)return ST.fonds;
  const img=IMG[nom],d=Math.min(devicePixelRatio||1,2),f=Math.max(ST.VW/img.width,ST.VH/img.height)*.86,w=img.width*f,h=img.height*f;
  const piece=toile(w*d,h*d),x=piece.getContext('2d');x.drawImage(img,0,0,piece.width,piece.height);
  x.globalCompositeOperation='destination-out';const m=piece.width*.07;
  for(const [x0,y0,x1,y1,rx,ry,rw,rh] of [[0,0,m,0,0,0,m,piece.height],[piece.width,0,piece.width-m,0,piece.width-m,0,m,piece.height],[0,0,0,m,0,0,piece.width,m],[0,piece.height,0,piece.height-m,0,piece.height-m,piece.width,m]]){
    const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(rx,ry,rw,rh)}
  const petit=toile(24,24*ST.VH/ST.VW),p=petit.getContext('2d');p.drawImage(img,0,0,petit.width,petit.height);p.fillStyle='rgba(60,35,20,.25)';p.fillRect(0,0,petit.width,petit.height);
  return ST.fonds={cle,piece,flou:petit,w,h,k:w/1449};
}
// sprite avec son ombre déjà dessinée (bien moins coûteux qu'une ombre recalculée à chaque image)
export function sprite(type,libre,taille){
  const d=Math.min(devicePixelRatio||1,2),cle=type+libre+Math.round(taille);
  if(!ST.ombres[cle]){const c=toile(taille*1.3*d,taille*1.3*d),x=c.getContext('2d');x.shadowColor='rgba(60,30,10,.4)';x.shadowBlur=(libre?8:2)*d;x.shadowOffsetY=4*d;
    const dessin=()=>x.drawImage(libre?IMG[type]:DIM[type],taille*.15*d,taille*.15*d,taille*d,taille*d);
    dessin();ST.ombres[cle]=c}
  return ST.ombres[cle];
}
export function tirerVitrine(){
  const prec=store.get('vitrine',-1);let t;do t=Math.random()*THEMES.length|0;while(t===prec);store.set('vitrine',t);
  const reste=[...THEMES[t].types],objets=[];for(let i=0;i<6;i++)objets.push(reste.splice(Math.random()*reste.length|0,1)[0]);
  ST.vitrine={t,objets};
}
export function decor(now){
  const dt=Math.min(.1,Math.max(0,(now-ST.avantSpin)/1000));ST.avantSpin=now;
  if(ST.spin&&!ST.menu&&!ST.accueil&&ST.G.status==='play')ST.angle=(ST.angle+dt*2*Math.PI/TOUR)%(2*Math.PI);
  if(ST.accueil){const img=IMG[THEMES[ST.vitrine.t].bg],f=Math.max(ST.VW/img.width,ST.VH/img.height);X.drawImage(img,(ST.VW-img.width*f)/2,(ST.VH-img.height*f)/2,img.width*f,img.height*f);return}
  const F=fond(),a=ST.spin?ST.angle:0;
  if(ST.spin)X.drawImage(F.flou,0,0,ST.VW,ST.VH);
  else{const img=IMG[theme(ST.level).bg],f=Math.max(ST.VW/img.width,ST.VH/img.height);X.drawImage(img,(ST.VW-img.width*f)/2,(ST.VH-img.height*f)/2,img.width*f,img.height*f)}
  X.save();X.translate(ST.VW/2,ST.VH/2);X.rotate(a);
  if(ST.spin)X.drawImage(F.piece,-F.w/2,-F.h/2,F.w,F.h);
  if(spooky()){const f=ST.spin?F.k:Math.max(ST.VW/900,ST.VH/1600)*900/1449;neons(now,-1449*f/2,-2576*f/2,f)}
  X.restore();
}
export function preparer(types){
  for(const k in MASK)if(!types.includes(k)){delete MASK[k];delete DIM[k]}
  for(const t of types){if(MASK[t])continue;const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(IMG[t],0,0,200,200);MASK[t]=x.getImageData(0,0,200,200).data;
    const d=document.createElement('canvas');d.width=d.height=200;const y=d.getContext('2d');y.drawImage(c,0,0);y.globalCompositeOperation='source-atop';y.fillStyle='rgba(55,35,30,.5)';y.fillRect(0,0,200,200);DIM[t]=d}
}
