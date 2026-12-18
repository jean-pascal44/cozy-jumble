// Calque graphique des évènements (PixiJS, chargé à la demande) : un second canvas superposé au jeu, qui ne reçoit aucun toucher.
// Chaque effet est un objet {maj(dt), fin(), mort} ; fx.js ne connaît pas les règles du jeu (voir ../evenements.js).
import {TRAY,calme} from '../config.js';
import {zoom} from './common.js';
import {IMG,ST} from '../state.js';
import {S} from '../config.js';

export let P=null,app=null;
let couches=null,effets=[],tex={},tapis=[],depuis=0;
const R=Math.random,rnd=(a,b)=>a+R()*(b-a),sortie=u=>1-(1-u)**3,rebond=u=>{const c=1.70158+1;return 1+c*(u-1)**3+1.70158*(u-1)**2};
const bornes=(v,a,b)=>Math.min(b,Math.max(a,v));

// ---------- démarrage ----------
export async function chargerFx(){
  if(app)return true;
  if(P===false)return false;
  try{
    P=await import('../../assets/vendor/pixi-fx.js');
    const canvas=Object.assign(document.createElement('canvas'),{id:'fx'});
    Object.assign(canvas.style,{pointerEvents:'none',display:'none',zIndex:'1'});document.body.appendChild(canvas);
    const a=new P.Application();
    await a.init({canvas,width:ST.VW,height:ST.VH,resolution:ST.dpr,autoDensity:true,backgroundAlpha:0,antialias:false,autoStart:false,sharedTicker:false,preference:'webgl'});
    a.ticker.stop();
    app=a;fabriquer();
    couches={};for(const n of ['sols','nuit','air','eclairs','voile']){couches[n]=new P.Container();app.stage.addChild(couches[n])}
    return true;
  }catch(e){console.warn('Calque graphique indisponible :',e);P=false;app=null;return false}
}
export const pret=()=>!!app;
export function redim(){if(app){app.renderer.resolution=ST.dpr;app.renderer.resize(ST.VW,ST.VH)}}
// textures dessinées en 2D (aucune image à charger)
function toile(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);return P.Texture.from(c)}
function fabriquer(){
  tex.blanc=P.Texture.WHITE;
  tex.goutte=toile(4,40,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.9)');x.fillStyle=g;x.beginPath();x.roundRect(1,0,2,h,1);x.fill()});
  tex.rond=toile(32,32,(x,w,h)=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
  tex.anneau=toile(96,96,(x)=>{x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3;x.beginPath();x.ellipse(48,48,44,44,0,0,7);x.stroke()});
  tex.etoile=toile(40,40,(x)=>{x.fillStyle='#fff';x.shadowColor='#fff';x.shadowBlur=6;x.beginPath();for(let i=0;i<8;i++){const r=i%2?4:17,a=i*Math.PI/4;x.lineTo(20+Math.sin(a)*r,20-Math.cos(a)*r)}x.closePath();x.fill()});
  tex.trait=toile(220,6,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.roundRect(0,1,w,4,2);x.fill()});
  tex.feuille=toile(34,20,(x)=>{x.fillStyle='#fff';x.beginPath();x.moveTo(2,10);x.quadraticCurveTo(14,-4,32,10);x.quadraticCurveTo(14,24,2,10);x.fill();x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.5;x.beginPath();x.moveTo(2,10);x.lineTo(30,10);x.stroke()});
  for(const k of ['mare1','mare2','mare3','neige1','neige2','neige3','eclair1','eclair2'])if(IMG['ev-'+k])tex[k]=P.Texture.from(IMG['ev-'+k]);
}
// ---------- outils ----------
const sprite=(t,c,o={})=>{const s=new P.Sprite(tex[t]);s.anchor.set(.5);Object.assign(s,o);c.addChild(s);return s};
const zone=()=>{const y=ST.hud.top+ST.hud.bh+4;return{x:0,y,w:ST.VW,h:Math.max(10,ST.hud.ty-4-y)}};
const ecran=(rx,ry)=>({x:ST.view.x+rx*ST.view.k,y:ST.view.y+ry*ST.view.k});
// un effet : maj(dt) à chaque image ; fin() déclenche la sortie en fondu ; mort=true quand il peut être retiré
function ajouter(e){effets.push(e);return e}
export const actif=()=>effets.length>0||tapis.length>0;
export function visible(v){if(app)app.canvas.style.display=v&&actif()?'block':'none'}
export function dessiner(dt,montrer){
  if(!app)return;
  depuis+=dt;
  for(const e of effets)e.maj(dt);
  effets=effets.filter(e=>{if(e.mort)e.detruire&&e.detruire();return!e.mort});
  majTapis(dt);
  app.canvas.style.display=montrer&&actif()?'block':'none';
  if(montrer&&actif())app.renderer.render(app.stage);
}
export function toutArreter(){for(const e of effets){e.mort=true;e.detruire&&e.detruire()}effets=[];for(const t of tapis)t.spr.destroy();tapis=[]}
// ouverture / fermeture progressive d'un effet : niv va de 0 à 1 en `d` secondes, puis redescend après fin()
function enveloppe(e,d=1){e.niv=0;e.fini=false;e.avance=dt=>{e.niv=bornes(e.niv+(e.fini?-1:1)*dt/d,0,1);if(e.fini&&e.niv===0)e.mort=true};e.fin=()=>{e.fini=true}}

// ---------- tapis : mares de pluie et tas de neige (posés sur les objets, balayables au doigt) ----------
// rx, ry : position dans la pièce ; larg : largeur à l'écran (px) ; type : 'mare' | 'neige'
export function poserTapis(type,rx,ry,larg){
  const t={type,rx,ry,larg,vie:1,age:0,spr:null,fonte:false,pret:type==='mare',bond:0,ondes:0};
  const nom=type+(1+(R()*3|0));
  t.spr=sprite(nom,couches.sols);t.spr.scale.set(0);t.base=larg/tex[nom].width;t.spr.rotation=type==='mare'?rnd(-.15,.15):0;
  if(R()<.5)t.sx=-1;else t.sx=1;
  tapis.push(t);return t;
}
// le tapis est « retiré » : petit nuage d'étoiles ou d'éclaboussures
function eclats(t,n,teinte){const c=ecran(t.rx,t.ry);rafale(couches.air,c.x,c.y,n,teinte)}
function rafale(c,x,y,n,teinte){
  const ps=[];for(let i=0;i<n;i++){const s=sprite(teinte===0xffffff?'etoile':'rond',c,{x,y,tint:teinte,alpha:1});const a=R()*7,v=rnd(60,200);s.scale.set(rnd(.25,.6));ps.push({s,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,t:0,d:rnd(.5,.9)})}
  ajouter({mort:false,maj(dt){let vivant=false;for(const p of ps){p.t+=dt;if(p.t<p.d){vivant=true;p.s.x+=p.vx*dt;p.s.y+=p.vy*dt;p.vy+=380*dt;p.s.alpha=1-p.t/p.d}else p.s.visible=false}if(!vivant)this.mort=true},detruire(){ps.forEach(p=>p.s.destroy())}});
}
function majTapis(dt){
  for(const t of tapis){
    t.age+=dt;const c=ecran(t.rx,t.ry);t.spr.x=c.x;t.spr.y=c.y;
    if(t.fonte)t.vie-=dt*.4;
    t.bond=Math.max(0,t.bond-dt*3);
    const k=t.base*(t.sx||1);
    if(t.type==='neige'){
      const g=sortie(bornes(t.age/3,0,1));                       // la neige s'amoncelle pendant 3 s
      if(!t.pret&&t.age>=3){t.pret=true;eclats(t,7,0xffffff)}    // puis elle devient déblayable
      const resp=t.pret?1+.025*Math.sin(depuis*3+t.rx):1;
      const e=g*(.45+.55*t.vie)*resp*(1+.08*Math.sin(t.bond*Math.PI*1.5));
      t.spr.scale.set(k*e,Math.abs(k)*e);t.spr.alpha=bornes(t.vie*3,0,1)*(t.pret?1:.88);
    }else{
      const g=rebond(bornes(t.age/.9,0,1));
      const e=Math.max(0,g)*(.4+.6*t.vie)*(1+.02*Math.sin(depuis*2+t.rx));
      t.spr.scale.set(k*e,Math.abs(k)*e*.95);t.spr.alpha=.93*bornes(t.vie*3,0,1);
      t.ondes-=dt;if(t.ondes<=0&&t.age>.8&&!t.fonte){t.ondes=rnd(.5,1.3);onde(t)}
    }
  }
  tapis=tapis.filter(t=>{if(t.vie>0)return true;t.spr.destroy();return false});
}
function onde(t){
  const c=ecran(t.rx+rnd(-.2,.2)*t.larg/ST.view.k,t.ry+rnd(-.12,.12)*t.larg/ST.view.k);
  const s=sprite('anneau',couches.sols,{x:c.x,y:c.y,alpha:.7,tint:0xffffff});s.scale.set(.05);let u=0;
  ajouter({mort:false,maj(dt){u+=dt/1.1;s.scale.set(.05+.32*u,(.05+.32*u)*.6);s.alpha=.6*(1-u);if(u>=1)this.mort=true},detruire(){s.destroy()}});
}
// le doigt passe en (x,y) sur une distance d : retire du tapis. Renvoie 'oui' si on a déblayé, 'trop tot' si la neige n'est pas prête.
export function balayerEn(x,y,d){
  let res=null;
  for(const t of tapis){
    if(t.fonte||t.vie<=0)continue;
    const c=ecran(t.rx,t.ry),rx=t.larg*.5,ry=t.larg*(t.type==='mare'?.34:.3);
    if(((x-c.x)/rx)**2+((y-c.y)/ry)**2>1)continue;
    if(!t.pret){t.bond=1;res=res||'trop tot';continue}
    t.vie-=d/(t.larg*1.1);res='oui';
    if(R()<.5)rafale(couches.air,x,y,2,t.type==='neige'?0xffffff:0xa9c8e6);
    if(t.vie<=0)eclats(t,t.type==='neige'?10:8,t.type==='neige'?0xffffff:0xa9c8e6);
  }
  return res;
}
// un toucher en (x,y) tombe-t-il dans une mare (on attend alors de savoir si c'est un balayage) ?
export function surMare(x,y){return tapis.some(t=>{if(t.type!=='mare'||t.fonte)return false;const c=ecran(t.rx,t.ry);return((x-c.x)/(t.larg*.5))**2+((y-c.y)/(t.larg*.34))**2<1})}
// une tas de neige recouvre-t-il le point (x,y) de l'écran ? (renvoie le tas : l'objet dessous est alors intouchable)
export function neigeEn(x,y){return tapis.find(t=>{if(t.type!=='neige'||t.fonte||t.vie<=0)return false;const c=ecran(t.rx,t.ry);return((x-c.x)/(t.larg*.46))**2+((y-c.y)/(t.larg*.3))**2<1})||null}
export const infoTapis=()=>tapis.map(t=>({type:t.type,pret:t.pret,vie:+t.vie.toFixed(2),...ecran(t.rx,t.ry)}));   // recette
export const secouer=t=>{t.bond=1};
export function fondreTapis(type){for(const t of tapis)if(t.type===type)t.fonte=true}

// ---------- pluie et neige : particules qui tombent ----------
const densite=()=>bornes(ST.VW*ST.VH/(390*800),.5,1.3);
export function pluie(forte){
  const z=zone(),c=new P.Container();couches.air.addChild(c);
  const voile=sprite('blanc',couches.nuit,{tint:0x5b6e86,alpha:0});voile.anchor.set(0);
  const n=Math.round((forte?260:170)*densite()),gs=[];let acc=0;
  for(let i=0;i<n;i++){const s=sprite('goutte',c,{x:R()*(ST.VW+200),y:R()*ST.VH,tint:forte?0xc9dcf5:0xd7e6fa});s.anchor.set(.5,1);s.rotation=.2;gs.push({s,v:rnd(1000,1500),l:rnd(.5,1)})}
  const e={mort:false,maj(dt){
    this.avance(dt);const Z=zone();voile.position.set(0,Z.y);voile.width=Z.w;voile.height=Z.h;voile.alpha=this.niv*(forte?0:.26);
    for(const g of gs){g.s.y+=g.v*dt;g.s.x-=g.v*dt*.2;if(g.s.y>ST.VH+40){g.s.y=-40;g.s.x=R()*(ST.VW+200)}if(g.s.x<-30)g.s.x+=ST.VW+200;
      g.s.alpha=this.niv*g.l*.55;g.s.scale.set(1,g.l*(.7+g.v/3000))}
    // des « plics » sur le bord haut des cases du plateau, en bas de l'écran
    acc+=dt*(forte?26:18)*this.niv;
    for(;acc>=1;acc--){
      const cs=cibles(),tot=cs.reduce((t,c)=>t+c.w,0);let k=R()*tot,c=cs[0];for(const q of cs){if(k<q.w){c=q;break}k-=q.w}
      const dx=c.r*.5+R()*(c.w-c.r),yo=dx<c.r?c.r-Math.sqrt(c.r**2-(c.r-dx)**2):dx>c.w-c.r?c.r-Math.sqrt(c.r**2-(dx-(c.w-c.r))**2):0;
      plic(couches.air,c.x+dx,c.y+yo,R()<.3)}
  },detruire(){c.destroy({children:true});voile.destroy()}};
  enveloppe(e,1);return ajouter(e);
}
// un « plic » : petit anneau aplati qui s'étale sur le bord d'une case, avec deux gouttelettes qui rebondissent
function plic(c,x,y,gros){
  const an=sprite('anneau',c,{x,y,alpha:.95,tint:0x5f93d0}),gt=[0,1].map(()=>sprite('rond',c,{x,y,tint:0x5f93d0,alpha:.95}));
  const vs=gt.map(()=>({vx:rnd(-40,40),vy:-rnd(70,130)}));gt.forEach(g=>g.scale.set(rnd(.16,.28)*(gros?1.4:1)));let u=0;const E=gros?1.7:1;
  ajouter({mort:false,maj(dt){u+=dt/.4;const t=u*.4;an.scale.set((.05+.24*u)*E,(.05+.24*u)*E*.38);an.alpha=.95*Math.max(0,1-u);
    gt.forEach((g,i)=>{g.x+=vs[i].vx*dt;g.y+=vs[i].vy*dt;vs[i].vy+=520*dt;g.alpha=Math.max(0,.9*(1-u))});if(u>=1)this.mort=true},detruire(){an.destroy();gt.forEach(g=>g.destroy())}});
}
// La neige s'accumule sur le haut des cases du plateau et des boutons du bas de l'écran. Chaque relief épouse le contour arrondi
// de sa cible, avec sa propre épaisseur, son propre retard et sa propre vitesse ; la forme est redessinée à mesure qu'elle grossit.
// éléments d'interface qui reçoivent neige et gouttes : cases du plateau, boutons du bas, paniers et pastilles du haut
function cibles(){
  const h=ST.hud,r=[];
  for(let s=0;s<TRAY;s++){const c=h.slot/2-2,x=h.cx+(h.cw-TRAY*h.slot)/2+s*h.slot+h.slot/2-c;r.push({x,y:h.ty+h.slot/2-c,w:2*c,r:10,hmax:8})}
  for(const b of [h.undo,h.redo,h.theme])r.push({x:b.x,y:b.y,w:b.w,r:14,hmax:10});
  // haut de l'écran : les trois paniers, puis la pastille du niveau, celle du compteur et le bouton du son (mêmes cotes que game.js)
  for(let k=0;k<3;k++)r.push({x:h.cx+10+k*(h.bw+10),y:h.top,w:h.bw,r:16,hmax:9});
  const gauche=h.cx+118,droite=h.cx+h.cw-48,pw=ST.timed?Math.min(150,droite-gauche-14):104;
  r.push({x:h.cx+8,y:h.st+8,w:110,r:12,hmax:8},{x:(gauche+droite)/2-pw/2,y:h.st+10,w:pw,r:12,hmax:8},{x:h.snd.x,y:h.snd.y,w:h.snd.w,r:14,hmax:7});
  return r;
}
class Reliefs{
  constructor(){this.cles='';this.l=[]}
  cibles(){return cibles()}
  construire(cibles){
    this.detruire();
    this.l=cibles.map(c=>{
      const d=ST.dpr,pad=3,H=Math.ceil(c.hmax*1.4)+4,cv=document.createElement('canvas');cv.width=Math.ceil((c.w+2*pad)*d);cv.height=Math.ceil((H+c.r+2)*d);
      const t=P.Texture.from(cv),sp=new P.Sprite(t);sp.scale.set(1/d);sp.position.set(c.x-pad,c.y-H);couches.air.addChild(sp);
      return{c,cv,t,sp,H,pad,d,a:0,dessine:-1,retard:rnd(0,4),vit:rnd(.55,1.4),ep:rnd(.65,1.1),p1:R()*7,p2:R()*7,p3:R()*7};
    });
  }
  maj(dt,age,fini){
    const cibles=this.cibles(),cle=cibles.map(c=>[c.x,c.y,c.w].map(Math.round)).join('|')+ST.dpr;
    if(cle!==this.cles){this.construire(cibles);this.cles=cle}
    for(const o of this.l){
      if(fini)o.a=Math.max(0,o.a-dt/2.5);else if(age>o.retard)o.a=Math.min(1,o.a+dt*o.vit/9);
      if(Math.abs(o.a-o.dessine)>.015||(o.a===0&&o.dessine!==0)){o.dessine=o.a;this.dessiner(o)}
      o.sp.visible=o.a>0;
    }
  }
  dessiner(o){
    const {c,cv,H,pad,d}=o,x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,cv.width,cv.height);
    if(o.a<=0){o.t.source.update();return}
    const r=c.r,yo=dx=>dx<r?r-Math.sqrt(r*r-(r-dx)**2):dx>c.w-r?r-Math.sqrt(r*r-(dx-(c.w-r))**2):0;   // contour du haut de la cible
    // épaisseur : des bosses d'abord (la neige se pose là où elle tient), puis la couche se remplit ; nulle aux angles
    const h=dx=>{const u=dx/c.w,bord=Math.pow(Math.sin(Math.PI*(.03+.94*u)),.45),n=.62+.2*Math.sin(u*6+o.p1)+.12*Math.sin(u*15+o.p2)+.06*Math.sin(u*31+o.p3);
      return Math.max(0,c.hmax*o.ep*bord*(o.a*1.25*n-(1-o.a)*.3*(1-n)))};
    const pas=2,pts=[];for(let dx=0;dx<=c.w+.01;dx+=pas)pts.push(dx);
    x.beginPath();pts.forEach((dx,i)=>{const y=H+yo(dx)-h(dx);i?x.lineTo(pad+dx,y):x.moveTo(pad+dx,y)});
    for(let i=pts.length-1;i>=0;i--){const dx=pts[i];x.lineTo(pad+dx,H+yo(dx)+(h(dx)>.3?1.5:0))}
    x.closePath();const g=x.createLinearGradient(0,H-c.hmax*1.2,0,H+4);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#f1f6fc');g.addColorStop(1,'#c9dcf0');
    x.fillStyle=g;x.fill();x.lineWidth=.8;x.strokeStyle='rgba(120,150,190,.45)';x.stroke();
    o.t.source.update();
  }
  detruire(){for(const o of this.l){o.sp.destroy();o.t.destroy(true)}this.l=[];this.cles=''}
}
// La neige se pose aussi sur le dessus de quelques objets dégagés : on relève le contour du haut de la silhouette de l'objet (tel
// qu'il est tourné dans la pièce) et la couche le suit ; elle s'amincit là où la pente est raide. Elle disparaît quand l'objet est pris.
class ReliefsObjets{
  constructor(){this.l=null}
  choisir(){
    const G=ST.G;if(!G)return[];
    // la moitié des objets restants (de 8 à 26), répartis entre tous les types présents (à tour de rôle) ; ceux qui sont recouverts
    // par un autre objet n'ont de neige que sur la partie visible
    const reste=G.items.filter(i=>!i.gone),n=bornes(Math.round(reste.length*.5),Math.min(8,reste.length),26),groupes={};
    for(const it of reste)(groupes[it.type]=groupes[it.type]||[]).push(it);
    const files=Object.values(groupes);files.forEach(f=>{for(let i=f.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[f[i],f[j]]=[f[j],f[i]]}});
    for(let i=files.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[files[i],files[j]]=[files[j],files[i]]}
    const res=[];for(let k=0;res.length<n&&files.some(f=>f.length);k++){const f=files[k%files.length];if(f.length)res.push(f.pop())}
    return res;
  }
  construire(){
    const F=280,C=F/2,T0=S*ST.view.k;
    this.l=this.choisir().map(it=>{
      const T=T0*zoom(it.type),hm=Math.max(14,11*200/T),H=Math.ceil(hm*1.5)+4;
      // silhouette tournée comme l'objet : contour du haut, colonne par colonne
      const m=document.createElement('canvas');m.width=m.height=F;const x=m.getContext('2d',{willReadFrequently:true});
      x.translate(C,C);x.rotate(it.a);x.drawImage(IMG[it.type],-100,-100,200,200);
      const px=x.getImageData(0,0,F,F).data,top=new Array(F).fill(null);
      for(let cx=0;cx<F;cx++)for(let cy=0;cy<F;cy++)if(px[(cy*F+cx)*4+3]>70){top[cx]=cy;break}
      const cv=document.createElement('canvas');cv.width=F;cv.height=F+H;
      const t=P.Texture.from(cv),sp=new P.Sprite(t);sp.anchor.set(.5,(C+H)/(F+H));couches.air.addChild(sp);
      return{it,cv,t,sp,H,F,hm,top,a:0,dessine:-1,fonte:false,retard:rnd(.8,7),vit:rnd(.6,1.4),sig:'',ep:rnd(.7,1.1),p1:R()*7,p2:R()*7,p3:R()*7};
    });
  }
  maj(dt,age,fini){
    if(!this.l)this.construire();
    for(const o of this.l){
      if(o.it.gone)o.fonte=true;
      // objets posés dessus (z plus haut) : on les retranche de la neige ; la neige apparaît quand ils sont pris
      const sig=o.fonte?'':ST.G.items.filter(b=>!b.gone&&b.z>o.it.z&&Math.hypot(b.x-o.it.x,b.y-o.it.y)<S*1.5).map(b=>b.id).join(',');
      if(sig!==o.sig){o.sig=sig;o.dessine=-1}
      if(fini||o.fonte)o.a=Math.max(0,o.a-dt/(o.it.gone?.5:2.5));else if(age>o.retard)o.a=Math.min(1,o.a+dt*o.vit/7);
      const p=ecran(o.it.x,o.it.y);o.sp.position.set(p.x,p.y);o.sp.scale.set(S*ST.view.k*zoom(o.it.type)/200);
      if(Math.abs(o.a-o.dessine)>.015||(o.a===0&&o.dessine!==0)){o.dessine=o.a;this.dessiner(o)}
      o.sp.visible=o.a>0;
    }
  }
  dessiner(o){
    const {cv,H,F,top}=o,x=cv.getContext('2d');x.clearRect(0,0,F,F+H);
    if(o.a<=0){o.t.source.update();return}
    let debut=top.findIndex(v=>v!==null),fin=F-1-[...top].reverse().findIndex(v=>v!==null);
    const larg=Math.max(1,fin-debut),pente=i=>{const a=top[Math.max(debut,i-4)],b=top[Math.min(fin,i+4)];return a===null||b===null?9:Math.abs(b-a)/8};
    const h=i=>{const u=(i-debut)/larg,bord=Math.pow(Math.sin(Math.PI*(.04+.92*u)),.5),n=.62+.2*Math.sin(u*6+o.p1)+.12*Math.sin(u*15+o.p2)+.06*Math.sin(u*31+o.p3),sol=Math.max(0,1-pente(i)/2.4);
      return Math.max(0,o.hm*o.ep*bord*sol*(o.a*1.25*n-(1-o.a)*.3*(1-n)))};
    const g=x.createLinearGradient(0,H-o.hm,0,H+o.hm);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#f1f6fc');g.addColorStop(1,'#c9dcf0');
    o.dessine=o.a;
    x.fillStyle=g;x.strokeStyle='rgba(120,150,190,.5)';x.lineWidth=1.2;
    for(let i=debut;i<=fin;){            // une forme par tronçon continu de la silhouette
      if(top[i]===null){i++;continue}
      let j=i;while(j<fin&&top[j+1]!==null)j++;
      x.beginPath();for(let k=i;k<=j;k++){const y=H+top[k]-h(k);k===i?x.moveTo(k,y):x.lineTo(k,y)}
      for(let k=j;k>=i;k--)x.lineTo(k,H+top[k]+(h(k)>.4?2:0));
      x.closePath();x.fill();
      x.beginPath();let tr=false;                      // fin liseré sur le dessus, seulement là où il y a de la neige
      for(let k=i;k<=j;k++){const e=h(k);if(e>.8){const y=H+top[k]-e;tr?x.lineTo(k,y):x.moveTo(k,y);tr=true}else tr=false}
      x.stroke();i=j+1;
    }
    // retranche les objets qui recouvrent celui-ci (même échelle : 200 px de silhouette = la taille d'un objet)
    const A=o.it,zA=zoom(A.type),k=200/(S*zA);x.globalCompositeOperation='destination-out';
    for(const b of ST.G.items){if(b.gone||b.z<=A.z||Math.hypot(b.x-A.x,b.y-A.y)>=S*1.5)continue;
      const t=200*zoom(b.type)/zA;x.save();x.translate(F/2+(b.x-A.x)*k,F/2+H+(b.y-A.y)*k);x.rotate(b.a);x.drawImage(IMG[b.type],-t/2,-t/2,t,t);x.restore()}
    x.globalCompositeOperation='source-over';
    o.t.source.update();
  }
  actif(){return !!this.l&&this.l.some(o=>o.a>0)}
  detruire(){if(this.l)for(const o of this.l){o.sp.destroy();o.t.destroy(true)}this.l=null}
}
export function neige(){
  const c=new P.Container();couches.air.addChild(c);
  const voile=sprite('blanc',couches.nuit,{tint:0xeef4fb,alpha:0});voile.anchor.set(0);
  const reliefs=new Reliefs(),objets=new ReliefsObjets();let age=0;
  const n=Math.round(130*densite()),fl=[];
  for(let i=0;i<n;i++){const s=sprite('rond',c,{x:R()*ST.VW,y:R()*ST.VH,tint:0xffffff});const t=rnd(.18,.5);s.scale.set(t);fl.push({s,v:rnd(55,130)*(.5+t),ph:R()*7,a:rnd(.4,.95)})}
  const e={mort:false,maj(dt){
    this.avance(dt);const Z=zone();voile.position.set(0,Z.y);voile.width=Z.w;voile.height=Z.h;voile.alpha=this.niv*.2;
    for(const f of fl){f.s.y+=f.v*dt;f.ph+=dt;f.s.x+=Math.sin(f.ph*1.3)*24*dt-8*dt;if(f.s.y>ST.VH+10){f.s.y=-10;f.s.x=R()*ST.VW}if(f.s.x<-10)f.s.x=ST.VW+10;f.s.alpha=this.niv*f.a}
    age+=dt;reliefs.maj(dt,age,this.fini);objets.maj(dt,age,this.fini);
    if(this.mort&&(reliefs.l.some(o=>o.a>0)||objets.actif()))this.mort=false;   // la neige du plateau et des boutons fond encore un peu
  },detruire(){c.destroy({children:true});voile.destroy();reliefs.detruire();objets.detruire()}};
  enveloppe(e,1.2);return ajouter(e);
}

// ---------- orage : nuit, éclairs (qui éclairent puis le noir revient), pluie forte ----------
// surEclair(x) est appelé à chaque éclair (pour le tonnerre)
export function orage(surEclair){
  const nuit=sprite('blanc',couches.nuit,{tint:0x050a22,alpha:0});nuit.anchor.set(0);
  const flash=sprite('blanc',couches.voile,{tint:0xdce8ff,alpha:0});flash.anchor.set(0);
  const bolt=sprite('eclair1',couches.eclairs,{alpha:0,visible:false});bolt.anchor.set(.5,0);bolt.blendMode='add';
  const pl=pluie(true);
  const NUIT=calme?.5:.7;let attente=rnd(1.6,2.8),coup=-1,env=0,duree=calme?1.2:.9;
  const e={mort:false,maj(dt){
    this.avance(dt);pl.niv=Math.min(pl.niv,this.niv);if(this.fini)pl.fin();
    nuit.position.set(0,0);nuit.width=ST.VW;nuit.height=ST.VH;flash.width=ST.VW;   // la nuit couvre tout l'écran (paniers, boutons, plateau)
    flash.height=ST.VH;
    if(!this.fini&&(this.restant===undefined||this.restant>3)){attente-=dt;if(attente<=0){attente=rnd(2.4,5);coup=0;
      const x=rnd(.15,.85)*ST.VW,h=ST.VH*rnd(.55,.75);bolt.texture=tex[R()<.5?'eclair1':'eclair2'];bolt.position.set(x,ST.VH*rnd(.02,.12));bolt.height=h;bolt.scale.x=Math.abs(bolt.scale.y)*(R()<.5?-1:1);bolt.visible=!calme;
      surEclair(x/ST.VW)}}
    if(coup>=0){coup+=dt;const u=coup/duree;
      // éclat bref avec un rebond (deux pics), puis retour progressif à la nuit
      env=u>=1?0:calme?Math.sin(Math.PI*Math.min(1,u))*.6:Math.max(0,Math.exp(-u*5)*(.75+.25*Math.cos(u*34)));
      if(u>=1){coup=-1;env=0}}
    nuit.alpha=this.niv*NUIT*(1-.9*env);
    flash.alpha=this.niv*env*(calme?.1:.32);
    bolt.alpha=calme?0:Math.min(1,env*1.4)*this.niv;bolt.visible=bolt.alpha>.01;
  },detruire(){nuit.destroy();flash.destroy();bolt.destroy()}};
  enveloppe(e,.8);return ajouter(e);
}

// ---------- vent : traînées et feuilles portées par chaque rafale ----------
export function vent(){
  const c=new P.Container();couches.air.addChild(c);
  const lots=[],e={mort:false,fini:false,fin(){this.fini=true},
    // dir : -1 vers la gauche, 1 vers la droite
    rafale(dir){
      const z=zone(),lot={dir,t:0,pieces:[]};
      for(let i=0;i<16;i++){const s=sprite('trait',c,{y:z.y+R()*z.h,alpha:0,tint:0xe9f4ff});s.scale.set(rnd(.7,1.8),rnd(.7,1.3));if(dir<0)s.scale.x*=-1;lot.pieces.push({s,retard:R()*.7,v:rnd(1500,2300),f:true})}
      for(let i=0;i<9;i++){const s=sprite('feuille',c,{y:z.y+R()*z.h,alpha:0,tint:[0xe8923a,0xc8651f,0x8fb34a,0xd9b13b][i%4]});s.scale.set(rnd(.7,1.1));lot.pieces.push({s,retard:R()*.8,v:rnd(700,1200),ph:R()*7,y0:s.y,f:false})}
      lots.push(lot);
    },
    maj(dt){
      for(const l of lots){l.t+=dt;for(const p of l.pieces){
        if(l.t<p.retard){p.s.x=l.dir>0?-260:ST.VW+260;continue}
        const a=l.t-p.retard;p.s.x=(l.dir>0?-260:ST.VW+260)+l.dir*p.v*a;
        if(!p.f){p.s.y=p.y0+Math.sin(a*5+p.ph)*28;p.s.rotation+=dt*6*l.dir;p.s.alpha=.95}else p.s.alpha=.55;
        if(a>(ST.VW+520)/p.v){p.s.alpha=0;p.fait=true}}}
      for(let i=lots.length-1;i>=0;i--)if(lots[i].pieces.every(p=>p.fait)){lots[i].pieces.forEach(p=>p.s.destroy());lots.splice(i,1)}
      if(this.fini&&!lots.length)this.mort=true},
    detruire(){c.destroy({children:true})}};
  return ajouter(e);
}

// ---------- séisme : poussière qui tombe du plafond ----------
export function seisme(){
  const c=new P.Container();couches.air.addChild(c);
  const n=Math.round(70*densite()),ps=[];
  for(let i=0;i<n;i++){const s=sprite('rond',c,{x:R()*ST.VW,y:-20,tint:[0xd9c4a0,0xb89c78,0xe8dcc2][i%3],alpha:0});s.scale.set(rnd(.15,.45));ps.push({s,v:rnd(120,320),d:R()*2.5,vx:rnd(-20,20)})}
  const e={mort:false,intensite:0,maj(dt){
    this.avance(dt);let vivants=0;
    for(const p of ps){if(p.d>0){p.d-=dt*(this.intensite>.2&&!this.fini?1:0);continue}
      p.s.y+=p.v*dt;p.s.x+=p.vx*dt;p.s.alpha=Math.min(.8,p.s.y/60,(ST.VH-p.s.y)/80);
      if(p.s.y>ST.VH){if(this.fini){p.s.alpha=0;continue}p.s.y=-20;p.s.x=R()*ST.VW}else vivants++}
    if(this.fini&&!vivants)this.mort=true},detruire(){c.destroy({children:true})}};
  enveloppe(e,.5);return ajouter(e);
}

// ---------- mélange : tourbillon d'étoiles et onde de choc ----------
export function melange(){
  const c=new P.Container();couches.air.addChild(c);
  const z=zone(),cx=ST.VW/2,cy=z.y+z.h/2,n=Math.round(44*densite()),ps=[];
  for(let i=0;i<n;i++){const s=sprite('etoile',c,{tint:[0xffe27a,0xffffff,0xff9ecb,0x8fd8ff][i%4]});s.scale.set(rnd(.4,.9));ps.push({s,a:R()*7,r:rnd(10,60),w:rnd(5,9)*(R()<.5?-1:1),v:rnd(120,260),d:rnd(0,.25)})}
  const onde=sprite('anneau',c,{x:cx,y:cy,tint:0xffe9a8});
  let t=0;const e={mort:false,maj(dt){
    t+=dt;const u=t/1.7;
    for(const p of ps){const a=Math.max(0,t-p.d),r=p.r+p.v*a;p.s.x=cx+Math.cos(p.a+p.w*a)*r;p.s.y=cy+Math.sin(p.a+p.w*a)*r*.8;p.s.rotation=a*5;p.s.alpha=Math.max(0,Math.min(1,a*5)*(1-a/1.3))}
    onde.scale.set(.1+u*7);onde.alpha=Math.max(0,.8*(1-u*1.2));
    if(t>1.7)this.mort=true},fin(){},detruire(){c.destroy({children:true})}};
  return ajouter(e);
}
