import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import {
  measureNativeObservation,
  publicFrameHash,
} from '../../../../src/logos-engine/v6-native-observer.ts';
import { createSicSubsetExperiment } from '../../../../src/sic/subset-experiment.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';

const game = createGameDispatcher(loadLegacy);
const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const previous = read('../rs06b/inputs.json').find((g) => g.code === 'DICO').plans;
const receipt = process.argv[2]
  ? JSON.parse(readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/)[0])
  : read('active.json')[0];
assert.equal(receipt.code, 'DICO');
const levels = receipt.levelStats,
  tickets = receipt.experiment.scopes;
const family = createSicSubsetExperiment(),
  mask = createSicSubsetExperiment();
const digest = createHash('sha256'),
  results = [];
let board = await game.dispatch({ type: 'load', code: receipt.code, level: 1 }),
  index = 0;
const observe = async (b) =>
  measureNativeObservation(
    {
      frame_rows: b.frame,
      frame_hash: await publicFrameHash(b.frame),
      level: b.level,
      levels_completed: b.levelsCompleted,
      state: b.state,
      palette: b.palette,
      available_action_refs: b.availableActionIds.map((i) => 'ACTION' + i),
    },
    index,
    'verify',
  );
let obs = await observe(board);
for (const { level, actions, prefixHash } of levels) {
  const base = previous[level - 1],
    changed = [],
    counts = [];
  let first = null;
  for (let i = 0; i < actions; i++) {
    assert.equal(board.level, level);
    const p = await family.propose(obs, board.frame, [], 1000);
    const ticket = tickets[index];
    const { point } = p.choice;
    assert.deepEqual(ticket.point, point);
    assert.equal(ticket.n, p.domain.possible.length);
    assert.equal(ticket.strategy, p.sicLocalDecision.strategy);
    counts.push(ticket.n);
    const action = { id: 6, data: p.actions[0].data };
    if (first === null && JSON.stringify(action) !== JSON.stringify(base.orders[i])) first = i + 1;
    // Suppress group evidence in the history only. Retain all test outcomes and current candidates.
    mask.restore({
      ...p.domain,
      tried: p.domain.tried.map((key) => JSON.stringify(JSON.parse(key).slice(0, 2))),
    });
    const old = await mask.propose(obs, board.frame, [], 1000);
    if (JSON.stringify(old?.actions) !== JSON.stringify(p.actions)) {
      assert.ok(ticket.previous.length);
      changed.push({
        step: i + 1,
        from: old?.sicLocalDecision.strategy ?? null,
        to: ticket.strategy,
        point,
        priorSizes: ticket.previous,
        size: ticket.group,
        other: old?.choice.point ?? null,
      });
    }
    const b = await game.dispatch({ type: 'action', actionId: action.id, data: action.data });
    index++;
    const after = await observe(b);
    family.record(obs, after, p.actions[0], board.frame, b.frame, p, 0, b.frames);
    digest.update(JSON.stringify([action, b.frame, b.frames, b.level, b.levelsCompleted, b.state]));
    board = b;
    obs = after;
  }
  assert.equal(board.levelsCompleted, level);
  assert.equal(prefixHash, digest.copy().digest('hex'));
  results.push({
    level,
    before: base.orders.length,
    after: actions,
    first,
    identical: prefixHash === base.prefixHash,
    counts,
    changed,
  });
}
assert.equal(index, tickets.length);
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(results, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(results, read('withdrawal.json'));
console.log(results.map((t) => [t.level, t.first, t.changed.length, t.identical]));
