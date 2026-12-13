// Sonde de lecture indépendante. Aucune commande de jeu ni adaptation du pilote.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const charger = (p) => import(pathToFileURL(resolve(p)).href);
const { GAME_CATALOG } = await charger('src/games/catalog.ts');
const { sourceBackend } = await charger('scripts/sic-study-source-games.mjs');
const { createGameDispatcher } = await charger('src/runtime/native-game-dispatcher.ts');
const { measureNativeObservation, publicFrameHash } = await charger('src/logos-engine/v6-native-observer.ts');
// Exposition en lecture des trois fonctions internes, sans modifier les fonctions.
const lien = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      r.source = String(r.source) + '\nexport {spotSelectableRoster,decode,fresh};\n';
    return r;
  },
});
const { spotSelectableRoster, decode, fresh } = await charger('src/sic/observed-actor-composition.ts');
lien.deregister();
const { créer, journal } = await charger('docs/diagnostics/sic-raisonnement-symbolique/rs05/pilote.mjs');
async function analyser(code, b) {
  const origine = !/^SS\d\d$/.test(code);
  const rows = b.frame,
    hash = await publicFrameHash(rows);
  const actions = b.availableActionIds.map((n) => 'ACTION' + n);
  const f = {
    code,
    groupe: origine ? 'source100' : Number(code.slice(2)) < 10 ? 'SS01-09' : 'SS10-25',
    niveau: b.level,
    hash,
    actions: b.availableActionIds,
    interface: [1, 2, 3, 4, 6].every((a) => b.availableActionIds.includes(a)),
  };

  if (!f.interface) {
    f.étape = 'commandes';
    return f;
  }
  const o = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: hash,
      level: b.level,
      levels_completed: b.levelsCompleted,
      state: b.state,
      palette: b.palette.map((c) => c.toUpperCase()),
      available_action_refs: actions,
    },
    1,
    'grille-' + code,
  );
  const shape = spotSelectableRoster(o, rows, true) ?? spotSelectableRoster(o, rows, false);
  if (!shape) {
    f.étape = 'groupe';
    return f;
  }
  const h = fresh(o.level_epoch);
  h.available = [...o.available_action_refs];
  const scene = decode(rows, shape, h);
  if (!scene) {
    f.étape = 'scène';
    return f;
  }
  f.acteurs = scene.actors.length;
  f.buts = scene.goals.length;
  const pilote = créer('complet', journal());
  pilote.init(scene, shape, o, rows);
  f.étape = pilote.actif
    ? 'admissible'
    : f.acteurs < 2 || f.acteurs !== f.buts
      ? 'acteurs/buts'
      : 'terrain ou pose';

  return f;
}

import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
const [sortie, fichier] = process.argv.slice(2);
const lignes = [];
if (fichier) {
  const flux = createInterface({ input: createReadStream(fichier), crlfDelay: Infinity });
  const codes = new Set(
    GAME_CATALOG.filter((x) => x.group !== 'custom_4' || Number(x.code.slice(2)) <= 9).map((x) => x.code),
  );
  for await (const ligne of flux) {
    const b = JSON.parse(ligne);
    assert.ok(codes.has(b.gameCode));
    const f = await analyser(b.gameCode, b);
    lignes.push(f);
    if (lignes.length % 1000 === 0) console.log(lignes.length);
  }
  assert.equal(new Set(lignes.map((f) => f.code)).size, 109);
  const bilan = Object.entries(Object.groupBy(lignes, (f) => f.code))
    .map(([code, v]) => ({
      code,
      groupe: v[0].groupe,
      premièreImage: v[0].hash,
      gestes: v.length,
      niveaux: [...new Set(v.map((x) => x.niveau))],
      grillesDistinctes: new Set(v.map((x) => x.hash)).size,
      étapes: Object.fromEntries(Object.entries(Object.groupBy(v, (f) => f.étape)).map(([k, a]) => [k, a.length])),
      témoins: Object.values(
        Object.groupBy(
          v.filter((f) => f.étape === 'admissible'),
          (f) => f.niveau,
        ),
      ).map((a) => [a[0].niveau, a[0].hash]),
    }))
    .sort((a, b) => a.code.localeCompare(b.code));
  writeFileSync(sortie, JSON.stringify(bilan, null, 2) + '\n');
} else {
  const source = await sourceBackend(resolve('.'));
  const ss = createGameDispatcher(() => {
    throw Error('Backend inattendu');
  });

  for (const { code, group, levels } of GAME_CATALOG) {
    const origine = group !== 'custom_4';
    const b = await (origine ? source : ss).dispatch({ type: 'load', code, level: 1 });
    assert.equal(b.level, 1);

    const f = await analyser(code, b);
    lignes.push({ ...f, levels });
  }
  assert.equal(lignes.filter((x) => x.groupe === 'source100').length, 100);
  for (const code of ['SS13', 'SS15', 'SS18'])
    assert.equal(lignes.find((x) => x.code === code).étape, 'admissible');
  writeFileSync(sortie, JSON.stringify(lignes, null, 2) + '\n');
}
for (const [g, x] of Object.entries(Object.groupBy(lignes, (f) => f.groupe))) {
  console.log(
    g,
    x.length,
    Object.entries(Object.groupBy(x, (f) => f.étape)).map(([p, j]) => [p, j.length]),
    [...new Set(x.filter((f) => f.étape === 'admissible').map((f) => f.code))],
  );
}
