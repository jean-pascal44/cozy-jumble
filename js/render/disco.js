
import {positionMusique} from '../audio.js';
import {calme} from '../config.js';
import {theme} from '../data/themes.js';
import {fond} from '../render/decor.js';
import {IMG,ST,X} from '../state.js';
// ===== Ambiance disco : la boule projette ses reflets dans la pièce du décor (sous les objets) =====
// Pièce reconstituée en coordonnées de l'image (1449 x 2576), vue isométrique :
// x = 722 + u - v ; y = 600 + .525 (u + v) - h. Deux murs au fond (u = MUR_U, v = MUR_V), sol en h = 0.
const COULEURS_F=['255,60,150','60,160,255','255,190,30','60,230,150','175,90,255','255,120,50','70,220,235'];
const IPE=.525,MUR_U=-333,MUR_V=-181,BOULE={u:150,v:150,h:577};
// tempo de la musique (assets/audio/disco-loop.mp3) : une croche en ms ; FORCES = intensité des éclats sur les 8 croches d'une mesure
const BPM=110,CROCHE=60/BPM/2*1000,FORCES=[1,.2,.45,.65,.85,.15,.5,.7];
let DJ=null,TACHES=null,FACETTES=null;
const hasardF=(a,b)=>a+Math.random()*(b-a);
const teinteDisco=()=>COULEURS_F[Math.random()*COULEURS_F.length|0];
function preparerFacettes(){
  TACHES=COULEURS_F.map(c=>{const e=document.createElement('canvas');e.width=e.height=64;const x=e.getContext('2d');
    x.shadowColor=`rgb(${c})`;x.shadowBlur=11;x.fillStyle=`rgba(${c},.92)`;x.beginPath();x.roundRect(15,15,34,34,10);x.fill();
    x.shadowBlur=7;x.shadowColor='rgba(255,255,255,.7)';x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.roundRect(24,24,16,16,6);x.fill();return e});
  // les miroirs de la boule : des couronnes, un peu désordonnées pour éviter l'effet mécanique
  FACETTES=[];
  for(let k=0;k<13;k++){const el=(-10+k*7.4)*Math.PI/180,n=Math.round(30*Math.cos(el))+3;
    for(let i=0;i<n;i++)FACETTES.push({az:i/n*6.2832+k*.83+hasardF(-.06,.06),el:el+hasardF(-.035,.035),c:(Math.random()*7)|0,ph:hasardF(0,6.28),t:hasardF(.75,1.25)})}
}
function batterie(now){
  if(!DJ||now-DJ.prochain>2000)DJ={prochain:now,pas:0,dernier:-1e9,lum:[],fond:teinteDisco(),f:0,pause:0,journal:[]};
  // calé sur la musique : les éclats tombent sur les croches du morceau (mesure de 8 croches)
  const pos=positionMusique();
  if(pos!==null&&!DJ.sync){const m=Math.ceil(pos/CROCHE);DJ.prochain=now+(m*CROCHE-pos);DJ.pas=m;DJ.sync=true}
  while(now>=DJ.prochain){
    const p=DJ.pas%8,t=DJ.prochain;
    if(p===0&&Math.random()<.14)DJ.pause=3+(Math.random()*4|0);
    if(DJ.pause>0)DJ.pause--;
    else if(Math.random()<FORCES[p]*.8&&t-DJ.dernier>=340){        // jamais plus de trois éclats par seconde
      const f=FORCES[p]*hasardF(.6,1),tt=t+hasardF(-35,35);DJ.dernier=tt;DJ.f=f;DJ.fond=teinteDisco();DJ.journal.push(tt);
      for(let i=f>.7?2:1;i>0;i--)DJ.lum.push({t:tt,x:hasardF(150,1300),y:hasardF(700,2250),dx:hasardF(-90,90),dy:hasardF(-60,60),r:hasardF(260,430),c:teinteDisco(),f,d:hasardF(800,1700)});
    }
    DJ.pas++;DJ.prochain+=CROCHE;
  }
  if(DJ.journal.length>60)DJ.journal.splice(0,30);
}
export function facettes(now){
  if(!FACETTES)preparerFacettes();
  batterie(now);
  X.save();
  X.fillStyle='rgba(22,6,44,.36)';X.fillRect(0,0,ST.VW,ST.VH);                 // pénombre du décor seul
  const e=calme?0:Math.max(0,1-(now-DJ.dernier)/650)*(now>=DJ.dernier?1:0);
  X.fillStyle=`rgba(${DJ.fond},${.09*DJ.f*e*e})`;X.fillRect(0,0,ST.VW,ST.VH);
  // même placement que le décor (y compris en décor tournant)
  const img=IMG[theme(ST.level).bg],f=ST.spin?fond().k*900/1449:Math.max(ST.VW/img.width,ST.VH/img.height)*img.width/1449;
  X.translate(ST.VW/2,ST.VH/2);if(ST.spin)X.rotate(ST.angle);X.scale(f,f);X.translate(-1449/2,-2576/2);
  // projecteurs : flaques de lumière posées sur le sol, qui s'allument et glissent doucement
  if(!calme){DJ.lum=DJ.lum.filter(l=>now-l.t<l.d);
    for(const l of DJ.lum){const q=(now-l.t)/l.d;if(q<0)continue;
      const a=Math.min(1,(now-l.t)/130)*(1-q)*(1-q)*l.f;
      X.save();X.transform(1,IPE,-1,IPE,l.x+l.dx*q,l.y+l.dy*q);
      const r=l.r*.75,g=X.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${l.c},${.75*a})`);g.addColorStop(.6,`rgba(${l.c},${.4*a})`);g.addColorStop(1,`rgba(${l.c},0)`);
      X.fillStyle=g;X.fillRect(-r,-r,2*r,2*r);X.restore()}}
  // reflets : un rayon par miroir, qui frappe le sol ou un mur et épouse sa surface
  const t=calme?0:now/1000,tour=t*.17+.05*Math.sin(t*.41),o=BOULE;
  for(const m of FACETTES){
    const az=m.az+tour,c=Math.cos(m.el),du=c*Math.cos(az),dv=c*Math.sin(az),dh=-Math.sin(m.el);
    let d=1e9,face=-1;
    if(dh<0){d=-o.h/dh;face=0}
    if(du<0){const k=(MUR_U-o.u)/du;if(k<d){d=k;face=1}}
    if(dv<0){const k=(MUR_V-o.v)/dv;if(k<d){d=k;face=2}}
    if(face<0||d>2600)continue;
    const pu=o.u+du*d,pv=o.v+dv*d,ph=o.h+dh*d,x=722+pu-pv,y=600+IPE*(pu+pv)-ph;
    if(x<-60||x>1509||y<-60||y>2636)continue;
    const incidence=Math.abs(face===0?dh:face===1?du:dv),long=Math.min(2.1,1/Math.max(.4,incidence)),s=(30+d*.03)*m.t;
    const sc=.8+.2*Math.sin(t*1.7+m.ph);
    X.save();
    if(face===0){X.transform(1,IPE,-1,IPE,x,y);X.rotate(Math.atan2(dv,du))}
    else if(face===1){X.transform(-1,IPE,0,-1,x,y);X.rotate(Math.atan2(dh,dv))}
    else{X.transform(1,IPE,0,-1,x,y);X.rotate(Math.atan2(dh,du))}
    X.globalAlpha=Math.min(1,(.6+.3*e*DJ.f)*sc);
    X.drawImage(TACHES[m.c],-s*long*.75,-s*.75,s*long*1.5,s*1.5);
    X.restore()}
  X.restore()
}
