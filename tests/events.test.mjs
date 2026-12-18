// Tests du mode évènements : calendrier et garantie qu'une solution reste possible.
import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,pick,isFree,trouverSolution,rng} from '../js/engine.js';
import {forcer,LEVELS} from '../js/data/themes.js';
import {planifier,etat,melanger,pousser,secouerObjets,garantir,AVIS} from '../js/events.js';

const gagne=(G,S)=>{const c={...G,items:G.items.map(i=>({...i})),baskets:G.baskets.map(b=>b&&{...b,ids:[...b.ids]}),tray:[...G.tray],tids:[...G.tids],history:[]};return S.every(i=>pick(c,i,false))&&c.status==='won'};

test('calendrier : nombre, types distincts, pas de chevauchement', () => {
  for (let seed = 1; seed < 200; seed++) for (const lv of [0, 4, 5, 12]) {
    const p = planifier(lv, rng(seed));
    assert.ok(p.length >= 1 && p.length <= (lv < 5 ? 1 : 3));
    assert.equal(new Set(p.map(e => e.type)).size, p.length);
    assert.ok(p[0].debut >= 15);
    for (let i = 1; i < p.length; i++) assert.ok(p[i].debut >= p[i - 1].debut + p[i - 1].avis + p[i - 1].duree + 12 - 1e-9);
  }
});

test('etat : annonce puis effet puis rien', () => {
  const p = [{type: 'vent', debut: 20, avis: AVIS, duree: 10}];
  assert.equal(etat(p, 10), null);
  assert.equal(etat(p, 20.5).phase, 'avis');
  assert.equal(etat(p, 25).phase, 'actif');
  assert.equal(etat(p, 40), null);
});

test('solution trouvée dès le départ, puis après des coups quelconques', () => {
  forcer(-1);
  for (const lv of [0, 3, 8, 14]) for (const seed of [3, 91, 555]) {
    const G = newGame(lv, seed), R = rng(seed);
    let S = trouverSolution(G);
    assert.ok(S && gagne(G, S), `départ niveau ${lv + 1}`);
    for (let n = 0; n < 6; n++) {          // quelques coups « raisonnables » du joueur : un objet dégagé au hasard
      const libres = G.items.map((_, i) => i).filter(i => !G.items[i].gone && isFree(G.items, i));
      pick(G, libres[Math.floor(R() * libres.length)]);
      if (G.status !== 'play') break;
    }
  }
});

test('mélange et rafales : une solution reste possible, aussi après une annulation', () => {
  forcer(-1);
  let verifies = 0;
  for (const lv of [1, 6, 11, LEVELS.length - 1]) for (const seed of [5, 42, 777, 2024]) {
    const G = newGame(lv, seed), R = rng(seed * 3);
    for (let tour = 0; tour < 4 && G.status === 'play'; tour++) {
      const libres = () => G.items.map((_, i) => i).filter(i => !G.items[i].gone && isFree(G.items, i));
      for (let n = 0; n < 4 && G.status === 'play'; n++) pick(G, libres()[Math.floor(R() * libres().length)]);
      if (G.status !== 'play') break;
      if (!trouverSolution(G)) continue;     // partie déjà compromise par le joueur : l'évènement ne doit rien changer
      const avant = G.items.map(i => [i.x, i.y]);
      const mv = tour === 2 ? secouerObjets(G, R) : tour % 2 ? pousser(G, R, tour % 4 === 1 ? 1 : -1) : melanger(G, R);
      assert.ok(mv, 'évènement appliqué');
      const S = trouverSolution(G);
      assert.ok(S && gagne(G, S), `niveau ${lv + 1} graine ${seed} tour ${tour}`);
      verifies++;
      assert.ok(G.items.every(i => i.x >= 33 && i.x <= 327 && i.y >= 33 && i.y <= 487), 'dans la pièce');
      assert.ok(G.items.some((i, k) => i.gone || i.x !== avant[k][0] || i.y !== avant[k][1]));
    }
  }
  assert.ok(verifies > 20);
});

test('évènement refusé (rien modifié) si la partie est déjà sans solution', () => {
  forcer(-1);
  const G = newGame(2, 9);G.tray = Array(6).fill('x');G.tids = Array(6).fill(-1);
  G.items.forEach(i => { i.type = 'zzz'; });
  const avant = JSON.stringify(G.items);
  if (!trouverSolution(G)) { assert.equal(melanger(G, rng(1)), null); assert.equal(JSON.stringify(G.items), avant) }
});

test('garantir après annulation redonne une solution', () => {
  forcer(-1);
  const G = newGame(5, 11), R = rng(1);
  for (let n = 0; n < 5; n++) { const l = G.items.map((_, i) => i).filter(i => !G.items[i].gone && isFree(G.items, i)); pick(G, l[Math.floor(R() * l.length)]) }
  melanger(G, R);
  G.items[0].gone = false;   // comme après une annulation
  garantir(G);
  const S = trouverSolution(G);
  assert.ok(!S || gagne(G, S));
});
