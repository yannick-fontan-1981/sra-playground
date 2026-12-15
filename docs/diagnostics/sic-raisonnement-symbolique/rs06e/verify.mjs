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
const previous = read('../rs06d/active.json')[0].levelStats;
const receipt = read('active.json')[0];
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
    index + 1,
    'run',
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
    const actual = p.steps[0].resolutionExplanation.choice?.facts?.search;
    const expected = receipt.experiment.comparisons.find((t) => t.step === index + 1);
    assert.equal(!!actual, !!expected);
    if (expected) {
      assert.equal(expected.at, obs.observation_ref);
      assert.deepEqual(actual.sources, expected.sources);
      assert.deepEqual(actual.coverage, expected.coverage);
      // The direct comparator knows the same binary response law and access price.
      // The first deficit for six worlds is after five moves. Up to five
      // worlds, enumeration meets every deadline at least as well.
      const direct = ticket.n <= 5;
      assert.equal(direct, expected.coverage.dominates);
      if (direct && first === null) first = i + 1;
      const substitutions = [];
      for (const missing of ['excluded', 'confirmed', 'preparation']) {
        const state = structuredClone(p.domain);
        if (missing === 'preparation') delete state.navigation[actual.via.shape];
        else delete state.individual[missing];
        mask.restore(state);
        const other = await mask.propose(obs, board.frame, [], 1000);
        assert.ok(other);
        assert.equal(other.steps[0].resolutionExplanation.choice?.facts?.search, undefined);
        assert.deepEqual(other.choice.point, expected.via);
        assert.equal(other.sicLocalDecision.strategy, 'access_smaller_group');
        substitutions.push({ missing, changed: JSON.stringify(other.actions) !== JSON.stringify(p.actions) });
        assert.equal(substitutions.at(-1).changed, direct);
      }
      changed.push({ step: i + 1, n: ticket.n, direct, substitutions });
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
    before: base.actions,
    after: actions,
    first,
    identical: prefixHash === base.prefixHash,
    counts,
    changed,
  });
}
assert.equal(index, tickets.length);
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(results, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(results, read('withdrawal.json'));
console.log(results.map((t) => [t.level, t.first, t.changed.length, t.identical]));
