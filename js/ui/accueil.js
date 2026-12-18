// Écran d'accueil : titre, choix Détente / Chrono, Jouer, À propos.
import {play} from '../audio.js';
import {calme} from '../config.js';
import {layout,restart} from '../game.js';
import {draw,inside,pilule,titre} from '../render/common.js';
import {IMG,ST,X} from '../state.js';
import {store} from '../store.js';
import {dessinerApropos,tapApropos} from '../ui/apropos.js';
export function dessinerAccueil(now){
  const g=X.createLinearGradient(0,0,0,ST.VH);g.addColorStop(0,'rgba(255,236,205,.55)');g.addColorStop(.5,'rgba(255,224,190,.25)');g.addColorStop(1,'rgba(70,40,25,.6)');X.fillStyle=g;X.fillRect(0,0,ST.VW,ST.VH);
  const st=ST.hud.st,t=calme?0:now/1000,cw=Math.min(ST.VW,520),gauche=(ST.VW-cw)/2;
  // quelques objets du décor qui flottent doucement autour du titre
  [[.13,.085,62],[.86,.11,56],[.1,.47,54],[.9,.45,60],[.5,.085,48],[.5,.515,66]].forEach(([fx,fy,s],i)=>{
    draw(IMG[ST.vitrine.objets[i]],gauche+cw*fx+Math.sin(t*.7+i)*5,ST.VH*fy+Math.sin(t*1.1+i*1.7)*8,s,Math.sin(t*.8+i*2)*.18)});
  const taille=Math.min(88,cw*.22,ST.VH*.12),ty=Math.max(st+110,ST.VH*.24),p=calme?0:(1-Math.cos(t*2*Math.PI/2.2))/2;
  X.save();X.translate(ST.VW/2,ty+taille*.5);X.scale(1+.045*p,1+.045*p);X.translate(-ST.VW/2,-(ty+taille*.5));
  const h=X.createRadialGradient(ST.VW/2,ty+taille*.5,10,ST.VW/2,ty+taille*.5,cw*.55);h.addColorStop(0,`rgba(255,250,225,${.6+.3*p})`);h.addColorStop(1,'rgba(255,250,225,0)');X.fillStyle=h;X.fillRect(-ST.VW,-ST.VH,3*ST.VW,3*ST.VH);
  titre('Cozy',ty,taille,['#f2785c','#f4b03e','#5fbf8f','#5aa9e6'],now,0);
  titre('Jumble',ty+taille*1.02,taille,['#b07ad9','#f2785c','#f4b03e','#5fbf8f','#5aa9e6','#e8699a'],now,4);
  X.restore();
  const w=Math.min(300,cw-48),x=ST.VW/2-w/2,y=Math.min(Math.max(ty+taille*2.2,ST.VH*.58),ST.VH-ST.hud.sb-238),demi=(w-10)/2;
  ST.hud.sans={x,y,w:demi,h:48};ST.hud.avec={x:x+demi+10,y,w:demi,h:48};
  pilule(ST.hud.sans,(ST.timed?'':'✓ ')+'Détente',ST.timed?'#fff6e2':'#8fd3a4','#5b3a24',17);
  pilule(ST.hud.avec,(ST.timed?'✓ ':'')+'⏱ Chrono',ST.timed?'#ffc46b':'#fff6e2','#5b3a24',17);
  ST.hud.evts={x,y:y+58,w,h:42};
  pilule(ST.hud.evts,(ST.events?'✓ ':'')+'⚡ Événements',ST.events?'#9fd0ff':'#fff6e2','#5b3a24',16);
  const z=calme?1:1+.03*p,jw=w*z,jh=66*z,yj=y+108;
  ST.hud.jouer={x,y:yj,w,h:66};
  pilule({x:ST.VW/2-jw/2,y:yj+33-jh/2,w:jw,h:jh},'▶  Jouer','#f2785c','#fff',27*z);
  ST.hud.apropos={x:ST.VW/2-70,y:Math.min(ST.VH-ST.hud.sb-46,yj+78),w:140,h:38};
  pilule(ST.hud.apropos,'ⓘ  À propos','#fff6e2','#5b3a24',15);
  if(ST.apropos)dessinerApropos();
}
export function tapAccueil(x,y){
  if(ST.apropos){tapApropos(x,y);return}
  if(inside(ST.hud.apropos,x,y)){ST.apropos=true;play('click');return}
  const mode=inside(ST.hud.avec,x,y)?1:inside(ST.hud.sans,x,y)?0:null;
  if(mode!==null){if(mode!==ST.timed){ST.timed=mode;store.set('timer',ST.timed);restart()}play('click');return}
  if(inside(ST.hud.evts,x,y)){ST.events=1-ST.events;store.set('events',ST.events);restart();play('click');return}
  if(inside(ST.hud.jouer,x,y)){ST.accueil=false;layout();play('start-a');play('start-b',.12)}
}
