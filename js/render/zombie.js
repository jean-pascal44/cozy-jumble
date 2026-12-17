// Ambiance du thème Zombies : brume verte, néons qui clignotent, grognements.
import {play} from '../audio.js';
import {calme} from '../config.js';
import {theme} from '../data/themes.js';
import {ST,X} from '../state.js';
// ===== Ambiance zombie =====
export const spooky=()=>theme(ST.level).bg==='super';
// grognement : un des échantillons « zombie » (assets/audio)
export function grogner(vol=1){play('zombie',0,vol);ST.lastGrowl=performance.now()}
// un banc de brume = plusieurs volutes superposées, d'un vert franc pour trancher sur le carrelage clair
export function makeFog(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');
  for(const [cx,cy,r] of [[70,72,56],[120,56,54],[170,70,58],[105,82,44],[205,66,44],[46,64,42]]){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(125,200,150,.8)');g.addColorStop(.55,'rgba(160,215,180,.4)');g.addColorStop(1,'rgba(160,215,180,0)');x.fillStyle=g;x.fillRect(0,0,256,128)}
  return c}
export function mist(now,alpha,n,y0,y1){
  const t=calme?0:now/1000;X.globalAlpha=alpha;
  for(let i=0;i<n;i++){const w=ST.VW*(.75+(i%3)*.2),span=ST.VW+w,dir=i%2?1:-1;
    const x=(((i*.37*span+dir*t*(28+i*5))%span)+span)%span-w,y=ST.VH*(y0+(y1-y0)*i/(n-1))+Math.sin(t*.9+i)*22;
    X.drawImage(ST.fog,x,y,w,w*.5)}
  X.globalAlpha=1;
}
// néons : coordonnées dans l'image d'origine (1449 x 2576)
const NEONS=[[300,160,625,238],[915,420,1285,305]];
export function neons(now,ox,oy,k){
  const c=now%5200,off=!calme&&((c>4200&&c<4330)||(c>4520&&c<4640));
  if(off){X.fillStyle='rgba(20,10,40,.22)';X.fillRect(-3000,-3000,6000,6000)}
  if(!off)for(const [a,b,c2,d] of NEONS){const x=ox+(a+c2)/2*k,y=oy+((b+d)/2+260)*k,r=520*k,g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,230,150,.3)');g.addColorStop(1,'rgba(255,230,150,0)');X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r)}
  X.save();X.lineCap='round';
  for(const [a,b,c2,d] of NEONS){X.strokeStyle=off?'rgba(40,30,50,.75)':'rgba(255,240,190,.75)';X.shadowColor='#ffe9a0';X.shadowBlur=off?0:22;X.lineWidth=13*k;X.beginPath();X.moveTo(ox+a*k,oy+b*k);X.lineTo(ox+c2*k,oy+d*k);X.stroke()}
  X.restore();
}
