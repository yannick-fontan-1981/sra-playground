import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { GsaActionLoop } from '../../../../../src/sic/gsa-action-loop.ts';
import { goalMemory } from '../../../../../src/sic/gsa-goal.ts';
import memory from '../../../../../src/sic/gsa-goal-memory.json' with { type: 'json' };
import ledger from './I9-training.json' with { type: 'json' };
import { digest, origins } from './i4-memory.mjs';
test('No counts from related games enter a target fold', () => {
  assert.equal(digest(memory), ledger.checksum);
  assert.equal(new Set(ledger.receipts.map((x) => x.code)).size, 137);
  for (const { code } of ledger.receipts) {
    const index = ledger.index[code];
    assert.equal(ledger.groups[index], origins[code].family);
    for (const [k, [wins, n, groups]] of memory.tables[index].rates.entries()) {
      const sources = ledger.cells
        .filter((_, j) => j !== index)
        .map((b) => b[k])
        .filter((b) => b[1]);
      assert.deepEqual(
        [wins, n, groups],
        [0, 1].map((i) => sources.reduce((s, r) => s + r[i], 0)).concat(sources.length),
      );
    }
  }
  assert.throws(() => goalMemory(-1));
});
for (const [shape, color, start, buttons] of [
  [[[0, 0]], 2, 1, [1, 3, 4]],
  [
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    5,
    4,
    [2, 4, 3],
  ],
  [
    [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    7,
    2,
    [4, 1, 2],
  ],
]) {
  test('A supported subgoal requires an isolated offer and a fresh corroborated successor ' + color, () => {
    const commands = buttons.map((n) => ({ action_ref: 'ACTION' + n, data: {} }));
    const [repeat, other, peer] = commands;
    function obs(i, dx = 0) {
      const rows = Array.from({ length: 9 }, () => Array(10).fill(0));
      for (const [x, y] of shape) rows[start + y][start + x + dx] = color;
      return {
        level_epoch: 1,
        levels_completed: 0,
        frame_hash: createHash('sha256').update(JSON.stringify(rows)).digest('hex'),
        observation_ref: 'public-' + i,
        available_action_refs: commands.map((c) => c.action_ref),
      };
    }
    for (const variant of ['apply', 'observe', 'match', 'ambiguous', 'reset', 'fallback', 'contradiction']) {
      const loop = new GsaActionLoop('active', true, 'active', variant !== 'observe');
      const run = (i, cmd, a, b, matched = null) => {
        loop.release(a, cmd, 'ticket', 0, 'test');
        return loop.returned(a, b, cmd, 'ticket', 0, matched);
      };
      loop.propose(obs(0), commands, 0, []);
      if (variant === 'ambiguous') run(0, other, obs(0, 2), obs(1, 1));
      run(1, peer, obs(1, 1), obs(2));
      run(2, repeat, obs(2), obs(3), variant === 'match' ? true : null);
      assert.equal(loop.propose(obs(3), commands, 0, [repeat, other]), commands);
      assert.equal(loop.propose(obs(3), commands, 0, [repeat], true), commands);
      assert.equal(loop.propose(obs(3), commands, 0, [repeat], false, true), commands);
      const pick = loop.propose(obs(3), commands, Number(variant === 'reset'), [repeat]);
      const steer = ['apply', 'fallback', 'contradiction'].includes(variant);
      assert.deepEqual(pick, steer ? [peer] : commands);
      assert.equal(loop.deferRestored('other', [repeat]), false);
      assert.equal(loop.deferRestored('public-3', [repeat], true), false);
      if (variant === 'fallback') loop.fallback();
      assert.equal(loop.deferRestored('public-3', [repeat]), steer && variant !== 'fallback');
      const r = run(
        3,
        steer && variant !== 'fallback' ? peer : repeat,
        obs(3),
        obs(4, variant === 'contradiction' ? 0 : 1),
      );
      if (steer || variant === 'observe') {
        const g = r.choice.goal;
        assert(g.margin > 0 && g.horizon === 8);
        assert.equal(g.proposed.command, peer.action_ref);
        assert.equal(g.active, steer);
        assert.equal(r.input, steer && variant !== 'fallback' ? peer.action_ref : repeat.action_ref);
      }
      if (variant === 'contradiction') assert.equal(loop.propose(obs(4), commands, 0, [repeat]), commands);
    }
  });
}

test('A cross-game contrast resolves a disagreement before the proposed command is issued', () => {
  const [original, peer, preceding] = [1, 3, 4].map((n) => ({ action_ref: 'ACTION' + n, data: {} }));
  const history = new Map(),
    recent = new Map();
  const m = goalMemory(),
    unassisted = goalMemory(undefined, false);
  const record = (cmd, effect, id) => {
    const evidence = { after: id, matched: null, effect };
    recent.set(cmd.action_ref, evidence);
    m.observe(cmd.action_ref, evidence);
    unassisted.observe(cmd.action_ref, evidence);
    return evidence;
  };
  history.set(original.action_ref, { last: record(original, 'still', 'origin'), visits: 1 });
  record(preceding, 'change', 'prefix');
  record(peer, 'change', 'success');
  record(peer, 'still', 'different');
  record(preceding, 'change', 'now');
  const proposal = m.vote([original, peer], original.action_ref, history, recent);
  assert.equal(unassisted.vote([original, peer], original.action_ref, history, recent), undefined);
  assert.equal(m.vote([original, peer], original.action_ref, history, recent, true).experiment, true);
  assert.equal(proposal.proposed.question, 'still/absent/challenge');
  assert.equal(proposal.proposed.prediction, 'change');
  assert.deepEqual(proposal.proposed.evidence, ['different', 'success']);
  m.reset();
  assert.equal(m.vote([original, peer], original.action_ref, history, recent), undefined);
});

test('A more novel gesture alone never displaces a predicted change', () => {
  const m = goalMemory();
  const value = { after: 'r', matched: null, effect: 'change' };
  const observed = new Map([
    ['A', value],
    ['B', { ...value, after: 's' }],
  ]);
  assert.equal(
    m.vote(
      [{ action_ref: 'A' }, { action_ref: 'B' }],
      'A',
      new Map([['A', { visits: 2, last: value }]]),
      observed,
    ),
    undefined,
  );
});

test('The deployed consensus and all held-out folds agree on the two eligibility gates', () => {
  // Exhaust the finite contexts, independently of the command names. A retained
  // command must have a local sample. A candidate must lack one. Abstention and
  // predicted motion both keep the original SIC command on the first gate.
  for (const effect of ['change', 'still'])
    for (const context of ['absent', 'support', 'challenge'])
      for (const pair of ['absent', 'support', 'challenge']) {
        const example = (role) => ({
          after: role,
          matched: null,
          effect: role === 'support' ? effect : effect === 'change' ? 'still' : 'change',
        });
        const classify = (selector) => {
          const local = new Map(),
            recent = new Map([['k', example('support')]]);
          if (context !== 'absent') local.set('k', { last: example(context), visits: 1 });
          selector.observe('p', example('support'));
          if (pair !== 'absent') {
            selector.observe('k', example(pair));
            selector.observe('p', example('support'));
          }
          const answer = selector.estimate('k', local, recent);
          return context === 'absent' ? answer?.prediction === 'change' : answer?.prediction === 'still';
        };
        const expected = classify(goalMemory());
        for (const fold of memory.tables.keys())
          assert.equal(classify(goalMemory(fold)), expected, [effect, context, pair, fold].join('/'));
      }
  for (const { rates } of memory.tables) {
    const [a, b, sources] = rates[1],
      [c, d, others] = rates[2];
    assert(sources >= 2 && others >= 2 && b > 0 && d > 0 && a * d > c * b);
  }
});
