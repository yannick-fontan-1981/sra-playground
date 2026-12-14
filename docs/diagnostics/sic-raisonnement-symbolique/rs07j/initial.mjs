import assert from 'node:assert/strict';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { createSicLearnCorrespondence } from '../../../../src/sic/learn-correspondence.ts';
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

const p = await createSicLearnCorrespondence().propose(obs, board.frame, [], 80);
assert.ok(p);
console.log(
  JSON.stringify({ code, hash: packet.frame_hash, site: p.candidate, actions: p.actions.map((a) => a.data) }),
);
