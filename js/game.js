// Boucle de jeu : mise en page, dessin d'une image, gestion des clics/touches.
import {musique,play} from './audio.js';
import {H,S,TRAY,W,calme} from './config.js';
import {forcer,theme} from './data/themes.js';
import {duree,isFree,newGame,pick,undo} from './engine.js';
import {basketPos,box,button,draw,inside,mmss,posItem,slotPos,text,toScreen,zoom} from './render/common.js';
import * as EV from './evenements.js';
import {dessinerAnnonce} from './ui/annonce.js';
import {decor,preparer,sprite} from './render/decor.js';
import {facettes} from './render/disco.js';
import {grogner,mist,spooky} from './render/zombie.js';
import {IMG,MASK,ST,X,cv} from './state.js';
import {store} from './store.js';
import {dessinerAccueil,tapAccueil} from './ui/accueil.js';
import {dessinerConfirmation} from './ui/confirm.js';
import {dessinerFin,tapFin} from './ui/fin.js';
import {drawMenu} from './ui/menu.js';
export const themeAuto=()=>{ST.choix=-1;forcer(-1)};
export function restart(){ST.G=newGame(ST.level,(Math.random()*1e9)|0);ST.fin=null;if(ST.hud)layout();ST.undos=3;ST.flies=[];ST.angle=0;ST.endAt=0;ST.ombres={};preparer(theme(ST.level).types);ST.left=duree(ST.G.items.length);ST.started=false;EV.reinit();if(ST.events)EV.preparer()}
export function layout(){
  const d=Math.min(devicePixelRatio||1,2);ST.VW=innerWidth;ST.VH=innerHeight;ST.dpr=d;cv.width=ST.VW*d;cv.height=ST.VH*d;cv.style.width=ST.VW+'px';cv.style.height=ST.VH+'px';X.setTransform(d,0,0,d,0,0);
  const cs=getComputedStyle(document.documentElement),st=parseFloat(cs.getPropertyValue('--st'))||0,sb=parseFloat(cs.getPropertyValue('--sb'))||0;
  const cw=Math.min(ST.VW,520),cx=(ST.VW-cw)/2;
  const top=st+52,bh=92,slot=Math.min(52,(cw-20)/TRAY),ty=ST.VH-sb-slot-64;
  const py=top+bh+8,ph=ty-py-8,k=Math.min(cw/W,ph/H);
  ST.hud={cx,cw,st,sb,top,bh,slot,ty,bw:(cw-40)/3,...Object.fromEntries(['undo','redo','theme'].map((n,i)=>{const w=(cw-16-12)/3;return[n,{x:cx+8+i*(w+6),y:ty+slot+12,w,h:40}]})),snd:{x:cx+cw-48,y:st+8,w:38,h:36}};
  ST.view={k,x:(ST.VW-W*k)/2,y:py+(ph-H*k)/2};
  EV.redim();
}
function tic(now){
  const dt=Math.min(.5,Math.max(0,(now-ST.prev)/1000));ST.prev=now;
  if(ST.menu||ST.accueil||ST.confirmer||!ST.started||ST.G.status!=='play'||document.hidden)return;
  if(ST.ev){try{EV.avancer(dt,now)}catch(e){console.error('évènement interrompu :',e);EV.arreter();ST.ev=null}}   // le temps des évènements ne touche pas au chrono : il compte les secondes de jeu écoulées
  if(!ST.timed)return;
  const avant=Math.ceil(ST.left);ST.left=Math.max(0,ST.left-dt);
  if(ST.left===0){ST.G.status='timeout';ST.endAt=now;play('timeout')}
  else if(Math.ceil(ST.left)!==avant&&ST.left<=10)play('tick');
}
export function frame(now){
  // Filet de sécurité : au démarrage d'une appli installée, la taille de la fenêtre peut changer sans évènement « resize » fiable.
  if(innerWidth!==ST.VW||innerHeight!==ST.VH||Math.min(devicePixelRatio||1,2)!==ST.dpr)layout();
  ST.now=now;tic(now);
  if(ST.ev&&ST.G.status!=='play'&&ST.ev.vu){EV.arreter();ST.ev.vu=null}   // fin de partie : les effets s'arrêtent
  decor(now);
  musique(ST.accueil?'accueil':(t=>t.musique||t.bg)(theme(ST.level)));   // la musique continue pendant les fenêtres de fin
  if(ST.accueil){dessinerAccueil(now);EV.dessiner(0,false);dessinerAnnonce(false);requestAnimationFrame(frame);return}
  if(spooky()){mist(now,.75,6,.16,.74);
    if(ST.G.status==='play'&&now>ST.nextAmbient){if(ST.nextAmbient&&!document.hidden&&now-ST.lastGrowl>3000)grogner(.4);ST.nextAmbient=now+7000+Math.random()*7000}}
  if(theme(ST.level).bg==='disco')facettes(now);
  const S0=S*ST.view.k;
  empiles().forEach(i=>{const it=ST.G.items[i];if(it.gone)return;const p=toScreen(it),free=isFree(ST.G.items,i);
    const w=ST.shake[i]&&now<ST.shake[i]?Math.sin(now/25)*4:0;
    draw(sprite(it.type,free,S0*zoom(it.type)),p.x+w,p.y,S0*zoom(it.type)*1.3,posItem(it).a);});
  if(spooky())mist(now,.17,3,.35,.7);
  box(ST.hud.cx+8,ST.hud.st+8,110,36,12,'#fff6e2','#a9713f');text('Niveau '+(ST.level+1),ST.hud.cx+63,ST.hud.st+27,16);
  const reste=ST.G.items.filter(i=>!i.gone).length,urgent=ST.timed&&ST.left<=10;
  const gauche=ST.hud.cx+118,droite=ST.hud.cx+ST.hud.cw-48,pm=(gauche+droite)/2,pw=ST.timed?Math.min(150,droite-gauche-14):104;
  // 10 dernières secondes : pulsation douce (sinusoïde, +6 % au maximum) avec un léger halo
  const p=urgent&&ST.G.status==='play'?(1-Math.cos((10-ST.left)*2*Math.PI/1.4))/2:0;
  X.save();X.translate(pm,ST.hud.st+26);if(!calme){const z=1+.06*p;X.scale(z,z)}
  if(p){X.shadowColor=`rgba(230,80,60,${.75*p})`;X.shadowBlur=16*p}
  box(-pw/2,-16,pw,32,12,urgent?'#ffd9c9':'#fff6e2',urgent?'#c0392b':'#a9713f');X.shadowColor='transparent';
  text(ST.timed?'⏱ '+mmss(ST.left)+' · '+reste+' obj.':reste+' objets',0,1,15,urgent?'#c0392b':'#5b3a24');
  X.restore();
  button(ST.hud.snd,ST.sound?'🔊':'🔇');
  ST.G.baskets.forEach((b,s)=>{const x=ST.hud.cx+10+s*(ST.hud.bw+10);
    box(x,ST.hud.top,ST.hud.bw,ST.hud.bh,16,b?'rgba(217,160,102,.45)':'rgba(217,160,102,.25)','#8a5530');
    if(!b){text('✓',x+ST.hud.bw/2,ST.hud.top+ST.hud.bh/2,30,'#fff');return}
    box(x+6,ST.hud.top+6,ST.hud.bw-12,ST.hud.bh-30,12,'rgba(255,246,226,.5)');
    draw(IMG[b.type],x+ST.hud.bw/2,ST.hud.top+37,58);
    const pend=ST.flies.filter(f=>f.to==='basket'&&f.b===s&&f.type===b.type&&now<f.t0+f.d).length;
    const pas=Math.min(18,(ST.hud.bw-12)/b.need);
    for(let i=0;i<b.need;i++){X.beginPath();X.arc(x+ST.hud.bw/2+(i-(b.need-1)/2)*pas,ST.hud.top+ST.hud.bh-12,Math.min(6,pas*.4),0,7);X.fillStyle=i<b.n-pend?'#5fbf5a':'#fff6e2';X.fill()}});
  for(let s=0;s<TRAY;s++){const p=slotPos(s),h=ST.hud.slot/2-2;box(p.x-h,p.y-h,h*2,h*2,10,s>=TRAY-2?'rgba(255,205,185,.6)':'rgba(255,246,226,.55)','#a9713f')}
  ST.G.tray.forEach((t,s)=>{if(ST.flies.some(f=>f.to==='tray'&&f.slot===s&&now<f.t0+f.d))return;const p=slotPos(s);draw(IMG[t],p.x,p.y,ST.hud.slot-8)});
  button(ST.hud.undo,'↩ Annuler '+ST.undos,ST.undos>0&&ST.G.history.length>0);button(ST.hud.redo,'⟳ Refaire');button(ST.hud.theme,ST.test?'🎨 Thème':'🏠 Accueil');
  ST.flies=ST.flies.filter(f=>now<f.t0+f.d);
  for(const f of ST.flies){const u=Math.max(0,(now-f.t0)/f.d),e=1-(1-u)**3;
    draw(IMG[f.type],f.from.x+(f.dest.x-f.from.x)*e,f.from.y+(f.dest.y-f.from.y)*e-Math.sin(u*Math.PI)*40,f.s0+(f.s1-f.s0)*e)}
  if(ST.G.status!=='play'&&now>ST.endAt)dessinerFin();
  if(ST.menu)drawMenu();
  if(ST.confirmer)dessinerConfirmation();
  const montrer=!ST.menu&&!ST.confirmer&&ST.G.status==='play'&&!document.hidden;
  try{EV.dessiner(montrer?Math.min(.05,(now-(ST.fxPrev||now))/1000):0,montrer)}catch(e){console.error('calque graphique interrompu :',e);EV.arreter();ST.ev=null}
  ST.fxPrev=now;dessinerAnnonce(montrer);
  requestAnimationFrame(frame);
}
export function hit(x,y){
  const lx=(x-ST.view.x)/ST.view.k,ly=(y-ST.view.y)/ST.view.k;
  const pile=empiles();for(let n=pile.length-1;n>=0;n--){const i=pile[n],it=ST.G.items[i];if(it.gone)continue;
    const q=posItem(it),dx=lx-q.x,dy=ly-q.y,c=Math.cos(-q.a),s=Math.sin(-q.a),T=S*zoom(it.type);
    const u=Math.floor(((dx*c-dy*s)/T+.5)*200),v=Math.floor(((dx*s+dy*c)/T+.5)*200);
    if(u>=0&&v>=0&&u<200&&v<200&&MASK[it.type][(v*200+u)*4+3]>60)return i}
  return -1;
}
export const empiles=()=>ST.G.items.map((_,i)=>i).sort((a,b)=>ST.G.items[a].z-ST.G.items[b].z);
export function tap(x,y){
  const now=performance.now();
  if(ST.accueil){tapAccueil(x,y);return}
  if(ST.confirmer){
    if(inside(ST.hud.oui,x,y)){if(ST.confirmer==='accueil'){ST.accueil=true;themeAuto()}restart();ST.confirmer=null;play('click')}
    else if(inside(ST.hud.non,x,y)){ST.confirmer=null;play('back')}
    return}
  if(ST.menu&&ST.hud.choix&&inside(ST.hud.home,x,y)){ST.menu=false;ST.confirmer='accueil';ST.hud.oui=ST.hud.non=null;return}
  if(ST.menu&&ST.hud.choix&&inside(ST.hud.spin,x,y)){ST.spin=1-ST.spin;store.set('spin',ST.spin);play('click');return}
  if(ST.menu&&ST.hud.choix&&inside(ST.hud.prev,x,y)){ST.menuPage=Math.max(0,(ST.menuPage||0)-1);play('click');return}
  if(ST.menu&&ST.hud.choix&&inside(ST.hud.next,x,y)){ST.menuPage=(ST.menuPage||0)+1;play('click');return}
  if(ST.menu){const r=ST.hud.choix?ST.hud.choix.find(r=>inside(r,x,y)):null,i=r?r.i:-1;
    ST.menu=false;
    if(i>=0){if(i-1!==ST.choix){ST.choix=i-1;forcer(ST.choix);restart()}play('click')}
    return}
  if(ST.G.status!=='play'){if(now>ST.endAt&&tapFin(x,y)){if(ST.G.status==='won'){ST.level++;store.set('level',ST.level);themeAuto()}restart()}return}
  if(inside(ST.hud.snd,x,y)){ST.sound=1-ST.sound;store.set('sound',ST.sound);play('click');return}
  if(inside(ST.hud.theme,x,y)){if(ST.test){ST.menu=true;ST.hud.choix=null}else{ST.confirmer='accueil';ST.hud.oui=ST.hud.non=null}return}
  if(inside(ST.hud.undo,x,y)){if(ST.undos>0&&undo(ST.G)){ST.undos--;ST.flies=[];EV.apresAnnulation();play('back')}return}
  if(inside(ST.hud.redo,x,y)){ST.confirmer='refaire';ST.hud.oui=ST.hud.non=null;return}
  const i=hit(x,y);if(i<0)return;
  const it=ST.G.items[i];
  if(ST.ev){const q=toScreen(it);if(EV.enseveli(q.x,q.y)){ST.shake[i]=now+250;play('refuse');return}}   // objet sous un tas de neige
  const ev=pick(ST.G,i);
  if(!ev){ST.shake[i]=now+250;play('refuse');return}
  ST.started=true;
  const first=ev[0],from=toScreen(it),toB=first.k==='basket';
  ST.flies.push({type:it.type,from,dest:toB?basketPos(first.b):slotPos(first.slot),s0:S*ST.view.k,s1:toB?50:ST.hud.slot-8,t0:now,d:320,to:first.k,b:first.b,slot:first.slot});
  play(toB?'pick-basket':'pick-tray');
  if(spooky()&&(it.type.startsWith('z')||it.type==='cerveau'))grogner();
  if(ev.some(e=>e.k==='done'))play('basket-done',.15);
  ev.filter(e=>e.k==='absorb').forEach((e,n)=>ST.flies.push({type:e.type,from:slotPos(e.slot),dest:basketPos(e.b),s0:ST.hud.slot-8,s1:50,t0:now+350+n*90,d:300,to:'basket',b:e.b}));
  if(ST.G.status!=='play'){ST.endAt=now+800;if(ST.G.status==='won'){play('win-a',.4);play('win-b',.75)}else play('lose',.3)}
}
