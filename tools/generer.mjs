// Génère js/data/images.js (liste des images du jeu) et precache.json (fichiers mis en cache hors-ligne par sw.js).
// Usage : node tools/generer.mjs   (à relancer après tout ajout/retrait d'image, de son ou de module)
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const racine=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const lister=(d,filtre=()=>true)=>fs.readdirSync(path.join(racine,d),{recursive:true,withFileTypes:true})
  .filter(e=>e.isFile()&&filtre(e)).map(e=>path.relative(racine,path.join(e.parentPath,e.name)).split(path.sep).join('/')).sort();

const images=lister('assets/img').filter(f=>f.endsWith('.webp')).map(f=>path.basename(f,'.webp'));
fs.writeFileSync(path.join(racine,'js/data/images.js'),`// Fichier généré par tools/generer.mjs — ne pas modifier à la main.\nexport const IMAGES=${JSON.stringify(images)};\n`);

const fichiers=['./','index.html','manifest.webmanifest','css/style.css',
  ...lister('js').filter(f=>!f.startsWith('js/archive/')),
  ...lister('assets/img'),...lister('assets/audio'),...lister('assets/fonts'),...lister('assets').filter(f=>/^assets\/icon[^/]*\.(png|webp)$/.test(f))];
const h=crypto.createHash('sha1');
for(const f of fichiers){if(f!=='./')h.update(f).update(fs.readFileSync(path.join(racine,f)))}
const version=h.digest('hex').slice(0,10);
fs.writeFileSync(path.join(racine,'precache.json'),JSON.stringify({version,fichiers},null,1)+'\n');
// Le navigateur ne met à jour un service worker que si les octets de sw.js changent : on y inscrit la version.
const sw=path.join(racine,'sw.js'),src=fs.readFileSync(sw,'utf8'),ligne='// Version du cache : '+version+' (écrite par tools/generer.mjs, ne pas modifier)';
fs.writeFileSync(sw,/^\/\/ Version du cache : .*$/m.test(src)?src.replace(/^\/\/ Version du cache : .*$/m,ligne):src.replace(/\n/,'\n'+ligne+'\n'));
console.log(images.length+' images,',fichiers.length+' fichiers à mettre en cache');
