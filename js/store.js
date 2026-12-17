// Sauvegarde locale (niveau, options), préfixe « cozy. ».
const P='cozy.';
export const store={
  get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:+v}catch(e){return d}},
  set(k,v){try{localStorage.setItem(P+k,v)}catch(e){}}
};
