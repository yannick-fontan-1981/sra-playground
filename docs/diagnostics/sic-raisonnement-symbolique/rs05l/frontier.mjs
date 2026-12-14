// Replay just the public observation used to open RS-04E. No move is issued.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DuoPuzzleSession } from '../../../../experiments/sinking-star-ss11/src/core.ts';
import { SS11_LEVELS } from '../../../../experiments/sinking-star-ss11/src/levels.ts';
import {
  publicFrameHash,
  measureNativeObservation,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import '../rs05k4/native.mjs';
const { reconnaître } = await import('../rs04/ss11/adaptateur.mjs');
const { createObservedActorComposition } = await import('../../../../src/sic/observed-actor-composition.ts');
const dossier = JSON.parse(readFileSync(process.argv[2]));
const start = new DuoPuzzleSession([SS11_LEVELS[6], SS11_LEVELS[0]]).observe();
const rows = start.frame;
const hash = await publicFrameHash(rows);
assert.ok(dossier.source.endsWith(':frame:' + hash));
const o = await measureNativeObservation(
  {
    frame_rows: rows,
    frame_hash: hash,
    level: 7,
    levels_completed: 6,
    state: 'NOT_FINISHED',
    palette: start.palette.map((c) => c.toUpperCase()),
    available_action_refs: dossier.transfer.interface.split(','),
  },
  215,
  'frontier',
);
const family = createObservedActorComposition();
family.restore({ transfer: structuredClone(dossier.transfer) });
const current = globalThis.arbitre;
let proof;
globalThis.arbitre = (input) => {
  const original = current(input);
  const multiple = reconnaître(input, true);
  proof = {
    hash,
    plates: input.scene.plates.length,
    goals: input.scene.goals.length,
    actors: input.scene.actors.length,
    admitted: !!original,
    recognisedWithSeveral: !!multiple,
    searches: globalThis.viabilityAudit().audit.length,
    source: multiple?.preuve,
  };
  return original;
};
const p = await family.propose(o, rows, {}, 240);
console.log(JSON.stringify({ ...proof, fallback: p?.offer?.id }, null, 2));
assert.equal(proof.admitted, false);
assert.equal(proof.searches, 0);
assert.equal(proof.recognisedWithSeveral, true);
