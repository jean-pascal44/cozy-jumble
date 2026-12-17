# Feuille de route

## Version ultérieure (16+) : mode « Carnage »
Mis en attente pour la première publication. Le code d'origine est conservé tel quel dans `js/archive/carnage.js` et `js/archive/engine-carnage.js`, ses images dans `assets/archive/img/` (préfixes `ec`, `h`, `i`, `k`, `m`, `roc`, `t`). Il n'est pas chargé.

Pour le réactiver :
1. Convertir `js/archive/carnage.js` en module (il utilise encore les variables globales de l'ancien `index.html` : état → `ST`, `X`, `store`, `play`…) ; remplacer `beep`/`bruit` par des échantillons libres (`js/audio.js`).
2. Rétablir PixiJS 8.23.0 pour les effets de sang (`initFx`, `FX`) ou les réécrire en canvas 2D.
3. Rebrancher les crochets retirés de `js/game.js` (rendu, clics, fin de niveau), le bouton « Mode Carnage » dans `js/ui/accueil.js`, le déclenchement au niveau 10, et la boutique de bonus.
4. Ajouter `precache` des nouveaux fichiers (`node tools/generer.mjs`) et mettre à jour l'âge indiqué dans le README (16+).

## Version ultérieure : thème « Les Backrooms »
Retiré de la première publication (ambiance angoissante). Voir `js/archive/backrooms.js` (entrée de thème, liste d'objets, ambiance lumineuse et sonore) et les images `bac*` / `backrooms` dans `assets/archive/img/`. L'ambiance sonore synthétisée devra être remplacée par des échantillons libres.
