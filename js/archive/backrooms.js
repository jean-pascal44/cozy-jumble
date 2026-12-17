// ARCHIVE — thème « Les Backrooms » (en attente, version ultérieure). Ce fichier n'est PAS chargé par le jeu.
// Réintégration : ajouter l'entrée ci-dessous à THEMES (js/data/themes.js), réactiver `ambiance`/`neonsB` dans js/game.js,
// et remplacer l'ambiance sonore synthétisée par des échantillons libres (js/audio.js).
// {nom:'Les Backrooms',bg:'backrooms',types:BACKROOMS,fin:'Sortie trouvée… ou pas.'}
const BACKROOMS=['bacpoupee','bactelephone','bacmasque','bactele','bacours','bacdiable','bacmain','bachorloge','bacsinge','bacdanseuse','bacgaz','bacmagneto','baclampe','baccle','bacphoto','baccheval'];
// ===== Ambiance Backrooms (sans brume ni grognements, pour se distinguer des zombies) =====
const dedale=()=>theme(level).bg==='backrooms';
const NEONS_B=[[370,75,815,162],[100,276,326,293],[1050,235,1256,268],[1010,297,1136,309]];
let BR=null,eclat=null,prochainFlash=0,prochainCoup=0,prochainCri=0;
function reseau(){
  if(BR)return BR;
  AC=AC||new AudioContext();
  const sr=AC.sampleRate,maitre=AC.createGain(),verb=AC.createConvolver(),retour=AC.createGain();
  maitre.gain.value=0;maitre.connect(AC.destination);
  // écho d'un grand espace vide
  const ir=AC.createBuffer(2,sr*2.8,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}
  verb.buffer=ir;retour.gain.value=.9;verb.connect(retour).connect(maitre);
  const bb=AC.createBuffer(1,sr*2,sr),bd=bb.getChannelData(0);for(let i=0;i<bd.length;i++)bd[i]=Math.random()*2-1;
  // bourdonnement continu des tubes
  const bourdon=AC.createGain();bourdon.gain.value=.022;bourdon.connect(maitre);
  for(const [f,t,v] of [[50,'sine',1],[100,'sawtooth',.35],[101.3,'square',.18],[47,'sine',.8]]){const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g).connect(bourdon);o.start()}
  return BR={maitre,verb,bb,bourdon,actif:false}
}
function souffle(t,d,freq,q,vol,dest){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=BR.bb;s.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.03,d/3));g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(g).connect(dest||BR.maitre);s.start(t,Math.random());s.stop(t+d)}
function gresil(n){for(let i=0;i<n;i++){const t=AC.currentTime+i*.09+Math.random()*.05;souffle(t,.03+Math.random()*.07,2500+Math.random()*3500,1.5,.09+Math.random()*.08)}window.__gresils=(window.__gresils||0)+1}
function coup(){
  const n=1+(Math.random()*3|0);
  for(let i=0;i<n;i++){const t=AC.currentTime+.05+i*(.38+Math.random()*.2),o=AC.createOscillator(),g=AC.createGain();
    o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(32,t+.45);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.55,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.6);
    o.connect(g);g.connect(BR.maitre);g.connect(BR.verb);o.start(t);o.stop(t+.65);souffle(t,.18,160,.8,.5,BR.verb)}
  window.__coups=(window.__coups||0)+1
}
// une voix qui hurle : cordes vocales (dents de scie) instables, deux résonances de bouche, puis éloignement et écho
function voix(t,d,hauteurs,vol){
  const sortie=AC.createGain(),loin=AC.createBiquadFilter(),sec=AC.createGain(),trem=AC.createOscillator(),tg=AC.createGain();
  loin.type='lowpass';loin.frequency.value=2600;sec.gain.value=.35;sortie.connect(loin);loin.connect(sec).connect(BR.maitre);loin.connect(BR.verb);
  sortie.gain.setValueAtTime(.001,t);sortie.gain.exponentialRampToValueAtTime(vol,t+Math.min(.18,d*.25));sortie.gain.setValueAtTime(vol,t+d*.6);sortie.gain.exponentialRampToValueAtTime(.001,t+d);
  trem.frequency.value=6+Math.random()*4;tg.gain.value=hauteurs[0]*.045;trem.connect(tg);trem.start(t);trem.stop(t+d);
  for(const desaccord of [1,1.012]){const o=AC.createOscillator();o.type='sawtooth';
    hauteurs.forEach((h,i)=>{const tt=t+d*i/(hauteurs.length-1),v=h*desaccord*(1+(Math.random()-.5)*.05);i?o.frequency.linearRampToValueAtTime(v,tt):o.frequency.setValueAtTime(v,tt)});
    tg.connect(o.frequency);
    for(const [ff,q,gv] of [[950,5,1],[1550,7,.7],[2900,8,.25]]){const f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=ff*(.9+Math.random()*.2);f.Q.value=q;g.gain.value=gv;o.connect(f).connect(g).connect(sortie)}
    o.start(t);o.stop(t+d)}
  souffle(t,d*.9,1800,1.2,vol*.3,sortie)
}
function hurlement(){
  const t=AC.currentTime+.05,h=1+(Math.random()-.5)*.25,genre=Math.random()*3|0;
  if(genre===0)voix(t,2.2,[380*h,760*h,720*h,640*h,330*h],.95);                              // long hurlement
  else if(genre===1)for(let i=0;i<3;i++)voix(t+i*.55,.42,[520*h,880*h,600*h],.85-i*.12);    // cris brefs
  else{voix(t,1.3,[300*h,430*h,360*h,250*h],.7);voix(t+1.5,1.7,[420*h,900*h,940*h,380*h],.9)} // plainte puis cri
  window.__cris=(window.__cris||0)+1
}
function ambiance(now){
  const joue=!accueil&&dedale()&&G.status==='play'&&!document.hidden,actif=joue&&!!sound;
  if(actif)try{reseau();if(AC.state==='suspended')AC.resume()}catch(e){}
  if(BR&&actif!==BR.actif){BR.actif=actif;const t=AC.currentTime;BR.maitre.gain.cancelScheduledValues(t);BR.maitre.gain.setTargetAtTime(actif?1:0,t,actif?.6:.08)}
  if(!joue){prochainFlash=0;eclat=null;return}
  // premiers effets rapides après l'entrée dans la pièce, puis espacés au hasard
  if(!prochainFlash){prochainFlash=now+1800;prochainCoup=now+4000;prochainCri=now+9000}
  if(now>prochainFlash){const n=2+(Math.random()*3|0);eclat={t0:now,n};prochainFlash=now+4000+Math.random()*6000;if(actif&&BR)gresil(n+2)}
  if(!actif||!BR)return;
  if(now>prochainCoup){coup();prochainCoup=now+9000+Math.random()*10000}
  if(now>prochainCri){hurlement();prochainCri=now+18000+Math.random()*22000}
}
document.addEventListener('visibilitychange',()=>{if(BR&&document.hidden){BR.actif=false;BR.maitre.gain.value=0}});
function neonsB(now){
  const img=IMG[theme(level).bg],f=Math.max(VW/img.width,VH/img.height),ox=(VW-img.width*f)/2,oy=(VH-img.height*f)/2,k=img.width*f/1449;
  let noir=0;
  if(eclat&&!calme){const e=now-eclat.t0,i=e/360|0;if(i>=eclat.n)eclat=null;else if(e%360<150)noir=i%2?.3:.48}   // moins de 3 éclats par seconde
  const souffleLumiere=calme?0:.04*Math.sin(now/900);
  const g=X.createRadialGradient(VW/2,VH*.52,VW*.25,VW/2,VH*.52,VH*.62);g.addColorStop(0,'rgba(5,8,4,0)');g.addColorStop(1,`rgba(5,8,4,${.55+souffleLumiere})`);
  X.fillStyle=g;X.fillRect(0,0,VW,VH);
  if(noir){X.fillStyle=`rgba(4,6,3,${noir})`;X.fillRect(0,0,VW,VH)}
  else{X.save();X.globalCompositeOperation='lighter';X.lineCap='round';
    for(const [a,b,c,d] of NEONS_B){for(const [l,al] of [[46,.05],[24,.08],[9,.2]]){X.strokeStyle=`rgba(215,255,225,${al})`;X.lineWidth=l*k;X.beginPath();X.moveTo(ox+a*k,oy+b*k);X.lineTo(ox+c*k,oy+d*k);X.stroke()}}
    X.restore()}
}
