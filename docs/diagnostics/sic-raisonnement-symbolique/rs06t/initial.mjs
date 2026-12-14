import './native.mjs';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  ObservedInputDomain,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
const { createSicFieldRepair } = await import('../../../../src/sic/field-repair.ts');

const policy = JSON.parse(
  readFileSync(
    new URL(
      '../../../../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/morphology_policy/strategy.drm',
      import.meta.url,
    ),
  ),
).declarations[0].configuration.regular_field_correspondence;
const code = process.argv[2];
const board = await createGameDispatcher(loadLegacy).dispatch({ type: 'load', code, level: 1 });
const packet = {
  frame_rows: board.frame,
  frame_hash: await publicFrameHash(board.frame),
  level: board.level,
  levels_completed: board.levelsCompleted,
  state: board.state,
  palette: board.palette,
  available_action_refs: board.availableActionIds.map((n) => 'ACTION' + n),
};
const obs = await measureNativeObservation(packet, 1, 'initial');
const reader = createSicFieldRepair(policy);
const p = await reader.propose(obs, board.frame, new ObservedInputDomain(4096).candidates(obs), 1);
assert.ok(p?.comparisons[0]);
const [comparison] = p.comparisons;
assert.deepEqual(comparison.full, p.actions[0].data);
console.log(
  JSON.stringify({
    code,
    hash: packet.frame_hash,
    comparison: { ...comparison, source: obs.observation_ref, level: 1, projected: 0, masked: null },
  }),
);
