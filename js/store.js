// Sauvegarde locale (niveau, options). Préfixe « cozy. » ; l'ancien préfixe « vrac. » est migré.
const P='cozy.',ANCIEN='vrac.';
const SUPPRIMEES=['carnage','crocs','test','pris'];   // clés d'anciennes versions (mode carnage, mode test) : purgées
try{
  for(let i=localStorage.length-1;i>=0;i--){
    const k=localStorage.key(i);
    if(k&&k.startsWith(ANCIEN)){
      const nom=k.slice(ANCIEN.length);
      if(!SUPPRIMEES.includes(nom)&&!nom.startsWith('b_')&&localStorage.getItem(P+nom)===null)localStorage.setItem(P+nom,localStorage.getItem(k));
      localStorage.removeItem(k);
    }
  }
}catch(e){}
export const store={
  get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:+v}catch(e){return d}},
  set(k,v){try{localStorage.setItem(P+k,v)}catch(e){}}
};
