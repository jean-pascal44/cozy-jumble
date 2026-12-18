// Primitives de dessin communes (canvas 2D) et zones cliquables.
import {FONTE,TRAY,calme} from '../config.js';
import {secousse} from '../events.js';
import {IMG,ST,X} from '../state.js';
export const load=(k,src)=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>{console.error('image manquante :',src);r()};i.src=src});
export const toile=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
export function draw(img,x,y,s,a=0){X.save();X.translate(x,y);X.rotate(a);X.drawImage(img,-s/2,-s/2,s,s);X.restore()}
export function box(x,y,w,h,r,fill,stroke){X.beginPath();X.roundRect(x,y,w,h,r);X.fillStyle=fill;X.fill();if(stroke){X.strokeStyle=stroke;X.lineWidth=2;X.stroke()}}
export function text(t,x,y,size,color='#5b3a24',align='center'){X.font=`800 ${size}px system-ui,sans-serif`;X.textAlign=align;X.textBaseline='middle';X.fillStyle=color;X.fillText(t,x,y)}
export function button(r,label,on=true){X.globalAlpha=on?1:.45;box(r.x,r.y,r.w,r.h,14,'#fff6e2','#a9713f');X.font='800 13px system-ui,sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillStyle='#5b3a24';X.fillText(label,r.x+r.w/2,r.y+r.h/2+1,r.w-8);X.globalAlpha=1}
export const mmss=s=>{s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
export const inside=(r,x,y)=>r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
// les personnages en pied sont étroits : on les agrandit un peu
export const zoom=t=>['zcaissiere','zgarcon','zpapy','zjoggeuse','zchef','zchien','cowgirl','barman','catcheur','mecano','ninja','pirate','savante','yeti','chevalier','astronaute','grenouille','dragon','magicien','pilote'].includes(t)?1.18:1;
export const basketPos=b=>({x:ST.hud.cx+10+b*(ST.hud.bw+10)+ST.hud.bw/2,y:ST.hud.top+ST.hud.bh/2-8});
export const slotPos=s=>({x:ST.hud.cx+(ST.hud.cw-TRAY*ST.hud.slot)/2+s*ST.hud.slot+ST.hud.slot/2,y:ST.hud.ty+ST.hud.slot/2});
// position d'un objet dans la pièce, avec le glissement en cours (mélange, rafale : it.mv) et le tremblement de terre
export function posItem(it){
  let x=it.x,y=it.y,a=it.a;
  if(it.mv){const u=Math.max(0,(ST.now-it.mv.t0)/it.mv.d);
    if(u>=1)it.mv=null;else{const r=(1-u)**3;x+=it.mv.dx*r;y+=it.mv.dy*r-Math.sin(u*Math.PI)*16;a+=it.mv.da*r}}
  if(ST.seisme){const s=secousse(it,ST.now,ST.seisme);x+=s.x;y+=s.y}
  return{x,y,a};
}
export const toScreen=it=>{const p=posItem(it);return{x:ST.view.x+p.x*ST.view.k,y:ST.view.y+p.y*ST.view.k}};
export function titre(mot,y,taille,teintes,now,dec){
  X.font=FONTE(taille);X.textAlign='center';X.textBaseline='middle';X.lineJoin='round';
  const larg=[...mot].map(c=>X.measureText(c).width),esp=taille*.02;
  let x=ST.VW/2-(larg.reduce((a,b)=>a+b,0)+esp*(mot.length-1))/2;
  [...mot].forEach((c,i)=>{const cx=x+larg[i]/2,cy=y+(calme?0:Math.sin(now/520+(i+dec)*.6)*taille*.035);
    X.save();X.translate(cx,cy);X.rotate((i%2?1:-1)*.05);
    X.shadowColor='rgba(60,30,10,.45)';X.shadowBlur=12;X.shadowOffsetY=6;X.strokeStyle='#5b3a24';X.lineWidth=taille*.22;X.strokeText(c,0,0);
    X.shadowColor='transparent';X.strokeStyle='#fff6e2';X.lineWidth=taille*.11;X.strokeText(c,0,0);
    X.fillStyle=teintes[i%teintes.length];X.fillText(c,0,0);X.restore();x+=larg[i]+esp});
}
export function pilule(r,label,fill,encre,taille){
  X.save();X.shadowColor='rgba(60,30,10,.35)';X.shadowBlur=10;X.shadowOffsetY=4;box(r.x,r.y,r.w,r.h,r.h/2,fill);X.restore();
  box(r.x,r.y,r.w,r.h,r.h/2,'rgba(0,0,0,0)','#8a5530');
  X.font=FONTE(taille);X.textAlign='center';X.textBaseline='middle';X.fillStyle=encre;X.fillText(label,r.x+r.w/2,r.y+r.h/2+1,r.w-16);
}
