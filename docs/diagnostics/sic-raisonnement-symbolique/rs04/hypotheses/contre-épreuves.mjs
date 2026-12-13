import assert from 'node:assert/strict';
import { générer, départager, trancher } from './départager.mjs';

// Banc indépendant, questions contrefactuelles sur une même grille rétablie.
// Chaque loi cachée répond par ses propres critères, sans lire les votes du pilote.
const lois = {
  'contact+charge': (pair, n) => !pair && n === 1,
  'contact+pair': (_, n) => n === 1,
  'sol+charge': (pair, _, eau) => !pair && !eau,
  'sol+pair': (_, n, eau) => !eau,
  'rayon+charge': (pair) => !pair,
  'rayon+pair': () => true,
};
const axes = [-64, 64, -1, 1];
function banc(tour) {
  const place = (x, y) => {
    for (let i = 0; i < tour; i++) [x, y] = [-y, x];
    return 10 + x + (10 + y) * 64;
  };
  const floor = new Set(),
    water = new Set();
  for (let x = -3; x <= 4; x++)
    for (let y = -3; y <= 3; y++) {
      (x === 2 && Math.abs(y) <= 1 ? water : floor).add(place(x, y));
    }
  const s = {
    actors: [place(4, 0), place(0, 0)],
    loads: [place(0, -3), place(4, 1)].sort((a, b) => a - b),
    supports: [],
    reflectors: [],
  };
  const m = {
    floor,
    water,
    goals: [],
    arms: [],
    plate: null,
    gates: [],
    capacity: [2, 0],
    trigger: '',
    controls: [0, 1].map(() => axes.map((axis, i) => ({ axis, action: 'm' + i }))),
    exchanges: [null, { actor: true, cargo: true }],
    activeActor: 1,
  };
  return { m, s };
}
const résultats = [];
for (let tour = 0; tour < 4; tour++) {
  const { m, s } = banc(tour);
  for (const [id, loi] of Object.entries(lois))
    for (const mode of ['complet', 'pair-prioritaire']) {
      let modèles = générer(m, s);
      const essais = [];
      while (modèles.length > 1) {
        const source = ['grille', tour, essais.length].join('-');
        const { question } = départager(m, s, modèles, source, mode);
        const { origine, cible, action } = question.choix,
          axe = axes[Number(action.slice(1))];
        let p = origine,
          n = 0,
          eau = false;
        do {
          p += axe;
          n++;
          eau ||= m.water.has(p);
          assert.ok(m.water.has(p) || m.floor.has(p));
        } while (!s.actors.slice(0, 1).includes(p) && !s.loads.includes(p));
        assert.equal(p, cible);
        const oui = loi(p === s.actors[0], n, eau);
        const retour = trancher(modèles, question, source + '-retour', oui);
        assert.ok(retour.restants.length < modèles.length);
        assert.ok(retour.restants.some((h) => h.id === id));
        assert.equal(trancher(modèles, question, source, oui).restants.length, 0);
        assert.equal(trancher(modèles, question, source + '-inconnu', null).restants.length, 0);
        essais.push([n, eau, oui, retour.restants.length, question.choix.coût]);
        modèles = retour.restants;
      }
      assert.equal(modèles[0].id, id);
      résultats.push({ tour, id, mode, essais });
    }
}
console.log(JSON.stringify(résultats));
