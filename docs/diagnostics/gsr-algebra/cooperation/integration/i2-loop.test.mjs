import { readFileSync } from 'node:fs';
import { continuityCohorts } from '../../../../../scripts/verify-sic-continuity.mjs';
import { audit } from './i2-review.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GsaActionLoop } from '../../../../../src/sic/gsa-action-loop.ts';
const obs = (i, hash = 'grid', epoch = 1) => ({
  level_epoch: epoch,
  levels_completed: epoch - 1,
  observation_ref: 'source/' + i,
  frame_hash: hash,
  available_action_refs: ['ACTION1', 'ACTION2', 'ACTION6'],
});
const dir = (n) => ({ action_ref: 'ACTION' + n, data: {} });
const point = (x) => ({ action_ref: 'ACTION6', data: { x, y: 3 } });
function step(l, i, cmd, a, b, matched = null) {
  const plan = l.release(a, cmd, 'ticket', i, 'native');
  const r = l.returned(a, b, cmd, 'ticket', i, matched);
  assert.equal(plan.forecast.source, r.source);
  assert.equal(r.contrast, true);
  return r;
}
for (const [title, commands, hash] of [
  ['motion', [dir(2), dir(1)], 'grid'],
  ['point', [point(4), point(22)], 'recoloured'],
  ['mixed', [dir(1), point(56)], 'moved'],
]) {
  test('Two corroborated returns can redirect ' + title, () => {
    for (const mode of ['observe', 'active']) {
      const l = new GsaActionLoop(mode);
      const o = (i) => obs(i, hash);
      for (let i = 0; i < 2; i++) {
        assert.equal(l.propose(o(i), commands, 0, [commands[0]]), commands);
        step(l, i, commands[0], o(i), o(i + 1));
      }
      const chosen = l.propose(o(2), commands, 0, [commands[0]]);
      assert.deepEqual(chosen, mode === 'active' ? commands.slice(1) : commands);
      const r = step(l, 2, chosen[0], o(2), o(3));
      assert.equal(r.choice.status, 'contrast');
      assert.deepEqual(r.choice.proof, ['source/1', 'source/2']);
      assert.equal(l.propose(o(3), commands, 1, [commands[0]]), commands);
    }
  });
}
test('Waiting, ambiguity and revising a counterexample', () => {
  const l = new GsaActionLoop('active'),
    xs = [dir(1), dir(2)];
  l.propose(obs(0), xs, 0, [xs[0]]);
  step(l, 0, xs[0], obs(0), obs(1), true);
  step(l, 1, xs[0], obs(1), obs(2));
  assert.equal(l.propose(obs(2), xs, 0, [xs[0]]), xs);
  const r = step(l, 2, xs[0], obs(2), obs(3, 'moved'));
  assert.equal(r.revision, 'revise');
  assert(r.review.refuted.includes('same-context'));
  assert.equal(l.propose(obs(4), xs, 0, [xs[0]]), xs);
  assert.equal(l.propose(obs(5, 'grid', 2), xs, 0, [xs[0]]), xs);
  assert.equal(step(l, 0, xs[0], obs(5, 'grid', 2), obs(6, 'next', 3)).revision, 'boundary');
});
test('Wrong ticket, rank, action, observation and duplicate cannot train a model', () => {
  const l = new GsaActionLoop('active'),
    cmd = dir(1);
  l.release(obs(0), cmd, 'ticket', 0, 'native');
  for (const [a, b, x, t, i] of [
    [0, 1, cmd, 'wrong', 0],
    [0, 1, cmd, 'ticket', 1],
    [0, 1, dir(2), 'ticket', 0],
    [0, 0, cmd, 'ticket', 0],
    [1, 2, cmd, 'ticket', 0],
  ])
    assert.equal(l.returned(obs(a), obs(b), x, t, i, null), undefined);
  assert(l.returned(obs(0), obs(1), cmd, 'ticket', 0, null));
  assert.equal(l.returned(obs(0), obs(1), cmd, 'ticket', 0, null), undefined);
});
test('Keep the last option, recover on native refusal and prefer an observed change', () => {
  const l = new GsaActionLoop('active'),
    xs = [dir(1), dir(2), point(42)];
  l.propose(obs(0), xs, 0, [xs[0]]);
  step(l, 0, xs[2], obs(0), obs(1, 'out'));
  step(l, 1, xs[0], obs(2), obs(3));
  step(l, 2, xs[0], obs(3), obs(4));
  assert.deepEqual(l.propose(obs(4), [xs[0]], 0, [xs[0]]), [xs[0]]);
  assert.deepEqual(l.propose(obs(4), xs, 0, [xs[0]]), [xs[2], xs[1]]);
  l.fallback();
  const r = step(l, 3, xs[0], obs(4), obs(5, 'out'));
  assert(r.choice.fallback);
  assert.equal(r.choice.expected, 'change');
  assert.equal(r.revision, 'revise');
});

test('Independent ledger requires the original forecast before dispatch and the official return', () => {
  const loop = new GsaActionLoop('active');
  const a = { ...obs(1), observation_ref: '1:frame:a' },
    b = { ...obs(2, 'other'), observation_ref: '2:frame:b' };
  const allowed = loop.propose(a, [dir(1), dir(2)], 0, [dir(1)]);
  const p = loop.release(a, allowed[0], 't', 0, 'f');
  const r = loop.returned(a, b, allowed[0], 't', 0, null);
  const log = {
    meta: { code: 'example', arm: 'active' },
    r: { actions: 1 },
    events: [
      ['level', 1, 'a'],
      ['forecast', p],
      ['effect', { id: 1 }, 't', 'f', 'a', 'b', 0],
      ['revision', r],
    ],
  };
  assert.equal(audit(log).linked, 1);
  for (const corrupt of [
    (e) => e.pop(),
    (e) => e.splice(1, 1),
    (e) => (e[2][1].id = 2),
    (e) => (e[2][2] = 'wrong'),
    (e) => (e[3][1].source = b.observation_ref),
    (e) => (e[3][1].review.refuted = []),
    (e) => (e[3][1].effect = 'still'),
    (e) => (e[1][1].forecast.predictions[0].values[0] = 'change'),
    (e) => (e[3][1].revision = 'repeat'),
    (e) => e.push(e[3]),
    (e) => e.reverse(),
  ]) {
    const bad = structuredClone(log);
    corrupt(bad.events);
    assert.throws(() => audit(bad));
  }
});

test('A repeated input leaves another action and a planned series untouched', () => {
  const l = new GsaActionLoop('active'),
    xs = [dir(1), dir(2), dir(3)];
  l.propose(obs(0), xs, 0, []);
  step(l, 0, xs[0], obs(0), obs(1));
  step(l, 1, xs[0], obs(1), obs(2));
  for (const plan of [[], [xs[2]], [xs[0], xs[1]], [xs[2], xs[0]]])
    assert.equal(l.propose(obs(2), xs, 0, plan), xs);
  assert.deepEqual(l.propose(obs(2), xs, 0, [xs[0]]), xs.slice(1));
});

test('Every protected cohort must run and be reconciled with its original caps', () => {
  const yaml = readFileSync(
    new URL('../../../../../.github/workflows/sic-continuity.yml', import.meta.url),
    'utf8',
  );
  const matrix = [...yaml.matchAll(/- \{ name: ([\w-]+), cohort: '?([\w,:]+)'?, end: (\d+), cap: (\d+) \}/g)];
  const check = [...yaml.matchAll(/\['([\w-]+)', '([\w,:]+)', (\d+), (\d+)\]/g)];
  const expected = continuityCohorts()
    .map(({ name, cohort, end, cap }) => [name, cohort, end, cap])
    .sort();
  for (const rows of [matrix, check])
    assert.deepEqual(rows.map(([, name, cohort, end, cap]) => [name, cohort, +end, +cap]).sort(), expected);
});

test('I3 distinguishes a repeated response from a single positive sample without overriding a series', () => {
  const [blocked, single, confirmed] = [dir(1), dir(2), point(11)];
  const candidates = [blocked, single, confirmed];
  for (const composed of [false, true]) {
    const l = new GsaActionLoop('active', composed, 'off');
    l.propose(obs(0), candidates, 0, []);
    for (const [i, cmd] of [single, confirmed, confirmed, blocked, blocked].entries()) {
      step(l, i, cmd, obs(2 * i), obs(2 * i + 1, i < 3 ? 'other' : 'grid'));
    }
    assert.equal(l.propose(obs(10), candidates, 0, [blocked, single]), candidates);
    const options = l.propose(obs(10), candidates, 0, [blocked]);
    assert.deepEqual(options, composed ? [confirmed, single] : [single, confirmed]);
    const receipt = step(l, 5, options[0], obs(10), obs(11, 'other'));
    assert.equal(receipt.choice.score, composed ? 3 : 2);
    assert.equal(receipt.choice.expected, 'change');
  }
});

test('Route a repeated transition only against an observed alternative in the same context', () => {
  const [blocked, rare, frequent] = [dir(1), dir(2), point(11)];
  const candidates = [blocked, rare, frequent];
  for (const variant of ['off', 'shadow', 'active', 'different', 'protected', 'reset']) {
    const l = new GsaActionLoop('active', true, ['off', 'shadow'].includes(variant) ? variant : 'active');
    l.propose(obs(0), candidates, 0, []);
    for (const [i, cmd] of [rare, frequent, frequent, blocked, blocked].entries()) {
      step(
        l,
        i,
        cmd,
        obs(2 * i),
        obs(2 * i + 1, i > 2 ? 'grid' : i === 1 && variant === 'different' ? 'diverged' : 'elsewhere'),
        variant === 'protected' && i === 1 ? true : null,
      );
    }
    assert.equal(l.propose(obs(10), candidates, 0, [blocked, rare]), candidates);
    const options = l.propose(obs(10), candidates, variant === 'reset' ? 1 : 0, [blocked]);
    assert.deepEqual(
      options,
      variant === 'active' ? [rare] : variant === 'reset' ? candidates : [frequent, rare],
    );
    const ref = obs(10).observation_ref;
    assert.equal(l.deferRestored(ref, [frequent]), variant === 'active');
    assert.equal(l.deferRestored(ref, [rare]), false);
    assert.equal(l.deferRestored(ref, [frequent], true), false);
    assert.equal(l.deferRestored(ref, [frequent, rare]), false);
    assert.equal(l.deferRestored('stale', [frequent]), false);
    const r = step(l, 5, options[0], obs(10), obs(11, 'other'));
    assert.equal(!!r.choice.route, ['shadow', 'active'].includes(variant));
    if (r.choice.route) assert.deepEqual(r.choice.route.steps, ['D05', 'G02', 'S03']);
    if (variant !== 'off') assert.equal(r.route.includes('S02'), variant !== 'reset');
  }
});

// Only hashes of these re-encoded public scenes reach the action loop.
import { createHash } from 'node:crypto';
for (const [sprite, colour, x, y, keys] of [
  [[[0, 0]], 5, 2, 1, [1, 2]],
  [
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    8,
    6,
    3,
    [3, 4],
  ],
  [
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 1],
    ],
    2,
    1,
    6,
    [4, 1],
  ],
]) {
  test('Arbitration uses witnessed responses under public recoding ' + colour, () => {
    const [blocked, rare] = keys.map(dir);
    const frequent = { action_ref: 'ACTION6', data: { x, y } };
    const commands = [frequent, blocked, rare];
    function view(i, dx = 0) {
      const grid = Array.from({ length: 10 }, () => Array(10).fill(0));
      for (const [a, b] of sprite) grid[y + b][x + a + dx] = colour;
      return {
        ...obs(i, createHash('sha256').update(JSON.stringify(grid)).digest('hex')),
        available_action_refs: commands.map((c) => c.action_ref),
      };
    }
    for (const variant of ['confirmed', 'contradiction', 'tie', 'fallback']) {
      const loop = new GsaActionLoop('active');
      loop.propose(view(0), commands, 0, []);
      const actions = [rare, frequent, frequent, ...(variant === 'tie' ? [rare] : []), blocked, blocked];
      for (const [i, cmd] of actions.entries()) {
        step(
          loop,
          0,
          cmd,
          view(2 * i),
          view(2 * i + 1, cmd === blocked ? 0 : i === 1 && variant === 'contradiction' ? 2 : 1),
        );
      }
      const source = view(20);
      const chosen = loop.propose(source, commands, 0, [blocked]);
      const vote = ['confirmed', 'fallback'].includes(variant);
      if (vote) assert.deepEqual(chosen, [rare]);
      else assert.equal(chosen.length, 2);
      if (variant === 'fallback') loop.fallback();
      assert.equal(loop.deferRestored(source.observation_ref, [frequent]), variant === 'confirmed');
      const r = step(loop, 0, variant === 'fallback' ? frequent : chosen[0], source, view(21, 1));
      assert.equal(!!r.choice.admission, vote);
      if (vote) assert.deepEqual(r.choice.route.proof, ['source/1', 'source/3', 'source/5']);
      assert.equal(!!r.choice.fallback, variant === 'fallback');
    }
  });
}
