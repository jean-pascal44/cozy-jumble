# Notes de développement

Aucun outil de build : le jeu est servi tel quel (modules ES natifs).

- Lancer en local : `python3 -m http.server 8000` puis http://localhost:8000/ (le service worker exige http/https).
- Ouvrir `?test` à la fin de l'URL : le bouton du bas devient « Thème » et permet de choisir un thème pour la recette.
- **Après toute modification d'un fichier du jeu** (code, CSS, `index.html`, image, son, police) : `node tools/generer.mjs`. Il régénère `js/data/images.js`, `precache.json` et la ligne de version de `sw.js`. Le navigateur ne met à jour le service worker que si `sw.js` change : sans cette étape, les joueurs gardent l'ancienne version. Commiter les fichiers modifiés. Inutile pour le README, la feuille de route, les docs et les tests.
- Contrôle avant commit : `git config core.hooksPath .githooks` (une fois par clone). Le hook `.githooks/pre-commit` lance `node tools/generer.mjs --verifier` sur le contenu validé et refuse le commit si les fichiers générés sont périmés.
- Tests du moteur et du mode évènements : `node --test`.
- Recette du mode évènements : ajouter `?test&evt=orage,vent` à l'URL impose ces évènements (types : `melange`, `seisme`, `orage`, `vent`, `pluie`, `neige`), le premier démarrant 2 s après le premier objet pris. `?test` expose aussi `window.__ST` (état) et `window.__ev` (module `evenements.js`).
- PixiJS : `assets/vendor/pixi-fx.js` est une construction réduite de PixiJS 8.23.0 (seulement `Application`, `Container`, `Sprite`, `Texture`, variante sans `eval` car la CSP l'interdit). Pour la refaire, dans un dossier vide : `npm i pixi.js@8.23.0 esbuild`, copier `tools/pixi-entree.js`, puis `npx esbuild pixi-entree.js --bundle --minify --format=esm --legal-comments=none --outfile=pixi-fx.js`. Il n'est chargé que si le mode Événements est activé.

## Organisation

| Dossier | Rôle |
|---|---|
| `js/data/` | thèmes, niveaux, liste des images (générée) |
| `js/engine.js` | génération des niveaux et règles (sans DOM, testé), recherche d'une solution (`trouverSolution`) |
| `js/events.js` | mode évènements : calendrier, mélange, rafales, garantie « reste gagnable » (sans DOM, testé) |
| `js/evenements.js` | mode évènements côté jeu : déroule le calendrier, sons, balayage au doigt |
| `js/render/fx.js` | calque PixiJS superposé : pluie, neige, orage, vent, séisme, mélange, mares et tas |
| `js/ui/annonce.js` | pastille d'annonce d'un évènement |
| `js/state.js` | état partagé (`ST`), canvas, images |
| `js/render/` | dessin : décor, ambiances zombie et disco, primitives |
| `js/ui/` | écrans : accueil, « À propos », confirmation, fin de niveau, menu thèmes |
| `js/game.js` | mise en page, boucle de dessin, gestion des touches |
| `js/audio.js` | effets (Web Audio) et musique d'ambiance (un morceau `assets/music/<décor>.mp3` par thème) |
| `js/archive/` | code en attente (carnage, Backrooms) — non chargé |
| `assets/audio/credits.json` | crédits (sons et musiques) affichés dans « À propos » : à tenir à jour à chaque son ajouté |

La musique (`assets/music/`) n'est pas mise en cache hors-ligne (fichiers lourds) ; les effets (`assets/audio/`) le sont.
