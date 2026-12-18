// Constantes du jeu
export const W=360,H=520,S=72,TRAY=7,MIN=3,MAX=6,BASKETS=3;   // pièce 360x520, taille d'un objet, plateau, taille des paniers, nb de paniers
export const VERSION='1.0.1',DATE='18/12/2026';
export const FONTE=t=>`700 ${t}px Fredoka,ui-rounded,system-ui,sans-serif`;
export const TOUR=90;   // secondes pour un tour complet du décor tournant
export const calme=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
