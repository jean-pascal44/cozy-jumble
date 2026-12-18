// Entrée de la construction de assets/vendor/pixi-fx.js : seulement ce que le jeu utilise, avec la variante de PixiJS sans eval
// (la CSP du jeu interdit eval). Voir docs/DEVELOPPEMENT.md pour la commande.
import 'pixi.js/unsafe-eval';
export {Application,Container,Sprite,Texture} from 'pixi.js';
