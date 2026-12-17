# Notes de développement

Aucun outil de build : le jeu est servi tel quel (modules ES natifs).

- Lancer en local : `python3 -m http.server 8000` puis http://localhost:8000/ (le service worker exige http/https).
- Ouvrir `?test` à la fin de l'URL : le bouton du bas devient « Thème » et permet de choisir un thème pour la recette.
- Après tout ajout/retrait d'image, de son ou de module : `node tools/generer.mjs` (régénère `js/data/images.js` et `precache.json`, ce qui invalide l'ancien cache du service worker).
- Tests du moteur : `node --test`.

## Organisation

| Dossier | Rôle |
|---|---|
| `js/data/` | thèmes, niveaux, liste des images (générée) |
| `js/engine.js` | génération des niveaux et règles (sans DOM, testé) |
| `js/state.js` | état partagé (`ST`), canvas, images |
| `js/render/` | dessin : décor, ambiances zombie et disco, primitives |
| `js/ui/` | écrans : accueil, « À propos », confirmation, fin de niveau, menu thèmes |
| `js/game.js` | mise en page, boucle de dessin, gestion des touches |
| `js/audio.js` | effets (Web Audio) et musique d'ambiance (un morceau `assets/music/<décor>.mp3` par thème) |
| `js/archive/` | code en attente (carnage, Backrooms) — non chargé |
| `assets/audio/credits.json` | crédits (sons et musiques) affichés dans « À propos » : à tenir à jour à chaque son ajouté |

La musique (`assets/music/`) n'est pas mise en cache hors-ligne (fichiers lourds) ; les effets (`assets/audio/`) le sont.
