// État partagé du jeu (une seule source de vérité) et ressources graphiques communes.
import {store} from './store.js';

export const cv=document.getElementById('c'),X=cv.getContext('2d');
export const IMG={},MASK={},DIM={};   // images chargées, masques de clic (200x200), versions assombries (objets bloqués)

export const ST={
  accueil:true,apropos:false,tapsVersion:0,test:false,   // écrans (test : thèmes au choix, activé par ?test dans l'URL)
  menu:false,choix:-1,confirmer:null,                    // menu des thèmes (mode test), confirmation
  timed:store.get('timer',0),left:0,started:false,prev:0,// mode chrono
  level:store.get('level',0),sound:store.get('sound',1),
  G:null,undos:3,VW:0,VH:0,dpr:1,view:null,hud:null,flies:[],shake:{},endAt:0,
  spin:store.get('spin',0),angle:0,avantSpin:0,fonds:{},ombres:{},vitrine:{t:0,objets:[]},
  events:store.get('events',0),ev:null,seisme:0,now:0,      // mode évènements (voir evenements.js)
  lastGrowl:0,nextAmbient:0,fog:null,fin:null
};
