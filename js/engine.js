// Moteur du jeu : génération des niveaux et règles. Aucun accès au DOM (testable avec node).
// Les champs `vol`, `libre` et `bloque` ne servent qu'au futur mode carnage (inertes ici).
import {W,H,S,TRAY,MIN,MAX,BASKETS} from './config.js';
import {theme,LEVELS} from './data/themes.js';
export function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const covers=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<S*.56;
export function isFree(items,i){const a=items[i];for(let j=0;j<items.length;j++){const o=items[j];if(j!==i&&o.z>a.z&&!o.gone&&!o.vol&&covers(a,o))return false}return true}
export function generate(level,seed){
  const R=rng(seed),int=n=>Math.floor(R()*n),cfg=LEVELS[Math.min(level,LEVELS.length-1)];
  const pool=[...theme(level).types];for(let i=pool.length-1;i>0;i--){const j=int(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
  const types=pool.slice(0,cfg.types);
  // le nombre d'objets du niveau reste le même ; chaque panier en demande de 3 à 6, au hasard
  const sizes=[];
  for(let rest=cfg.orders*3;rest>0;){
    const ok=[];for(let v=MIN;v<=MAX;v++)if(rest-v===0||rest-v>=MIN)ok.push(v);
    const v=ok[int(ok.length)];sizes.push(v);rest-=v;
  }
  const queue=[];
  for(let i=0;i<sizes.length;i++){
    const busy=queue.slice(-(BASKETS-1));
    const c=types.filter(t=>!busy.includes(t));
    queue.push(i<types.length&&!busy.includes(types[i])?types[i]:c[int(c.length)]);
  }
  const n=cfg.orders*3,items=[];
  // répartition étalée : chaque objet prend, parmi 30 positions tirées, la plus éloignée des autres
  for(let i=0;i<n;i++){
    let x,y,best=-1;
    for(let k=0;k<30;k++){
      const cx=34+R()*(W-68),cy=34+R()*(H-68);
      let d=1e9;for(const o of items)d=Math.min(d,Math.hypot(o.x-cx,o.y-cy));
      if(d>best){best=d;x=cx;y=cy}
    }
    items.push({id:i,x,y,a:(R()-.5)*.8,type:null,gone:false});
  }
  // ordre d'empilement aléatoire
  for(let i=n-1;i>0;i--){const j=int(i+1);[items[i],items[j]]=[items[j],items[i]]}
  items.forEach((it,i)=>{it.id=i;it.z=i});
  // on construit une solution, puis on attribue les types le long de cette solution
  const order=[],left=items.map(()=>false);
  while(order.length<n){
    const free=[];for(let i=0;i<n;i++){if(left[i])continue;let ok=true;for(let j=i+1;j<n;j++)if(!left[j]&&covers(items[i],items[j])){ok=false;break}if(ok)free.push(i)}
    const k=free[int(free.length)];left[k]=true;order.push(k);
  }
  const need=[...sizes];let active=[0,1,2].filter(i=>i<queue.length),next=active.length,tray=[];
  for(const k of order){
    const later=[];for(let q=next;q<Math.min(next+2,queue.length);q++)if(need[q]>0)later.push(q);
    const now=active.filter(q=>need[q]>0);
    let q;
    if(later.length&&tray.length<cfg.extra&&R()<.4){q=later[int(later.length)];tray.push(q)}
    else q=now[int(now.length)];
    need[q]--;items[k].type=queue[q];
    // paniers pleins : remplacés, et le plateau se vide dedans
    for(let s=0;s<active.length;s++){
      while(active[s]!==null&&need[active[s]]===0&&!tray.includes(active[s])){
        if(next<queue.length){const nq=next++;active[s]=nq;tray=tray.filter(t=>t!==nq)}else active[s]=null;
      }
    }
    active=active.filter(a=>a!==null);
  }
  return{items,queue,sizes,solution:order};
}
export const order=st=>({need:st.sizes[st.next],type:st.queue[st.next++],n:0,ids:[]});
export function start(level,seed,g){
  const st={level,seed,items:g.items,queue:g.queue,sizes:g.sizes,solution:g.solution,next:0,baskets:[],tray:[],tids:[],bloque:-1,cap:TRAY,history:[],status:'play'};
  for(let i=0;i<BASKETS;i++)st.baskets.push(st.next<st.queue.length?order(st):null);
  return st;
}
// ne garde qu'un niveau dont la solution, rejouée par le moteur, gagne vraiment
export function newGame(level,seed){
  for(let k=0;;k++){
    const g=generate(level,seed+k*7919),t=start(level,seed,g);
    if(g.solution.every(i=>pick(t,i))&&t.status==='won'){g.items.forEach(i=>i.gone=false);return start(level,seed,g)}
  }
}
export const snap=st=>JSON.stringify({g:st.items.map(i=>i.gone),n:st.next,b:st.baskets,t:st.tray,d:st.tids,s:st.status});
export function undo(st){const h=st.history.pop();if(!h)return false;const o=JSON.parse(h);st.items.forEach((it,i)=>it.gone=o.g[i]);st.next=o.n;st.baskets=o.b;st.tray=o.t;st.tids=o.d;st.status=o.s;return true}
// mode minuteur : 3 s par objet + 10 s de repérage, arrondi aux 5 s supérieures
export const duree=n=>Math.ceil((n*3+10)/5)*5;
// Renvoie la liste des évènements à animer, ou null si le coup est impossible
export function pick(st,i){
  if(st.status!=='play'||st.items[i].gone||st.items[i].vol||(!st.libre&&!isFree(st.items,i)))return null;
  st.history.push(snap(st));
  const it=st.items[i];it.gone=true;const ev=[];
  const b=st.baskets.findIndex((b,s)=>s!==st.bloque&&b&&b.type===it.type&&b.n<b.need);
  if(b>=0){st.baskets[b].n++;st.baskets[b].ids.push(it.id);ev.push({k:'basket',b,type:it.type})}
  else{st.tray.push(it.type);st.tids.push(it.id);ev.push({k:'tray',slot:st.tray.length-1,type:it.type})}
  regler(st,ev);
  return ev;
}
export function absorber(st,s,ev){
  const b=st.baskets[s];if(!b||s===st.bloque)return;
  for(let t=0;t<st.tray.length&&b.n<b.need;)if(st.tray[t]===b.type){st.tray.splice(t,1);b.ids.push(...st.tids.splice(t,1));b.n++;ev.push({k:'absorb',b:s,slot:t,type:b.type})}else t++;
}
export function regler(st,ev){
  for(let again=true;again;){again=false;
    for(let s=0;s<BASKETS;s++){const bk=st.baskets[s];if(!bk||bk.n<bk.need)continue;
      again=true;ev.push({k:'done',b:s,type:bk.type});
      if(st.next>=st.queue.length){st.baskets[s]=null;continue}
      st.baskets[s]=order(st);absorber(st,s,ev);
    }
  }
  if(st.items.every(x=>x.gone)&&!st.tray.length)st.status='won';else if(st.tray.length>=st.cap)st.status='lost';
}
