// Tests du moteur : lancer avec `node --test tests/`
import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,pick,undo,duree} from '../js/engine.js';
import {THEMES,forcer,LEVELS} from '../js/data/themes.js';
import {IMAGES} from '../js/data/images.js';

test('chaque thème a 16 objets et un décor, tous présents dans les images', () => {
  for (const t of THEMES) {
    assert.equal(t.types.length, 16, t.nom);
    for (const k of [t.bg, ...t.types]) assert.ok(IMAGES.includes(k), `${t.nom} : image « ${k} » absente de assets/img`);
  }
});

test('les niveaux sont reproductibles pour une même graine', () => {
  forcer(-1);
  assert.deepEqual(newGame(2, 1234), newGame(2, 1234));
});

test('tous les niveaux, tous les thèmes, plusieurs graines : la solution gagne', () => {
  for (let i = 0; i < THEMES.length; i++) {
    forcer(i);
    for (let lv = 0; lv < LEVELS.length; lv++) for (const seed of [1, 77, 4242]) {
      const g = newGame(lv, seed);
      assert.equal(g.items.length, LEVELS[lv].orders * 3);
      assert.ok(g.solution.every(k => pick(g, k)), `${THEMES[i].nom} niveau ${lv + 1} graine ${seed}`);
      assert.equal(g.status, 'won');
    }
  }
  forcer(-1);
});

test('annuler rend le dernier objet', () => {
  forcer(-1);
  const g = newGame(0, 5);
  pick(g, g.solution[0]);
  assert.ok(g.items[g.solution[0]].gone);
  assert.ok(undo(g));
  assert.ok(!g.items[g.solution[0]].gone);
});

test('le chrono laisse 3 s par objet + 10 s, arrondi aux 5 s', () => {
  assert.equal(duree(18), 65);
});

test('chaque thème a sa musique, et chaque musique est créditée dans credits.json', async () => {
  const fs = await import('node:fs');
  const credits = JSON.parse(fs.readFileSync(new URL('../assets/audio/credits.json', import.meta.url), 'utf8'));
  const cites = credits.flatMap(c => c.fichiers);
  for (const t of THEMES) {
    const m = t.musique || t.bg;
    assert.ok(fs.existsSync(new URL(`../assets/music/${m}.mp3`, import.meta.url)), `musique absente : ${t.nom}`);
    assert.ok(cites.includes(`../music/${m}`), `musique non créditée : ${t.nom}`);
  }
  for (const f of fs.readdirSync(new URL('../assets/audio/', import.meta.url)).filter(f => f.endsWith('.mp3')))
    assert.ok(cites.includes(f.replace('.mp3', '')), `son non crédité : ${f}`);
});
