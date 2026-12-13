// Témoin complémentaire sans extension de recherche. Le niveau isolé n'ajoute aucun crédit au bilan.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const charger = (p) => import(pathToFileURL(resolve(p)).href);
const { createSs13Backend } = await charger('src/games/sinking-star-ss13.ts');
const { publicFrameHash } = await charger('src/logos-engine/v6-native-observer.ts');
const [continu, isolé, sortie] = process.argv.slice(2);
const lire = (f) => JSON.parse(readFileSync(f, 'utf8'));
const a = lire(continu),
  b = lire(isolé);
assert.deepEqual(
  [b.code, b.start, b.finish, b.initialCompleted, b.cap, b.solver, b.parallelWorkers, b.levels[0].won],
  ['SS13', 2, 2, 0, 240, 'sic', 1, true],
);
const t = a.executedTickets.filter((x) => x.level === 2);
assert.equal(t.length, b.issued);
assert.equal(t.length, b.executedTickets.length);
const commande = (u) => [u.action, u.data ?? {}, u.resets];
const image = (u) => u.outcome.observation_ref.split(':frame:').at(-1);
const jeu = createSs13Backend();
let écran = jeu.dispatch({ type: 'load', code: 'SS13', level: 2 });
assert.equal(écran.level, 2);
assert.equal(createHash('sha256').update(JSON.stringify(écran.frame)).digest('hex'), b.initial);
assert.equal(await publicFrameHash(écran.frame), image(a.executedTickets[a.levels[0].actions - 1]));
const écarts = [];
for (const [i, v] of b.executedTickets.entries()) {
  assert.equal(v.resets, 0);
  assert.deepEqual(commande(t[i]), commande(v));
  écran = jeu.dispatch({ type: 'action', actionId: Number(v.action.slice(6)), data: v.data ?? {} });
  assert.equal(await publicFrameHash(écran.frame), image(v));
  if (image(v) !== image(t[i])) écarts.push(i + 1);
}
assert.deepEqual(écarts, [t.length]);
assert.equal(écran.levelsCompleted, 1);
const diagnostic = {
  gestesIdentiques: t.length,
  écartsImagesAprèsCommande: écarts,
  créditContinu: a.levels[1].won,
  créditIsolé: b.levels[0].won,
  grilleContinueAprèsCrédit: image(t.at(-1)),
  grilleIsoléeAprèsCrédit: image(b.executedTickets.at(-1)),
  niveauAffichéAprèsCréditIsolé: écran.level,
};
console.log(diagnostic);
writeFileSync(sortie, JSON.stringify(diagnostic, null, 2) + '\n');
