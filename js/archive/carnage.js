// ARCHIVE — mode carnage (en attente, version ultérieure 16+). Ce fichier n'est PAS chargé par le jeu.
// Code d'origine, tel quel (globals de l'ancien index.html : X, VW, VH, G, level, hud, view, store, beep, draw,
// toScreen, basketPos, layout, ... et PixiJS 8.23.0 pour les effets de sang — `initFx`, `FX`).
// Pour réactiver le mode : le convertir en module (voir ROADMAP.md), rétablir les crochets `if(carnage…)`
// dans js/game.js (rendu, clics, fin de niveau), le bouton « Mode Carnage » dans js/ui/accueil.js, et le déclenchement au niveau 10.
// ================= MODE CARNAGE =================
let carnage=store.get('carnage',0),crocs=store.get('crocs',0),boutique=false,gain=0;
const BONUS=[
  {cle:'hache',nom:'Hache',img:'khache',prix:30,desc:'Mâchoire et Écorché'},
  {cle:'pieu',nom:'Pieu',img:'kpieu',prix:40,desc:'Cloue la Main, 20 s de répit'},
  {cle:'broyeur',nom:'Broyeur',img:'kbroyeur',prix:60,desc:'Vide les cases du bas'},
  {cle:'sablier',nom:'Sablier',img:'ksablier',prix:50,desc:'+20 s (mode Chrono)'},
  {cle:'tronco',nom:'Tronçonneuse',img:'itronco',prix:60,desc:'Tout accessible 8 s'},
  {cle:'poche',nom:'Poche de sang',img:'ipoche',prix:40,desc:'Répare la case condamnée'},
  {cle:'lance',nom:'Lance-flammes',img:'ilance',prix:60,desc:'Asticots, rat, tripes'},
  {cle:'hachoir',nom:'Hachoir',img:'ihachoir',prix:50,desc:'Débite les cases du bas'}];
// un exemplaire de chaque offert pour découvrir
const stock={};BONUS.forEach(b=>stock[b.cle]=store.get('b_'+b.cle,1));
const majStock=(c,d)=>{stock[c]+=d;store.set('b_'+c,stock[c])};
const MALUS={machoire:'La Mâchoire arrive !',main:'La Main rampe vers vous !',sang:'Ça va gicler !',coeur:'Un Cœur-bombe !',tripes:'Les Tripes se tendent !',ecorche:'L’Écorché s’accroche !',
  asticots:'Une Nuée d’asticots !',rat:'Un Rat écorché !',oeil:'Un Œil arraché !',rocher:'Gare au Rocher !'};
let K={};
function razCarnage(){K={t:0,prev:0,prochain:6,ev:null,repit:0,taches:[],sac:[],miettes:[],crache:null,scie:null,libre:0,soin:null,msg:null,paye:false,boum:null,mort:null,feu:null,coup:null,doigt:null};gain=0;K.emport=retenus().map(b=>b.cle)}

// ----- sons -----
function bruit(duree,freq,vol=.3,delai=0){
  if(!sound)return;
  try{AC=AC||new AudioContext();const n=Math.floor(AC.sampleRate*duree),buf=AC.createBuffer(1,n,AC.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
    const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;
    s.connect(f).connect(g).connect(AC.destination);s.start(AC.currentTime+delai)}catch(e){}
}
const cri=()=>{growl(.25);bruit(.35,900,.4,.1)};
const croc=()=>{bruit(.09,2600,.5);bruit(.18,500,.6,.07)};
const splotch=()=>bruit(.25,700,.45);
const boum=()=>{bruit(.8,300,.9);beep(60,.5)};

// ----- effets Pixi.js (décoratifs : le jeu fonctionne sans) -----
let FX=null;const gouttes=[];
async function initFx(){
  try{
    const app=new PIXI.Application();
    await app.init({resizeTo:window,backgroundAlpha:0,antialias:true,autoDensity:true,resolution:Math.min(devicePixelRatio||1,2),preference:'webgl'});
    Object.assign(app.canvas.style,{position:'fixed',left:0,top:0,pointerEvents:'none'});document.body.appendChild(app.canvas);
    const rond=app.renderer.generateTexture(new PIXI.Graphics().circle(0,0,16).fill(0xffffff));
    const voile=new PIXI.Graphics();app.stage.addChild(voile);
    app.ticker.add(tk=>{const dt=Math.min(.05,tk.deltaMS/1000);
      for(let i=gouttes.length-1;i>=0;i--){const g=gouttes[i];g.vy+=1400*dt;g.s.x+=g.vx*dt;g.s.y+=g.vy*dt;g.vie-=dt;g.s.alpha=Math.min(1,g.vie*2.5);
        g.s.rotation=Math.atan2(g.vy,g.vx);if(g.vie<=0){g.s.destroy();gouttes.splice(i,1)}}
      if(voile.alpha>0)voile.alpha=Math.max(0,voile.alpha-dt*2.2)});
    FX={app,rond,voile};
  }catch(e){FX=null}
}
function montrerFx(v){if(FX)FX.app.canvas.style.display=v?'block':'none'}
function gicler(x,y,n=26,force=1,teintes=[0xa3151b,0x7a0c12,0xc81e24]){
  if(!FX||calme)return;
  for(let i=0;i<n&&gouttes.length<260;i++){const s=new PIXI.Sprite(FX.rond),a=Math.random()*7,v=(90+Math.random()*420)*force,r=(.12+Math.random()*.38);
    s.anchor.set(.5);s.scale.set(r*1.6,r);s.tint=teintes[i%teintes.length];s.position.set(x,y);FX.app.stage.addChild(s);
    gouttes.push({s,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160*force,vie:.5+Math.random()*.6})}
}
function secousse(force=1){
  if(calme||!cv.animate)return;const a=9*force;
  cv.animate([{transform:'translate(0,0)'},{transform:`translate(${a}px,${-a*.6}px)`},{transform:`translate(${-a}px,${a*.5}px)`},{transform:`translate(${a*.5}px,${a*.4}px)`},{transform:'translate(0,0)'}],{duration:280});
}
function flash(){if(!FX||calme)return;FX.voile.clear().rect(0,0,VW,VH).fill(0x8c0000);FX.voile.alpha=.45}

// ----- déroulement -----
const dire=(t)=>{K.msg={t,fin:K.t+1.6}};
function zone(){return{x:view.x,y:view.y,w:W*view.k,h:H*view.k}}
function vieCarnage(now){
  const dt=Math.min(.25,Math.max(0,(now-K.prev)/1000));K.prev=now;
  if(!carnage)return;
  if(G.status==='won'&&!K.paye){K.paye=true;
    const vite=timed?Math.floor(left/5):(K.t<G.items.length*3?15:0);
    gain=20+5*G.sizes.length+vite;crocs+=gain;store.set('crocs',crocs)}
  if(G.status!=='play'){K.ev=null;K.feu=K.coup=null;K.taches=[];K.crache=null;K.miettes=[];G.items.forEach(i=>i.vol=false);return}
  if(menu||accueil||confirmer||boutique||!started||document.hidden)return;
  K.t+=dt;
  const e=K.ev;
  avancerCrachat();
  avancerScie();
  avancerFeu();avancerCoup();
  if(!e){if(K.t>=K.prochain&&K.t>=K.repit)annoncer();return}
  const age=K.t-e.t0;
  if(e.phase==='annonce'){if(age>=2)frapper(e);return}
  if(e.type==='machoire'){
    if(age>.7&&!e.mordu){e.mordu=true;croc();secousse();const p=basketPos(e.b);gicler(p.x,p.y+20,22,.7);
      eclater(e.proie,p.x,p.y+10);e.otage=mordre(G,e.b);
      e.coups=0;e.morceaux=remuer(0);e.ouvrirA=age+.35;e.fermerA=0;e.dernier=age;e.gueule='kmach3'}
    if(e.mordu&&e.coups!==undefined)macher(e,age);
    if(age>7.6&&!e.ouvre){e.ouvre=true;splotch()}
    if(age>=8)finMachoire();
  }else if(e.type==='main'){
    vieMain(e,dt);
  }else if(e.type==='asticots'){
    if(e.mort!==null&&K.t-e.mort>1)finir();
  }else if(e.type==='rat'){
    vieRat(e,dt);
  }else if(e.type==='rocher'){
    vieRocher(e);
  }else if(e.type==='oeil'){
    vieOeil(e);
  }else if(e.type==='ecorche'){
    vieEcorche(e);
  }else if(e.type==='tripes'){
    if(e.boyaux.every(b=>b.coupe!==null&&K.t-b.coupe>.8))finir();
  }else if(e.type==='coeur'){
    const bat=Math.floor(age*(1.2+age*.35));if(bat!==e.bat){e.bat=bat;beep(70,.12);beep(62,.1,.14)}
    if(age>=6)exploser(e);
  }else if(e.type==='sang'&&(!K.taches.length||age>=10)){K.taches=[];finir()}
}
function annoncer(force){
  if(!K.sac.length){K.sac=['machoire','main','sang','coeur','tripes','ecorche','asticots','rat','oeil','rocher'].sort(()=>Math.random()-.5)}
  let type=force||K.sac.pop();
  // sans bonus emporté, le Rat n'aurait rien à voler
  if(!force&&type==='rat'&&!proies().length)type=K.sac.pop()||'sang';
  K.ev={type,phase:'annonce',t0:K.t};cri();
}
function frapper(e){
  e.phase='actif';e.t0=K.t;
  if(e.type==='machoire'){let libres=[0,1,2].filter(i=>G.baskets[i]);if(!libres.length)return finir();
    const garnis=libres.filter(i=>G.baskets[i].n>0);if(garnis.length)libres=garnis;   // elle préfère un panier déjà commencé
    e.b=libres[Math.random()*libres.length|0];G.bloque=e.b;e.proie=G.baskets[e.b].type}
  if(e.type==='main')entrerMain(e);
  if(e.type==='coeur'){const z=zone();e.x=z.x+z.w*(.25+Math.random()*.5);e.y=z.y+z.h*(.25+Math.random()*.45);e.coups=0;e.bat=-1}
  if(e.type==='tripes')tendre(e);
  if(e.type==='ecorche')accrocher(e);
  if(e.type==='asticots')nuee(e);
  if(e.type==='rat')entrerRat(e);
  if(e.type==='oeil')entrerOeil(e);
  if(e.type==='rocher')viserRocher(e);
  if(e.type==='sang'){const z=zone();splotch();secousse(.8);flash();
    for(let i=0;i<7;i++){const x=z.x+z.w*(.12+(i%3)*.38+Math.random()*.1-.05),y=z.y+z.h*(.12+(i/7)*.8);
      K.taches.push({x,y,r:z.w*(.2+Math.random()*.12),a:1,rot:Math.random()*7});gicler(x,y,10,.6)}}
}
function finir(){K.ev=null;K.prochain=K.t+14+Math.random()*10}
function finMachoire(){
  recracher(K.ev);finir();
  const avant=G.tray.length,ev=liberer(G);
  ev.filter(v=>v.k==='absorb').forEach((v,n)=>flies.push({type:v.type,from:slotPos(v.slot),dest:basketPos(v.b),s0:hud.slot-8,s1:50,t0:performance.now()+n*90,d:300,to:'basket',b:v.b}));
  suivreEvenements(ev);
  if(G.status!=='play'){endAt=performance.now()+800;if(G.status==='won')[523,659,784,1046].forEach((f,n)=>beep(f,.2,.4+n*.12))}
}
// ===== La Mâchoire croque puis recrache =====
// elle mâche à un rythme irrégulier : ouvre (grand ou à moitié), puis claque
const hasard=(a,b)=>a+Math.random()*(b-a);
// les morceaux changent de place dans la gueule à chaque coup de dents
const remuer=n=>Array.from({length:6},()=>({x:hasard(-.13,.13),y:hasard(-.03,.07),r:hasard(-3,3),k:Math.max(.19,.28-n*.012)}));
function macher(e,age){
  if(!e.fermerA&&age>=e.ouvrirA&&age<7){        // elle rouvre
    e.grand=Math.random()<.35;e.gueule=e.grand?'kmach1':'kmach2';e.fermerA=age+hasard(.16,.4);e.morceaux=remuer(e.coups)}
  else if(e.fermerA&&age>=e.fermerA){           // et claque
    e.gueule='kmach3';e.fermerA=0;e.coups++;e.dernier=age;e.penche=hasard(-.09,.09);
    e.ouvrirA=age+(Math.random()<.3?hasard(.08,.18):hasard(.3,.75));
    croc();secousse(hasard(.25,.6));const p=basketPos(e.b);gicler(p.x+hasard(-25,25),p.y+hasard(15,40),Math.round(hasard(5,14)),hasard(.3,.6));
    if(Math.random()<.45)eclater(e.proie,p.x+hasard(-20,20),p.y+34,2,.18)}
}
// l'objet éclate en six morceaux
function eclater(type,x,y,n=6,k=.34){
  const img=IMG[type],w=img.width/3,h=img.height/2;
  for(let j=0;j<n;j++){const i=n===6?j:Math.random()*6|0;K.miettes.push({img,sx:(i%3)*w,sy:(i/3|0)*h,w,h,x,y,vx:(i%3-1)*110+(Math.random()-.5)*90,vy:-150-Math.random()*130+(i/3|0)*90,r:(Math.random()-.5)*9,t0:K.t,k})}
}
function recracher(e){
  const it=e.otage;if(!it)return;e.otage=null;
  const p=basketPos(e.b),vers=atterrissage(it);
  K.crache={it,de:{x:(p.x-view.x)/view.k,y:(p.y+12-view.y)/view.k},vers,t0:K.t,d:.65};
  splotch();gicler(p.x,p.y+20,28,.8);
}
function avancerCrachat(){
  const v=K.crache;if(!v||K.t-v.t0<v.d)return;const it=v.it;K.crache=null;
  it.x=v.vers.x;it.y=v.vers.y;it.z=Math.max(...G.items.map(o=>o.z))+1;it.a=(Math.random()-.5)*.8;it.vol=false;it.choc=K.t;
  splotch();secousse(.5);const q=toScreen(it);gicler(q.x,q.y+10,18,.55);
}
function dessinerProie(e){
  const age=K.t-e.t0;if(age>=.7)return;
  // l'objet, diminué, au fond de la gueule ouverte
  const p=basketPos(e.b),s=hud.bw*1.35,q=Math.min(1,age/.25);
  X.save();X.beginPath();X.ellipse(p.x+s*.04,p.y+8,s*.2,s*(age<.45?.17:.11),0,0,7);X.clip();
  image(e.proie,p.x+s*.04,p.y+10,58-24*q);X.restore();
}
function dessinerBouillie(e,f){
  if(!e.mordu||f==='kmach3'||!e.morceaux)return;
  const p=basketPos(e.b),s=hud.bw*1.35,cx=p.x+s*.04,cy=p.y+10,img=IMG[e.proie],w=img.width/3,h=img.height/2;
  X.save();X.beginPath();X.ellipse(cx,cy-2,s*.2,s*(f==='kmach1'?.17:.11),0,0,7);X.clip();
  e.morceaux.forEach((m,i)=>{X.save();X.translate(cx+m.x*s,cy+m.y*s*.7);X.rotate(m.r);X.drawImage(img,(i%3)*w,(i/3|0)*h,w,h,-w*m.k/2,-h*m.k/2,w*m.k,h*m.k);
    X.restore()});
  X.restore();
}
function dessinerCrachat(){
  for(const m of K.miettes){const t=K.t-m.t0,k=m.k;
    X.save();X.globalAlpha=Math.max(0,Math.min(1,(.9-t)*3));X.translate(m.x+m.vx*t,m.y+m.vy*t+450*t*t);X.rotate(m.r*t);
    X.drawImage(m.img,m.sx,m.sy,m.w,m.h,-m.w*k/2,-m.h*k/2,m.w*k,m.h*k);X.restore()}
  K.miettes=K.miettes.filter(m=>K.t-m.t0<.9);
  const v=K.crache;if(!v)return;const u=Math.min(1,(K.t-v.t0)/v.d),it=v.it;
  const q=toScreen({x:v.de.x+(v.vers.x-v.de.x)*u,y:v.de.y+(v.vers.y-v.de.y)*u}),taille=S*view.k*zoom(it.type)*(.5+.6*Math.min(1,u*2));
  image(it.type,q.x,q.y-Math.sin(u*Math.PI)*60*view.k,taille,it.a+u*Math.PI*4);
}

// ===== La Main : ramper, saisir, prendre de l'élan, lancer — un objet à la fois =====
// coordonnées « pièce » (W x H), indépendantes de l'écran
const TAILLE=190;                       // côté du sprite
// point de prise de chaque pose, en fraction du sprite (main tournée vers la droite)
const PRISE={6:[.68,.57],7:[.70,.62],8:[.68,.78],9:[.63,.62],10:[.68,.78],11:[.72,.60],12:[.72,.68],13:[.70,.60]};
const lisse=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2;
const prise=(e,pose)=>{const [fx,fy]=PRISE[pose]||PRISE[8];return{x:e.x+(fx-.5)*TAILLE*e.sens,y:e.y+(fy-.62)*TAILLE}};
function etape(e,nom){e.etat=nom;e.age=0;e.x0=e.x;e.y0=e.y}
function entrerMain(e){
  e.sens=Math.random()<.5?1:-1;e.x=e.sens>0?-90:W+90;e.y=H*.55;e.lancers=0;e.obj=null;e.cible=null;e.pas=0;e.alpha=1;etape(e,'approche');viser(e);
}
// un atterrissage ne recouvre que des objets prévus APRÈS celui-ci dans la solution : le niveau reste faisable
function atterrissage(it){
  const rang={};G.solution.forEach((i,n)=>rang[i]=n);
  const autres=G.items.filter(o=>o!==it&&!o.gone&&!o.vol);let mieux=null,note=-1e9;
  for(let k=0;k<160;k++){
    const x=34+Math.random()*(W-68),y=34+Math.random()*(H-68),dessous=autres.filter(o=>covers({x,y},o));
    if(dessous.some(o=>rang[o.id]<rang[it.id]))continue;
    const loin=Math.hypot(x-it.x,y-it.y),n=(dessous.length?200:0)+Math.min(loin,200)+Math.random()*60;
    if(n>note){note=n;mieux={x,y}}
  }
  return mieux||{x:it.x,y:it.y};
}
function viser(e){
  const libres=G.items.map((_,i)=>i).filter(i=>!G.items[i].gone&&!G.items[i].vol&&isFree(G.items,i)&&i!==e.dernier);
  if(!libres.length){e.cible=null;return}
  const i=libres[Math.random()*libres.length|0],it=G.items[i];e.cible=i;
  e.sens=it.x>=e.x?1:-1;
  // où poser le poignet pour que les doigts tombent sur l'objet
  e.but={x:it.x-(PRISE[8][0]-.5)*TAILLE*e.sens,y:it.y-(PRISE[8][1]-.62)*TAILLE};
  e.duree=Math.min(1,Math.max(.45,Math.hypot(e.but.x-e.x,e.but.y-e.y)/230));
}
const perdu=e=>{const it=G.items[e.cible];return !it||it.gone};   // le joueur a été plus rapide
function vieMain(e,dt){
  e.age+=dt;
  const sortir=()=>{etape(e,'sortie');e.sens=e.x>W/2?1:-1};
  if(e.etat==='approche'){
    if(e.cible===null){viser(e);if(e.cible===null)return;etape(e,'approche')}
    if(perdu(e)){viser(e);etape(e,'approche');return}
    const u=Math.min(1,e.age/e.duree),k=lisse(u);e.x=e.x0+(e.but.x-e.x0)*k;e.y=e.y0+(e.but.y-e.y0)*k;e.pas+=dt*11;
    if(u>=1){etape(e,'cabre');cri()}
  }else if(e.etat==='cabre'){
    if(e.age>=.36){etape(e,'saisie')}
  }else if(e.etat==='saisie'){
    if(e.age>=.2){
      if(perdu(e)){viser(e);etape(e,'approche');return}
      const it=G.items[e.cible];e.obj=it;e.cible=null;e.origine={x:it.x,y:it.y};it.vol=true;e.pos={x:it.x,y:it.y};
      croc();const p=toScreen(it);gicler(p.x,p.y,12,.45);etape(e,'leve');
    }
  }else if(e.etat==='leve'){
    e.y=e.y0-28*lisse(Math.min(1,e.age/.32));
    if(e.age>=.42){e.chute=atterrissage(e.obj);e.sens=e.chute.x>=e.x?1:-1;etape(e,'recul')}
  }else if(e.etat==='recul'){
    const k=lisse(Math.min(1,e.age/.42));e.x=e.x0-e.sens*46*k;e.y=e.y0-14*k;
    if(e.age>=.54){etape(e,'lancer');bruit(.3,2200,.35)}
  }else if(e.etat==='lancer'){
    const k=Math.min(1,e.age/.13);e.x=e.x0+e.sens*78*k*(2-k);e.y=e.y0+20*k;
    if(e.age>=.13){const it=e.obj;e.vol={it,de:{...e.pos},vers:e.chute,a0:it.a,t:0,d:.6};e.obj=null;e.lancers++;e.dernier=it.id;etape(e,'suivi')}
  }else if(e.etat==='suivi'){
    if(e.age>=.5&&!e.vol){
      // sans pieu en réserve, elle finit par se lasser
      if(e.lancers>=5&&!(stock.pieu>0&&equipe().some(b=>b.cle==='pieu')))sortir();else{e.cible=null;viser(e);etape(e,'approche')}
    }
  }else if(e.etat==='sortie'){
    const but=e.sens>0?W+130:-130,k=Math.min(1,e.age/1.2);e.x=e.x0+(but-e.x0)*k*k;e.pas+=dt*13;
    if(k>=1){finir();return}
  }else if(e.etat==='clouee'){
    if(e.age>1.3)e.alpha=Math.max(0,1-(e.age-1.3)/.5);
    if(e.age>=1.8&&!e.vol){finir();return}
  }
  // l'objet tenu suit les doigts (en douceur quand la main se retourne)
  if(e.obj){const g=prise(e,poseMain(e)),k=Math.min(1,dt*18);e.pos.x+=(g.x-e.pos.x)*k;e.pos.y+=(g.y-e.pos.y)*k}
  if(e.vol){const v=e.vol;v.t+=dt;if(v.t>=v.d)poser(e)}
}
function poser(e){
  const v=e.vol,it=v.it;e.vol=null;
  if(v.vers!==v.retour){it.z=Math.max(...G.items.map(o=>o.z))+1;it.a=(Math.random()-.5)*.8}
  it.x=v.vers.x;it.y=v.vers.y;it.vol=false;it.choc=K.t;
  splotch();secousse(.5);const p=toScreen(it);gicler(p.x,p.y+10,18,.55);
}
function clouer(e){
  // elle lâche ce qu'elle tient : l'objet retourne à sa place
  if(e.obj){e.vol={it:e.obj,de:{...e.pos},vers:e.origine,retour:e.origine,a0:e.obj.a,t:0,d:.45};e.obj=null}
  e.cible=null;etape(e,'clouee');boum();secousse(1.6);const p=toScreen(e);gicler(p.x,p.y,55,1);
}
function poseMain(e){
  const a=e.age;
  switch(e.etat){
    case'approche':case'sortie':return Math.floor(e.pas)%6;
    case'cabre':return a<.18?6:7;
    case'saisie':return 8;
    case'leve':return a<.1?8:9;
    case'recul':return a<.16?10:11;
    case'lancer':return 12;
    case'suivi':return a<.3?13:0;
    default:return 14+(Math.floor(a*9)%2);
  }
}
// rebond de l'objet qui vient de retomber
function glisse(it){
  if(it.choc===undefined)return{x:0,y:0};const u=(K.t-it.choc)/.4;if(u>=1||u<0){delete it.choc;return{x:0,y:0}}
  return{x:0,y:-Math.abs(Math.sin(u*Math.PI*2))*(1-u)*20*view.k};
}
function dessinerMain(e){
  const pose=poseMain(e),p=toScreen(e),s=TAILLE*view.k,T=it=>S*view.k*zoom(it.type)*1.08;
  const objet=(it,q,a,h=0)=>{const c=toScreen(q);image(it.type,c.x,c.y-h*view.k,T(it),a)};
  const marche=e.etat==='approche'||e.etat==='sortie';
  const bond=marche?Math.abs(Math.sin(e.pas*Math.PI/3))*7*view.k:0;
  const incline=e.etat==='recul'?-.16*e.sens*Math.min(1,e.age/.3):e.etat==='lancer'?.2*e.sens:e.etat==='clouee'&&e.age<1.3?Math.sin(e.age*42)*.05:0;
  // ombre au sol, sous la main
  X.save();X.globalAlpha=.22*e.alpha;X.fillStyle='#000';X.beginPath();X.ellipse(p.x,p.y+s*.27,s*.3,s*.07,0,0,7);X.fill();X.restore();
  const devant=e.obj&&pose===9;
  if(e.obj&&!devant)objet(e.obj,e.pos,e.obj.a);
  X.save();X.globalAlpha=e.alpha;X.translate(p.x,p.y-bond);X.rotate(incline);X.scale(e.sens,1);X.drawImage(IMG['h'+pose],-s/2,-s*.62,s,s);X.restore();
  if(devant)objet(e.obj,e.pos,e.obj.a);
  if(e.vol){const v=e.vol,u=Math.min(1,v.t/v.d),q={x:v.de.x+(v.vers.x-v.de.x)*u,y:v.de.y+(v.vers.y-v.de.y)*u},h=Math.sin(u*Math.PI)*110;
    const c=toScreen(q);X.save();X.globalAlpha=.2;X.fillStyle='#000';X.beginPath();X.ellipse(c.x,c.y+S*view.k*.3,S*view.k*.3*(1-h/300),S*view.k*.09,0,0,7);X.fill();X.restore();
    objet(v.it,q,v.a0+u*Math.PI*4*(v.vers.x>v.de.x?1:-1),h)}
}

function exploser(e){
  boum();flash();secousse(2);gicler(e.x,e.y,80,1.5);
  K.boum={x:e.x,y:e.y,fin:K.t+.7};
  if(G.cap===TRAY){G.cap=TRAY-1;dire('Une case est condamnée !');if(G.tray.length>=G.cap){G.status='lost';endAt=performance.now()+900}}
  finir();
}
function suivreEvenements(ev){
  if(carnage&&ev.some(v=>v.k==='done'))for(const v of ev)if(v.k==='done'){const p=basketPos(v.b);gicler(p.x,p.y,30,.8,[0xf4b03e,0x5fbf8f,0x5aa9e6,0xf2785c])}
}

// ----- bonus -----
function utiliser(b){
  const e=K.ev,c=b.cle;
  if(c==='tronco'&&(K.scie||G.libre))return;
  if(c==='poche'&&K.soin)return;
  if(c==='lance'&&K.feu||c==='hachoir'&&K.coup)return;
  if(dispo(c)<1){dire('Plus de '+b.nom);beep(130,.12);return}
  if(c==='lance'){
    if(!(e&&GRILLABLES.includes(e.type))){dire('Rien à griller');beep(130,.12);return}
    K.feu={t0:K.t,fait:false};bruit(1.1,900,.6);
  }else if(c==='hachoir'){
    if(!hachoir()){dire('Rien à hacher en bas');beep(130,.12);return}
  }else if(c==='hache'){
    if(e&&e.type==='ecorche'){
      if(e.tombe!==null)return;
      bruit(.3,1800,.7);croc();if(e.phase==='actif')lacher(e);else finir();majStock(c,-1);return}
    if(!(e&&e.type==='machoire')){dire('Rien à trancher');beep(130,.12);return}
    const p=e.phase==='actif'?basketPos(e.b):{x:VW/2,y:hud.top+60};
    bruit(.3,1800,.7);croc();secousse(1.5);gicler(p.x,p.y,60,1.1);
    K.mort={x:p.x,y:p.y,fin:K.t+.8};
    if(e.phase==='actif')finMachoire();else finir();
  }else if(c==='pieu'){
    K.repit=K.t+20;croc();secousse();
    if(e&&e.type==='main'&&e.phase==='actif'){if(e.etat!=='clouee')clouer(e)}
    else if(e&&e.phase==='annonce')finir();
    dire('20 secondes de répit');
  }else if(c==='broyeur'){
    if(!G.tray.length){dire('Les cases sont déjà vides');beep(130,.12);return}
    G.tray.forEach((t,s)=>{const p=slotPos(s);gicler(p.x,p.y,16,.7)});bruit(.6,1200,.6);secousse();broyer(G);
  }else if(c==='tronco'){
    K.scie={t0:K.t,d:2.2};moteur(2.2);
    if(e&&e.type==='asticots'){if(e.phase!=='actif')finir();else ecraser(e)}
    if(e&&e.type==='ecorche'){if(e.phase!=='actif')finir();else if(e.tombe===null)lacher(e)}
  }else if(c==='poche'){
    if(G.cap>=TRAY){dire('Aucune case à réparer');beep(130,.12);return}
    K.soin={t0:K.t,s:G.cap};splotch();G.cap=TRAY;
  }else{
    if(!timed){dire('Utile en mode Chrono seulement');beep(130,.12);return}
    left+=20;dire('+20 secondes');beep(880,.15);gicler(VW/2,hud.st+30,25,.5);
  }
  majStock(c,-1);
}
function tapCarnage(x,y){
  const r0=K.ev;if(r0&&r0.type==='rat'&&r0.phase==='actif'&&tapRat(r0,x,y))return true;
  const r=hud.bonus.find(r=>inside(r,x,y));if(r){utiliser(r.b);return true}
  const e=K.ev;
  if(e&&e.type==='coeur'&&e.phase==='actif'&&Math.hypot(x-e.x,y-e.y)<62){
    e.coups++;splotch();gicler(x,y,12,.6);secousse(.4);
    if(e.coups>=5){gicler(e.x,e.y,50,1);boum();dire('Cœur crevé !');finir()}
    return true}
  if(K.taches.some(t=>t.a>.25&&Math.hypot(x-t.x,y-t.y)<t.r*.8)){essuyer(x,y,.5);return true}
  if(e&&e.type==='asticots'&&e.phase==='actif'&&e.mort===null){const p=toScreen(e);
    if(Math.hypot(x-p.x,y-p.y)<RN*view.k){e.coups++;splotch();secousse(.4);gicler(x,y,10,.5,[0xf1e2b8,0xe8d49a]);if(e.coups>=5){ecraser(e);dire('Nuée écrasée !')}return true}}
  if(e&&e.type==='ecorche'&&e.phase==='actif'&&tapEcorche(e,x,y))return true;
  if(e&&e.type==='main'&&e.phase==='actif'){const p=toScreen(e);if(Math.hypot(x-p.x,y-p.y+20*view.k)<46*view.k){splotch();beep(130,.1);return true}}
  return false;
}
let dernierFrot=0;
function essuyer(x,y,force=.09){
  if(!carnage||!K.taches||!K.taches.length||accueil)return;
  let touche=false;for(const t of K.taches)if(Math.hypot(x-t.x,y-t.y)<t.r){t.a-=force;touche=true}
  K.taches=K.taches.filter(t=>t.a>.05);
  if(touche&&performance.now()-dernierFrot>120){dernierFrot=performance.now();bruit(.08,1500,.15)}
}

// ----- dessin -----
function image(k,x,y,s,a=0,flip=1,alpha=1){X.save();X.globalAlpha=alpha;X.translate(x,y);X.rotate(a);X.scale(flip,1);X.drawImage(IMG[k],-s/2,-s/2,s,s);X.restore()}
// sur les paniers, les cases et les boutons
function decorCarnage(now){
  for(let s=G.cap;s<TRAY;s++){const p=slotPos(s),h=hud.slot/2-2;box(p.x-h,p.y-h,h*2,h*2,10,'rgba(90,10,14,.85)','#3a0508');image('ksplat',p.x,p.y,hud.slot)}
  hud.bonus.forEach(r=>{const b=r.b,n=dispo(b.cle),utile=(b.cle==='poche'&&G.cap<TRAY)||K.ev&&((b.cle==='tronco'&&K.ev.type==='tripes')||(b.cle==='hache'&&K.ev.type==='machoire')||(b.cle==='pieu'&&K.ev.type==='main')||(b.cle==='hache'&&K.ev.type==='ecorche')||(b.cle==='lance'&&GRILLABLES.includes(K.ev.type)));
    const p=utile&&!calme?(1+Math.sin(now/140))/2:0;
    X.save();if(p){X.shadowColor='#ff2a2a';X.shadowBlur=8+12*p}
    box(r.x,r.y,r.w,r.h,12,n>0?'#2b1416':'rgba(43,20,22,.55)',utile?'#ff4b4b':'#8c1016');X.restore();
    image(b.img,r.x+r.w/2,r.y+r.h/2-6,Math.min(40,r.w-4),0,1,n>0?1:.4);
    box(r.x+r.w/2-11,r.y+r.h-15,22,14,7,'#ffe8d6');text('×'+n,r.x+r.w/2,r.y+r.h-7,11,'#2b1416')});
}
// par-dessus la pièce
function effetsCarnage(now){
  const e=K.ev;
  if(e&&e.type==='tripes'&&e.phase==='actif')dessinerTripes(e);
  if(e&&e.type==='ecorche'&&e.phase==='actif')dessinerEcorche(e);
  if(e&&e.phase==='actif'){if(e.type==='asticots')dessinerNuee(e);if(e.type==='rat')dessinerRat(e);if(e.type==='oeil')dessinerOeil(e);if(e.type==='rocher')dessinerRocher(e)}
  dessinerFeu();dessinerCoup();
  if(e&&e.phase==='actif'){const age=K.t-e.t0;
    if(e.type==='machoire'){const p=basketPos(e.b),f=age<.45?'kmach1':age<.7?'kmach2':e.ouvre&&e.otage?'kmach1':e.gueule||'kmach3';
      // petit écrasement au claquement
      const choc=f==='kmach3'&&e.coups?Math.max(0,1-(age-e.dernier)/.18):0;
      image(f,p.x,p.y+8+choc*5,hud.bw*(f==='kmach3'?1.18+choc*.12:1.35),age>.7?(e.penche||0)+Math.sin(now/90)*.025:0);
      dessinerProie(e);dessinerBouillie(e,f);
      box(p.x-26,p.y+48,52,20,10,'#2b1416','#ff4b4b');text(Math.ceil(8-age)+' s',p.x,p.y+59,12,'#fff')}
    if(e.type==='main')dessinerMain(e);
    if(e.type==='coeur'){const b=Math.max(0,Math.sin(age*(1.2+age*.35)*Math.PI*2)),s=104+b*14+e.coups*5;
      image(b>.5?'kcoeur2':'kcoeur1',e.x,e.y,s);
      box(e.x-46,e.y+56,92,24,12,'#2b1416','#ff4b4b');text('Touchez ×'+(5-e.coups),e.x,e.y+69,13,'#fff')}
  }
  dessinerCrachat();
  dessinerScie();dessinerSoin();
  for(const t of K.taches)image('ksplat',t.x,t.y,t.r*2,t.rot,1,Math.min(1,t.a)*.96);
  if(K.taches.length&&e&&e.type==='sang'&&K.t-e.t0<5){box(VW/2-86,view.y+4,172,26,13,'rgba(43,20,22,.9)');text('Essuyez avec le doigt !',VW/2,view.y+18,13,'#fff')}
  if(K.boum&&K.t<K.boum.fin)image('kboum',K.boum.x,K.boum.y,230-(K.boum.fin-K.t)*140,0,1,Math.min(1,(K.boum.fin-K.t)*2));
  if(K.mort&&K.t<K.mort.fin)image('kmach4',K.mort.x,K.mort.y+(K.mort.fin-K.t<.4?(0.4-(K.mort.fin-K.t))*120:0),130,0,1,Math.min(1,(K.mort.fin-K.t)*2.5));
  if(e&&e.phase==='annonce'){const z=calme?1:1+.05*Math.sin(now/90),w=Math.min(300,VW-30)*z,y=view.y+view.k*H*.36;
    X.save();X.shadowColor='#ff2a2a';X.shadowBlur=22;box(VW/2-w/2,y-26,w,52,14,'#3a0508','#ff4b4b');X.restore();
    X.font=FONTE(19*z);X.textAlign='center';X.textBaseline='middle';X.fillStyle='#ffe8d6';X.fillText(MALUS[e.type],VW/2,y+1,w-24)}
  if(K.msg&&K.t<K.msg.fin){box(VW/2-130,hud.ty-86,260,28,14,'rgba(43,20,22,.92)');text(K.msg.t,VW/2,hud.ty-71,13,'#ffe8d6')}
}

// ===== Les Tripes : deux boyaux en travers de la pièce, à trancher d'un glissement =====
const EP=30;                                   // épaisseur d'un boyau, en unités de la pièce
function tendre(e){
  const boyau=(y,pente,motifs)=>({y,pente,motifs,coupe:null,x:0});
  e.boyaux=[boyau(H*.34,18,['t0','t2','t3']),boyau(H*.67,-22,['t3','t1','t0'])];
  croc();secousse();K.msg={t:'Tranchez-les d’un glissement !',fin:K.t+4};
  e.boyaux.forEach(b=>{for(const x of [8,W-8]){const p=toScreen({x,y:yg(b,x)});gicler(p.x,p.y,14,.5)}});
}
const yg=(b,x)=>b.y+b.pente*(x/W-.5)+Math.sin(x/W*Math.PI)*16;
function sousBoyau(it){
  const e=K.ev;if(!carnage||!e||e.type!=='tripes'||e.phase!=='actif')return false;
  return e.boyaux.some(b=>b.coupe===null&&Math.abs(it.y-yg(b,it.x))<EP*.5+22);
}
// les gestes : pendant les Tripes, on ne ramasse qu'au relâchement, pour ne pas prendre un objet en tranchant
let geste=null;
function appui(x,y){
  lumiere(x,y);
  const e=K.ev,tripes=carnage&&!accueil&&!confirmer&&!boutique&&!menu&&G.status==='play'&&e&&e.type==='tripes'&&e.phase==='actif';
  if((tripes||noir()&&!menu&&!confirmer)&&y>view.y-10&&y<hud.bas){geste={x,y,px:x,py:y,long:0};return}
  geste=null;lumiere(x,y);tap(x,y);
}
function relache(x,y){const g=geste;geste=null;if(g&&g.long<14)tap(g.x,g.y)}
function trancher(x,y){
  const g=geste,e=K.ev;if(!g)return;
  if(e&&e.type==='oeil'){g.long+=Math.hypot(x-g.px,y-g.py);g.px=x;g.py=y;return}
  if(!e||e.type!=='tripes')return;
  const a={x:(g.px-view.x)/view.k,y:(g.py-view.y)/view.k},b={x:(x-view.x)/view.k,y:(y-view.y)/view.k};
  g.long+=Math.hypot(x-g.px,y-g.py);g.px=x;g.py=y;
  for(const bo of e.boyaux){
    if(bo.coupe!==null)continue;
    for(let i=0;i<=16;i++){const qx=a.x+(b.x-a.x)*i/16,d=a.y+(b.y-a.y)*i/16-yg(bo,qx),d0=a.y-yg(bo,a.x);
      if(Math.abs(d)<4||d*d0<0){if(qx>0&&qx<W)couper(bo,qx);break}}
  }
}
function couper(b,x){
  if(b.coupe!==null)return;b.coupe=K.t;b.x=Math.max(50,Math.min(W-50,x));
  if(K.ev&&K.ev.boyaux&&K.ev.boyaux.every(o=>o.coupe!==null))K.msg=null;
  const p=toScreen({x:b.x,y:yg(b,b.x)});splotch();bruit(.2,3000,.35);secousse(.8);gicler(p.x,p.y,55,1);
}
// un morceau de boyau, posé le long de la courbe entre deux abscisses
function troncon(b,cle,x0,x1,gonfle){
  const img=IMG[cle],xm=(x0+x1)/2,a=Math.atan2(yg(b,x1)-yg(b,x0),x1-x0),p=toScreen({x:xm,y:yg(b,xm)});
  const w=Math.hypot(x1-x0,yg(b,x1)-yg(b,x0))*view.k+2,h=240*(EP/60)*view.k*gonfle;
  X.save();X.translate(p.x,p.y);X.rotate(a);X.drawImage(img,-w/2,-h/2,w,h);X.restore();
}
function dessinerTripes(e){
  const att=img=>IMG[img].width*EP/60;
  for(const b of e.boyaux){
    const L=-4,R=W+4,aL=att('t4'),aR=att('t5'),n=b.motifs.length,pas=(R-L-aL-aR)/n;
    const sort=Math.min(1,(K.t-e.t0)/.45),pouls=1+(calme?0:Math.sin(K.t*5+b.y)*.04);
    const tout=()=>{troncon(b,'t4',L,L+aL,pouls);b.motifs.forEach((m,i)=>troncon(b,m,L+aL+i*pas,L+aL+(i+1)*pas,pouls));troncon(b,'t5',R-aR,R,pouls)};
    const masque=(x0,x1)=>{const p=toScreen({x:x0,y:0}),q=toScreen({x:x1,y:0});X.beginPath();X.rect(p.x,0,Math.max(0,q.x-p.x),VH);X.clip()};
    if(b.coupe===null){X.save();if(sort<1)masque(L-20,L+(R-L+20)*sort);tout();X.restore();continue}
    const u=(K.t-b.coupe)/.8;if(u>=1)continue;
    const k=1-u*u;X.save();X.globalAlpha=Math.min(1,(1-u)*2.5);
    for(const [cle,bout,dir] of [['t7',L+(b.x-L)*k,-1],['t6',R-(R-b.x)*k,1]]){
      const bw=att(cle),limite=bout+dir*bw*.55;X.save();dir<0?masque(L-30,Math.max(L-30,limite)):masque(Math.min(R+30,limite),R+30);tout();X.restore();
      dir<0?troncon(b,cle,bout-bw*.55-3,bout+bw*.45-3,1):troncon(b,cle,bout-bw*.45+3,bout+bw*.55+3,1)}
    X.restore();
  }
}

// ===== La Tronçonneuse : trois passes dans le tas =====
function moteur(d){
  if(!sound)return;
  try{AC=AC||new AudioContext();const t=AC.currentTime,o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain(),f=AC.createBiquadFilter();
    o.type='sawtooth';o.frequency.setValueAtTime(55,t);o.frequency.linearRampToValueAtTime(120,t+.3);o.frequency.linearRampToValueAtTime(95,t+d);
    l.type='square';l.frequency.value=34;lg.gain.value=28;l.connect(lg).connect(o.frequency);f.type='lowpass';f.frequency.value=1400;
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.3,t+.1);g.gain.setValueAtTime(.3,t+d-.2);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(f).connect(g).connect(AC.destination);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}catch(e){}
}
function posScie(){
  const u=Math.min(1,(K.t-K.scie.t0)/K.scie.d),passe=Math.min(2,Math.floor(u*3)),v=u*3-passe,sens=passe%2?-1:1;
  return{x:sens>0?-70+v*(W+140):W+70-v*(W+140),y:H*(.2+passe*.3)+Math.sin(v*14)*14,sens,u};
}
function avancerScie(){
  const s=K.scie;if(!s){if(G.libre&&K.t>=K.libre){G.libre=false}return}
  const p=posScie(),q=toScreen(p);
  if(Math.random()<.55)gicler(q.x+p.sens*30*view.k,q.y,4,.55);
  if(!s.dernier||K.t-s.dernier>.14){s.dernier=K.t;secousse(.45)}
  for(const it of G.items)if(!it.gone&&!it.vol&&it.choc===undefined&&Math.hypot(it.x-p.x,it.y-p.y)<60)it.choc=K.t;
  if(K.ev&&K.ev.type==='tripes'&&K.ev.phase==='actif')for(const b of K.ev.boyaux)if(Math.abs(p.y-yg(b,p.x))<70&&p.x>40&&p.x<W-40)couper(b,p.x);
  if(p.u>=1){
    if(K.ev&&K.ev.type==='tripes'&&K.ev.phase==='actif')K.ev.boyaux.forEach(b=>couper(b,W*.5));
    K.scie=null;G.libre=true;K.libre=K.t+8;
  }
}
function dessinerScie(){
  if(K.scie){const p=posScie(),q=toScreen(p),f=['t9','t10','t11','t10'][Math.floor(K.t*18)%4];
    image(f,q.x,q.y+Math.sin(K.t*70)*2,170*view.k,0,p.sens)}
  else if(G.libre){box(VW/2-105,view.y+4,210,28,14,'rgba(163,21,27,.93)');text('Tout est accessible : '+Math.ceil(K.libre-K.t)+' s',VW/2,view.y+19,13,'#fff')}
}
// ===== La Poche de sang recoud la case condamnée =====
function dessinerSoin(){
  const s=K.soin;if(!s)return;const a=K.t-s.t0,p=slotPos(s.s);
  if(a>2){K.soin=null;return}
  if(a<1.1){const y=p.y-92+Math.min(1,a/.25)*14;image(a<.5?'t12':'t13',p.x-14,y,104,a<.5?0:Math.sin(a*40)*.04);
    if(a>.5){for(let i=0;i<3;i++){const v=((a*2.2+i/3)%1);image('t15',p.x,y+30+v*48,26,0,1,1-v*.3)}
      if(!s.gicle){s.gicle=true;splotch();gicler(p.x,p.y,24,.5)}}}
  else{if(!s.cousu){s.cousu=true;croc();beep(880,.15);gicler(p.x,p.y,18,.4)}image('t14',p.x,p.y,hud.slot*(1.25-Math.min(.25,(a-1.1))),0,1,Math.min(1,(2-a)*3))}
}

// ===== L'Écorché : pendu par les mains au 2e panier, il masque une partie du tas =====
const EC={w:403,h:702,ax:201.5,ay:78,ecart:182,coups:6};
function accrocher(e){e.coups=0;e.tombe=null;e.cri=0;e.ruade=K.t+1.2;e.finRuade=0;croc();secousse(1);K.msg={t:'Tapez sur ses mains !',fin:K.t+5}}
function geoEcorche(e){
  const ax=basketPos(1).x,ay=hud.top+hud.bh-9,bas=view.y+view.k*H;
  const s=Math.min(hud.bw*.98,(bas-ay)*.8/3.4)/EC.ecart;
  const entre=Math.min(1,(K.t-e.t0)/.4),rue=K.t<e.finRuade?1:0;
  let a=calme?0:Math.sin((K.t-e.t0)*2.3)*(.07+.05*rue),dy=-(1-entre)*40;
  if(e.tombe!==null){const u=K.t-e.tombe;dy+=u<.18?0:(u-.18)**2*1500;a+=(u>.18?(u-.18)*.7:0)}
  return{ax,ay:ay+dy,s,a,entre};
}
function poseEcorche(e){
  if(e.tombe!==null)return K.t-e.tombe<.18?3:4;
  if(K.t<e.cri)return 3;
  if(K.t<e.finRuade)return 1+Math.floor((K.t-e.t0)*5)%2;
  return 0;
}
function vieEcorche(e){
  if(e.tombe!==null){if(K.t-e.tombe>.95)finir();return}
  if(K.t>=e.ruade){          // il gigote et bouscule le tas
    e.finRuade=K.t+1.1;e.ruade=K.t+hasard(2.2,3.6);if(Math.random()<.4){e.cri=K.t+.5;cri()}
    const g=geoEcorche(e),pieds={x:(g.ax-view.x)/view.k,y:(g.ay+600*g.s-view.y)/view.k};
    for(const it of G.items)if(!it.gone&&!it.vol&&Math.hypot(it.x-pieds.x,it.y-pieds.y)<95)it.choc=K.t;
  }
}
function lacher(e){e.tombe=K.t;K.msg=null;boum();secousse(1.4);const g=geoEcorche(e);for(const d of [-1,1])gicler(g.ax+d*EC.ecart/2*g.s,g.ay,20,.7)}
const masquesEc=[];
function masqueEcorche(n){
  if(!masquesEc[n]){const c=document.createElement('canvas');c.width=EC.w;c.height=EC.h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(IMG['ec'+n],0,0,EC.w,EC.h);masquesEc[n]=x.getImageData(0,0,EC.w,EC.h).data}
  return masquesEc[n];
}
// vrai si le doigt tombe sur lui : ses mains le font lâcher, son corps protège les objets
function tapEcorche(e,x,y){
  if(e.tombe!==null)return false;
  const g=geoEcorche(e),c=Math.cos(g.a),s=Math.sin(g.a),dx=x-g.ax,dy=y-g.ay,lx=(dx*c+dy*s)/g.s,ly=(-dx*s+dy*c)/g.s;
  const r=Math.max(27/g.s,48);
  if([-1,1].some(d=>Math.hypot(lx-d*EC.ecart/2,ly)<r)){
    e.coups++;e.cri=K.t+.45;splotch();secousse(.5);gicler(x,y,14,.6);
    if(e.coups>=EC.coups){lacher(e);dire('Il a lâché prise !')}
    return true}
  const u=Math.round(lx+EC.ax),v=Math.round(ly+EC.ay);
  if(u>=0&&v>=0&&u<EC.w&&v<EC.h&&masqueEcorche(poseEcorche(e))[(v*EC.w+u)*4+3]>60){
    beep(130,.12);K.msg={t:'Il gêne ! Tapez sur ses mains',fin:K.t+1.6};return true}
  return false;
}
function dessinerEcorche(e){
  const g=geoEcorche(e);
  X.save();X.globalAlpha=g.entre;X.translate(g.ax,g.ay);X.rotate(g.a);X.scale(g.s,g.s);X.drawImage(IMG['ec'+poseEcorche(e)],-EC.ax,-EC.ay,EC.w,EC.h);X.restore();
  if(e.tombe===null){const bx=g.ax,by=g.ay-2;box(bx-22,by-9,44,19,9,'#2b1416','#ff4b4b');text('×'+(EC.coups-e.coups),bx,by+1,12,'#fff')}
}

// ===== Nuée d'asticots, Rat écorché, Œil arraché, Lance-flammes, Hachoir =====
const RN=92;                                   // rayon de la nuée, en unités de la pièce
function nuee(e){
  const vus=G.items.filter((it,i)=>!it.gone&&!it.vol&&isFree(G.items,i));
  let mieux={x:W/2,y:H/2},note=-1;
  for(const it of vus){const n=G.items.filter(o=>!o.gone&&Math.hypot(o.x-it.x,o.y-it.y)<RN).length+Math.random();if(n>note){note=n;mieux=it}}
  e.x=Math.max(70,Math.min(W-70,mieux.x));e.y=Math.max(70,Math.min(H-70,mieux.y));e.coups=0;e.mort=null;splotch();K.msg={t:'Écrasez la nuée !',fin:K.t+4};
}
function sousAsticots(it){const e=K.ev;return!!(carnage&&e&&e.type==='asticots'&&e.phase==='actif'&&e.mort===null&&Math.hypot(it.x-e.x,it.y-e.y)<RN)}
function ecraser(e){if(e.mort!==null)return;e.mort=K.t;K.msg=null;splotch();secousse(1);const p=toScreen(e);gicler(p.x,p.y,50,.9,[0xf1e2b8,0xe8d49a,0xa3151b])}
function dessinerNuee(e){
  const p=toScreen(e),s=RN*2.45*view.k;
  if(e.mort!==null){image('m3',p.x,p.y,s,0,1,Math.max(0,1-(K.t-e.mort)));return}
  const pop=Math.min(1,(K.t-e.t0)/.35),k=pop*(1-e.coups*.06);
  image(Math.floor(K.t*5)%2?'m0':'m1',p.x,p.y+Math.sin(K.t*9)*2,s*k,Math.sin(K.t*3)*.04);
  for(let i=0;i<5;i++){const a=K.t*(.5+i*.11)+i*1.26,r=RN*(.78+.14*Math.sin(K.t*2+i))*view.k;
    image('m2',p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.75,54*view.k*pop,a+1.2,Math.cos(a+1.57)<0?-1:1)}
  box(p.x-22,p.y+RN*view.k*.8,44,19,9,'#2b1416','#ff4b4b');text('×'+(5-e.coups),p.x,p.y+RN*view.k*.8+10,12,'#fff');
}

// ----- le Rat -----
const proies=()=>hud.bonus.filter(r=>stock[r.b.cle]>0&&r.b.cle!=='lance');
const dispo=c=>stock[c]-(K.ev&&K.ev.butin===c?1:0);     // ce que le rat tient n'est plus utilisable
function entrerRat(e){
  const a=proies();if(!a.length)return finir();
  const r=a[Math.random()*a.length|0],i=BONUS.indexOf(r.b),cible={x:r.x+r.w/2,y:r.y+4},g=cible.x>VW/2;
  e.i=i;e.butin=null;e.coups=0;e.etat='aller';e.age=0;e.x=g?-60:VW+60;e.y=cible.y-30;e.de={x:e.x,y:e.y};e.vers=cible;e.duree=1.4;e.sens=g?1:-1;
  const z=zone(),pt=()=>({x:z.x+z.w*(.15+Math.random()*.7),y:z.y+z.h*(.2+Math.random()*.7)});
  e.route=[pt(),pt(),pt(),pt(),{x:Math.random()<.5?-70:VW+70,y:z.y+z.h*.6}];
  cri();K.msg={t:'Touchez le rat 3 fois !',fin:K.t+4};
}
function vieRat(e,dt){
  e.age+=dt;
  if(e.etat==='assomme'){if(e.age>1.3)finir();return}
  const u=Math.min(1,e.age/e.duree),x=e.de.x+(e.vers.x-e.de.x)*u;
  if(Math.abs(e.vers.x-e.de.x)>4)e.sens=e.vers.x>e.de.x?1:-1;
  e.x=x;e.y=e.de.y+(e.vers.y-e.de.y)*u-Math.abs(Math.sin(u*Math.PI*3))*14;
  if(u<1)return;
  if(e.etat==='aller'){e.etat='fuite';e.butin=BONUS[e.i].cle;croc();dire('Il vole : '+BONUS[e.i].nom+' !')}
  const n=e.route.shift();
  if(!n){if(e.butin){majStock(e.butin,-1);e.butin=null;dire('Le rat s’est échappé…');beep(130,.3)}finir();return}
  e.de={x:e.x,y:e.y};e.vers=n;e.age=0;e.duree=1.35;
}
function assommer(e){e.etat='assomme';e.age=0;if(e.butin)dire('Bonus récupéré !');e.butin=null;boum();gicler(e.x,e.y,35,.8)}
function tapRat(e,x,y){
  if(e.etat==='assomme'||Math.hypot(x-e.x,y-e.y)>44)return false;
  e.coups++;splotch();beep(1500,.08);gicler(x,y,14,.6);secousse(.5);
  if(e.coups>=3)assommer(e);
  return true;
}
function dessinerRat(e){
  const s=Math.min(128,VW*.34),k=e.etat==='assomme'?'m7':e.etat==='fuite'?'m6':Math.floor(K.t*10)%2?'m4':'m5';
  image(k,e.x,e.y,s,0,e.sens,e.etat==='assomme'?Math.min(1,(1.3-e.age)*3):1);
  if(e.butin)image(BONUS[e.i].img,e.x+e.sens*s*.2,e.y+s*.08,s*.34,Math.sin(K.t*12)*.2);
  if(e.etat!=='assomme'){box(e.x-20,e.y-s*.56,40,18,9,'#2b1416','#ff4b4b');text('×'+(3-e.coups),e.x,e.y-s*.56+10,12,'#fff')}
}

// ----- l'Œil arraché : il roule, éclate, et la pièce plonge dans le noir -----
const NOIR=10;
function entrerOeil(e){e.sens=Math.random()<.5?1:-1;e.gicle=false;const z=zone();K.doigt={x:z.x+z.w/2,y:z.y+z.h*.55};splotch()}
const noir=()=>{const e=K.ev;return!!(carnage&&e&&e.type==='oeil'&&e.phase==='actif'&&K.t-e.t0>=1.9)};
function lumiere(x,y){if(K.ev&&K.ev.type==='oeil')K.doigt={x,y}}
function vieOeil(e){
  const age=K.t-e.t0;
  if(age>=1.5&&!e.gicle){e.gicle=true;const z=zone(),x=z.x+z.w/2,y=z.y+z.h/2;splotch();boum();flash();gicler(x,y,70,1.3);K.msg={t:'Glissez le doigt pour voir',fin:K.t+4}}
  if(age>=1.9+NOIR)finir();
}
function dessinerOeil(e){
  const age=K.t-e.t0,z=zone(),cx=z.x+z.w/2,cy=z.y+z.h/2,s=Math.min(150,VW*.4);
  if(age<1.5){const u=age/1.5,x0=e.sens>0?-80:VW+80,x=x0+(cx-x0)*lisse(u);
    image(Math.floor(age*6)%2?'m8':'m9',x,cy-Math.abs(Math.sin(u*Math.PI*3))*60*(1-u),s,Math.sin(age*14)*.5,e.sens);return}
  const a=Math.min(1,(age-1.5)/.4)*Math.min(1,(1.9+NOIR-age)/.6),d=K.doigt,r=Math.min(78,VW*.2);
  if(age>=1.5){const g=X.createRadialGradient(d.x,d.y,r*.55,d.x,d.y,r*1.25);g.addColorStop(0,'rgba(8,0,2,0)');g.addColorStop(1,`rgba(8,0,2,${.97*a})`);
    const haut=hud.top+hud.bh+2;X.fillStyle=g;X.fillRect(0,haut,VW,hud.bas-haut)}
  if(age<2.4)image('m10',cx,cy,s*1.35,0,1,Math.min(1,(2.4-age)*2));
  else if(noir())text(Math.ceil(1.9+NOIR-age)+' s',VW/2,view.y+18,14,'#ff8080');
}

// ----- Lance-flammes -----
const GRILLABLES=['asticots','rat','tripes'];
function avancerFeu(){
  const f=K.feu;if(!f)return;const e=K.ev;
  if(!f.fait&&K.t-f.t0>.55){f.fait=true;
    if(e&&GRILLABLES.includes(e.type)){
      if(e.phase!=='actif')finir();
      else if(e.type==='asticots')ecraser(e);
      else if(e.type==='rat'){if(e.etat!=='assomme')assommer(e)}
      else e.boyaux.forEach(b=>couper(b,W*.5))}}
  if(K.t-f.t0>1.3)K.feu=null;
}
function dessinerFeu(){
  const f=K.feu;if(!f)return;const a=K.t-f.t0,o={x:view.x+52,y:view.y+view.k*H*.86},e=K.ev;
  if(e&&e.phase==='actif'&&e.type==='asticots')f.but=toScreen(e);
  if(e&&e.phase==='actif'&&e.type==='rat')f.but={x:e.x,y:e.y};
  const but=f.but||toScreen({x:W*.62,y:H*.45});
  let ang=Math.atan2(but.y-o.y,but.x-o.x);if(e&&e.type==='tripes')ang+=Math.sin(a*9)*.45;
  const long=Math.max(150,Math.hypot(but.x-o.x,but.y-o.y)+40);
  const retourne=Math.cos(ang)<0?-1:1;
  X.save();X.translate(o.x,o.y);X.rotate(ang);
  if(a>.2&&a<1.15){const l=long*Math.min(1,(a-.2)/.2),k=Math.floor(K.t*14)%2?'m12':'m13';
    X.globalAlpha=Math.min(1,(1.15-a)*4);X.drawImage(IMG[k],18,-l*.34,l*1.08,l*.68);X.globalAlpha=1;
    if(Math.random()<.5){const d=Math.random()*l;gicler(o.x+Math.cos(ang)*d,o.y+Math.sin(ang)*d,3,.35,[0xff9a1f,0xffd23a,0xe0461a])}}
  X.scale(1,retourne);X.drawImage(IMG.m11,-62,-52,110,110);X.restore();
}

// ----- Hachoir -----
function hachoir(){
  const places=G.tray.map((_,s)=>slotPos(s)),r=hacher(G);if(!r)return false;
  K.coup={t0:K.t,type:r.type,fait:false,pts:[...r.slots.map(s=>places[s]),...r.ids.map(i=>toScreen(G.items[i]))]};
  bruit(.25,2400,.5);
  suivreEvenements(r.ev);
  if(G.status==='won'){endAt=performance.now()+800;[523,659,784,1046].forEach((f,n)=>beep(f,.2,.4+n*.12))}
  return true;
}
function avancerCoup(){
  const c=K.coup;if(!c)return;const a=K.t-c.t0;
  if(!c.fait&&a>.22){c.fait=true;croc();secousse(1.6);c.pts.forEach(p=>{eclater(c.type,p.x,p.y,6,.2);gicler(p.x,p.y,16,.7)})}
  if(a>1)K.coup=null;
}
function dessinerCoup(){
  const c=K.coup;if(!c)return;const a=K.t-c.t0;
  for(const p of c.pts){
    if(a<.22){const u=a/.22;draw(IMG[c.type],p.x,p.y,46);image('m14',p.x,p.y-90*(1-u*u)-10,88,-.5+u*.6)}
    else image('m15',p.x,p.y-8,84,0,1,Math.min(1,(1-a)*3))}
}

// ===== Bonus emportés : au plus 4, choisis dans la boutique de l'accueil =====
const MAXB=4;
// le choix est mémorisé sous forme de nombre (un bit par bonus)
let pris=BONUS.filter((b,i)=>store.get('pris',0)>>i&1).map(b=>b.cle).slice(0,MAXB),refus={t:0,m:''};
const retenus=()=>BONUS.filter(b=>pris.includes(b.cle)&&stock[b.cle]>0);
// l'équipe est figée au départ du niveau (K.emport)
const equipe=()=>BONUS.filter(b=>K.emport&&K.emport.includes(b.cle));
function memoriser(){store.set('pris',BONUS.reduce((m,b,i)=>pris.includes(b.cle)?m|1<<i:m,0))}
function emporter(b){
  const dire=m=>{refus={t:performance.now()+1600,m};beep(130,.12)};
  if(pris.includes(b.cle)&&stock[b.cle]>0){pris=pris.filter(c=>c!==b.cle);memoriser();beep(420);return}
  if(stock[b.cle]<1)return dire('Achetez-le d’abord');
  pris=retenus().map(o=>o.cle);                // ce qu'on n'a plus libère sa place
  if(pris.length>=MAXB)return dire('4 maximum : retirez-en un');
  pris.push(b.cle);memoriser();beep(660);
}

// ----- boutique (ouverte depuis l'accueil seulement) -----
function dessinerBoutique(){
  X.fillStyle='rgba(15,3,5,.86)';X.fillRect(0,0,VW,VH);
  const nb=BONUS.length,w=Math.min(350,VW-16),pas=Math.min(64,(VH-176)/nb),h=pas*nb+160,x=VW/2-w/2,y=VH/2-h/2;
  box(x,y,w,h,22,'#2b1416','#8c1016');
  const t=(s,px,py,tl,c,al='center',max)=>{X.font=FONTE(tl);X.textAlign=al;X.textBaseline='middle';X.fillStyle=c;X.fillText(s,px,py,max)};
  const alerte=performance.now()<refus.t;
  t('Bonus & boutique',VW/2,y+26,21,'#ff6b6b');t('Vous avez '+crocs+' crocs',VW/2,y+52,14,'#ffe8d6');
  t(alerte?refus.m:'Cochez jusqu’à 4 bonus : '+retenus().length+' / 4',VW/2,y+75,14,alerte?'#ffb13b':'#ffe8d6','center',w-20);
  hud.cartes=[];hud.achats=BONUS.map((b,i)=>{
    const ly=y+92+i*pas,on=pris.includes(b.cle)&&stock[b.cle]>0,carte={x:x+8,y:ly+2,w:w-92,h:pas-4},r={x:x+w-78,y:ly+(pas-36)/2,w:70,h:36},ok=crocs>=b.prix;
    hud.cartes.push(carte);
    box(carte.x,carte.y,carte.w,carte.h,12,on?'#7a1218':'#3a2224',on?'#ff6b6b':'#5a3a3c');
    X.globalAlpha=stock[b.cle]>0?1:.4;
    box(carte.x+7,ly+pas/2-10,20,20,6,on?'#ffe8d6':'#2b1416','#d9b8a8');if(on)t('✓',carte.x+17,ly+pas/2+1,15,'#7a1218');
    X.globalAlpha=1;
    image(b.img,carte.x+52,ly+pas/2,Math.min(44,pas-6));
    const tx=carte.x+78,larg=carte.w-84;
    t(b.nom+' ×'+stock[b.cle],tx,ly+pas/2-9,14,'#fff','left',larg);
    t(b.desc,tx,ly+pas/2+10,10,'#d9b8a8','left',larg);
    box(r.x,r.y,r.w,r.h,12,ok?'#a3151b':'#4a2c2e',ok?'#ff6b6b':'#6a4446');t(b.prix+' crocs',r.x+r.w/2,r.y+19,12,ok?'#fff':'#a98c8c');return r});
  hud.sortir={x:VW/2-70,y:y+h-54,w:140,h:40};pilule(hud.sortir,'Fermer','#fff6e2','#3a0508',16);
}
function tapBoutique(x,y){
  if(inside(hud.sortir,x,y)){boutique=false;beep(520);return}
  const c=(hud.cartes||[]).findIndex(r=>inside(r,x,y));if(c>=0){emporter(BONUS[c]);return}
  const i=hud.achats?hud.achats.findIndex(r=>inside(r,x,y)):-1;if(i<0)return;const b=BONUS[i];
  if(crocs<b.prix){beep(130,.12);return}
  crocs-=b.prix;store.set('crocs',crocs);majStock(b.cle,1);croc();
}

// ===== Le Rocher : il tombe sur le tas, disperse et mélange les objets =====
const ROC={R:112,chute:1.3,entier:.3,fendu:.75,fin:1.9};
function viserRocher(e){
  const vus=G.items.filter(it=>!it.gone&&!it.vol);let mieux={x:W/2,y:H/2},note=-1;
  for(const it of vus){const n=vus.filter(o=>Math.hypot(o.x-it.x,o.y-it.y)<ROC.R).length+Math.random();if(n>note){note=n;mieux=it}}
  e.x=Math.max(75,Math.min(W-75,mieux.x));e.y=Math.max(75,Math.min(H-75,mieux.y));e.choc=false;e.fendu=false;e.eclat=false;e.vols=[];
  [1500,1300,1100,900,720,560].forEach((f,i)=>beep(f,.2,i*.2));
}
// le niveau reste faisable : dans l'ordre de la solution, chaque objet restant doit se présenter libre
function faisable(){
  const t=G.items.map(o=>({...o,vol:false}));
  for(const i of G.solution){if(t[i].gone)continue;if(!isFree(t,i))return false;t[i].gone=true}
  return true;
}
function disperser(e){
  const touches=G.items.filter(o=>!o.gone&&!o.vol&&Math.hypot(o.x-e.x,o.y-e.y)<ROC.R);
  if(!touches.length)return;
  const rang={};G.solution.forEach((i,n)=>rang[i]=n);
  const avant=touches.map(o=>({x:o.x,y:o.y,z:o.z,a:o.a})),borne=(v,m)=>Math.max(34,Math.min(m-34,v));
  let reussi=false;
  for(let essai=0;essai<25&&!reussi;essai++){
    touches.forEach(o=>o.vol=true);
    // les derniers de la solution sont posés d'abord : un objet n'en recouvre que de plus tardifs
    for(const it of [...touches].sort((p,q)=>rang[q.id]-rang[p.id])){
      const autres=G.items.filter(o=>!o.gone&&!o.vol),a=Math.random()*6.28,d=70+Math.random()*170;
      const but={x:borne(e.x+Math.cos(a)*d,W),y:borne(e.y+Math.sin(a)*d,H)};let place=null,n=1e9;
      for(let k=0;k<90;k++){const p=k?{x:34+Math.random()*(W-68),y:34+Math.random()*(H-68)}:but;
        if(autres.some(o=>rang[o.id]<rang[it.id]&&covers(p,o)))continue;
        const l=Math.hypot(p.x-but.x,p.y-but.y);if(l<n){n=l;place=p}}
      if(place){it.x=place.x;it.y=place.y;it.z=Math.max(...G.items.map(o=>o.z))+1;it.a=(Math.random()-.5)*1.2}
      it.vol=false;
    }
    reussi=faisable();
    if(!reussi)touches.forEach((o,i)=>Object.assign(o,avant[i]));
  }
  if(!reussi)return;
  e.vols=touches.map((it,i)=>{it.vol=true;return{it,de:avant[i],d:.45+Math.random()*.3,tours:(Math.random()<.5?-1:1)*6.28}});
}
function reposer(e,v){v.it.vol=false;v.it.choc=K.t;v.pose=true}
function vieRocher(e){
  const a=K.t-e.t0;
  if(!e.choc&&a>=ROC.chute){e.choc=true;boum();bruit(.6,300,.9);secousse(2.4);
    const p=toScreen(e);gicler(p.x,p.y,70,1.2,[0xe8d3a8,0xc9925a,0x8a5a30]);disperser(e)}
  if(!e.fendu&&a>=ROC.chute+ROC.entier){e.fendu=true;croc();secousse(.8)}
  if(!e.eclat&&a>=ROC.chute+ROC.fendu){e.eclat=true;bruit(.35,900,.7);secousse(1.2);const p=toScreen(e);gicler(p.x,p.y,50,1,[0xc9925a,0x8a5a30])}
  for(const v of e.vols)if(!v.pose&&a>=ROC.chute+v.d)reposer(e,v);
  if(a>=ROC.chute+ROC.fin){e.vols.forEach(v=>v.pose||reposer(e,v));finir()}
}
function dessinerRocher(e){
  const a=K.t-e.t0,p=toScreen(e),s=ROC.R*2.3*view.k,depuis=a-ROC.chute;
  if(depuis<0){const u=a/ROC.chute;                       // l'ombre grandit, le rocher arrive
    X.save();X.fillStyle=`rgba(40,20,5,${.2+.3*u})`;X.beginPath();X.ellipse(p.x,p.y+s*.2,s*.42*(.3+.7*u),s*.2*(.3+.7*u),0,0,7);X.fill();X.restore();
    image('roc0',p.x,p.y-(1-u*u)*(p.y+s),s,u*.5);return}
  // poussière, puis le rocher qui se fend et éclate
  const k=Math.min(1,depuis/.5),q=Math.max(0,Math.min(1,(ROC.fin-depuis)/.55));
  image('roc3',p.x,p.y+s*.22,s*(.8+k*.9),0,1,.9*(1-Math.min(1,depuis/(ROC.fin-.2))));
  if(depuis<ROC.entier){const ecrase=1-depuis/ROC.entier;image('roc0',p.x,p.y+ecrase*10,s*(1+.12*ecrase),.5)}
  else if(depuis<ROC.fendu)image('roc1',p.x+Math.sin(a*70)*3,p.y,s,.5);
  else image('roc2',p.x,p.y,s*(1.15+(depuis-ROC.fendu)*.35),0,1,q);
  for(const v of e.vols){if(v.pose)continue;const u=Math.min(1,depuis/v.d),de=toScreen(v.de),vers=toScreen(v.it);
    draw(IMG[v.it.type],de.x+(vers.x-de.x)*u,de.y+(vers.y-de.y)*u-Math.sin(u*3.14)*90,S*view.k*zoom(v.it.type),v.de.a+(v.it.a-v.de.a)*u+v.tours*u)}
}
