// Read-only detector probes. The solver starts from first-frame roles only.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { terrain, pose, lire, modèles } from '../rs05/terrain.mjs';
import { activation } from '../rs05/voix.mjs';
import { reconnaître } from '../rs04/hypotheses/observer.mjs';
import { pistes, relier } from '../rs04/hypotheses/relier.mjs';
import { coût } from '../rs04/revision/chercher.mjs';
import { DuoPuzzleSession } from '../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../experiments/sinking-star-ss11/src/levels.ts';
import assert from 'node:assert/strict';
let evidence;
globalThis.inspectOpening = (scene, shape, o, rows) => {
  if (!scene) return;
  const m = terrain(scene, shape, o);
  if (!m || pose(lire(m, rows)) !== pose(m.initial)) return;
  const q = activation(
    m,
    m.initial,
    m.encres.map(() => modèles),
    o.observation_ref,
    new Set(),
    'complet',
  );
  evidence = {
    actors: m.encres.length,
    loads: m.initial.charges.length,
    mirrors: m.miroirs.length,
    water: m.eau.size,
    plates: scene.plates.length,
    gates: [...scene.tiles.values()].filter((t) => t.gate).length,
    tests: q.essais.length,
    access: q.essais.filter((e) => e.accès.length).length,
  };
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      const token = 'let scene=decode(rows,shape,h);';
      assert.equal(String(r.source).split(token).length, 2);
      r.source = String(r.source).replace(token, token + 'globalThis.inspectOpening(scene,shape,o,rows);');
    }
    return r;
  },
});
await import('../rs05l/native.mjs');
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
const saved = JSON.parse(readFileSync(process.argv[2]));
const results = [];
const original = globalThis.arbitre;
globalThis.arbitre = (input) => {
  const inherited = original(input);
  const v = reconnaître(input);
  if (v) {
    const { m, start } = v;
    const t = { extractions: 0 },
      line = relier(m, start, pistes(m, start), 240, t);
    const swaps = [];
    for (const [i, a] of line.entries())
      if (
        m.exchanges[a.actor] &&
        (a.before.actors.includes(a.after.actors[a.actor]) ||
          a.before.loads.includes(a.after.actors[a.actor]))
      )
        swaps.push({
          cost: coût(line.slice(0, i + 1), m.activeActor),
          at: a.before.actors[a.actor],
          target: a.after.actors[a.actor],
          peer: a.before.actors.includes(a.after.actors[a.actor]),
        });
    evidence = {
      inherited: !!inherited,
      source: v.preuve.source,
      swaps,
      cost: coût(line, m.activeActor),
      expanded: t.extractions,
    };
  }
  return inherited;
};
for (const code of ['SS10', 'SS11', 'SS12', 'SS13', 'SS14', 'SS15', 'PRSM', 'saved']) {
  const last = code === 'saved';
  const game = createGameDispatcher(async () => {
    throw Error('backend');
  });
  const frame = last
    ? new DuoPuzzleSession([SS11_LEVELS[7], SS11_LEVELS[0]]).observe()
    : await game.dispatch({ type: 'load', code, level: 1 });
  const rows = frame.frame;
  const hash = await publicFrameHash(rows);
  if (last) assert.ok(saved.source.endsWith(hash));
  const o = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: hash,
      level: last ? 8 : 1,
      levels_completed: last ? 7 : 0,
      state: frame.state,
      palette: frame.palette.map((x) => x.toUpperCase()),
      available_action_refs: frame.availableActionIds.map((i) => 'ACTION' + i),
    },
    last ? 259 : 1,
    'probe',
  );
  const family = createObservedActorComposition();
  if (last) family.restore({ transfer: saved.transfer });
  evidence = null;
  await family.propose(o, rows, {}, 240);
  results.push({ code, hash, evidence });
}
console.log(JSON.stringify(results, null, 2));
