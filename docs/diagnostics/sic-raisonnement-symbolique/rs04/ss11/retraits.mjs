import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { brancher } from './sondes.mjs';
import { reconnaître } from './adaptateur.mjs';
import { arbitrer } from './arbitrer.mjs';
import { chercher } from './chercher.mjs';
import { createSs11Backend } from '../../../../../src/games/sinking-star-ss11.ts';
import { measureNativeObservation, publicFrameHash } from '../../../../../src/logos-engine/v6-native-observer.ts';

// Contre-épreuves de la première décision. Aucun score n'est confondu
// avec un crédit, les différentes largeurs sont testées en projection.
const { transfer, source } = JSON.parse(readFileSync(process.argv[2]));
const écran = createSs11Backend().dispatch({ type: 'load', code: 'SS11', level: 6 }),
  rows = écran.frame;
const hash = await publicFrameHash(rows);
assert.ok(source.endsWith(':frame:' + hash));
const o = await measureNativeObservation(
  {
    frame_rows: rows,
    frame_hash: hash,
    level: 6,
    levels_completed: 5,
    state: 'NOT_FINISHED',
    palette: écran.palette.map((v) => v.toUpperCase()),
    available_action_refs: transfer.interface.split(','),
  },
  1,
  'retraits',
);
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2);
      r.source = String(r.source).replace(a, b);
    }
    brancher(url, edit);
    if (url.endsWith('/sic/observed-actor-composition.ts')) raccorder(edit, 'complet', () => {});
    return r;
  },
});
let input;
globalThis.arbitre = (i) => {
  input = i;
};
const { raccorder } = await import('../ss10/construction.mjs');
try {
  const { createObservedActorComposition } = await import('../../../../../src/sic/observed-actor-composition.ts');
  const f = createObservedActorComposition();
  f.restore({ transfer });
  await f.propose(o, rows, {}, 240);
  const { m, start, preuve } = reconnaître(input);
  const essai = (options) => arbitrer(m, start, preuve, options);
  const { plans, trace } = essai({});
  assert.equal(plans.length, 1);
  const sans = [];
  for (const omettre of ['C04', 'C06', 'C07', 'C08', 'C26', 'C28']) {
    assert.equal(essai({ omettre }).plans.length, 0, omettre);
    sans.push(omettre);
  }
  for (const k of ['gateReaction', 'support', 'triggerEvidence', 'trigger', 'verifiedRoster']) {
    assert.ok(!reconnaître({ ...input, memory: { ...input.memory, [k]: undefined } }), k);
  }
  const objection = { cle: trace.règles.find((r) => r.type === 'C08').cle, ref: 'objection de test', instant: 1 };
  assert.equal(essai({ memoire: [objection] }).plans.length, 0);
  assert.deepEqual(essai({ memoire: [{ ...objection, instant: 2 }] }).plans, plans);
  const largeurs = [];
  for (const largeur of [64, 128, 192, 384]) {
    for (const mode of ['complet', 'isolé']) {
      const x = essai({ mode });
      chercher(m, start, x.plans, 240, x.trace, largeur);
      largeurs.push({ mode, largeur, gestesProjetés: x.trace.gestes ?? null, extractions: x.trace.extractions });
    }
  }
  console.log(JSON.stringify({ hash, sans, largeurs }));
} finally {
  hook.deregister();
  delete globalThis.construction;
  delete globalThis.arbitre;
}
