import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { dir, level, ledger, log, events, doc, save } from './passage.mjs';
const current = JSON.parse(readFileSync(join(dir, '08Z/start/SS15-active.json')));
const prior = doc('../rs08y/resultat.json')[0],
  before = log('Y', '');
assert.equal(current.revision, '35feeeb8964daa2a1064378ca3c57e3d8845d6d5');
assert.equal(current.mode, 'active');
assert.equal(current.workers, 1);
assert.equal(current.cap, 240);
assert.equal(current.target, 8);
assert.deepEqual(events, current.audit.events);
const revision = (t) => Number(t.ref.split(':revision:')[1].split(':')[0]);
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: current.code, level: 1 });
const sha = createHash('sha256');
const stamp = (a) =>
  sha.update(
    JSON.stringify([a, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) + '\n',
  );

assert.ok(current.credit >= 6);
const controls = [],
  terminal = [];
const legs = doc('passage.json').legs;
const levels = [];
for (const [i, l] of current.levels.entries()) {
  const e = events.filter((t) => t.level === l.level),
    prev = before.filter((t) => t.level === l.level);
  assert.equal(l.actions, e.length);
  if (i < 5) {
    assert.deepEqual(e, prev);
    for (const key of ['tickets', 'trace', 'won', 'actions', 'undo', 'reset'])
      assert.equal(l[key], prior.levels[i][key]);
  } else if (i === 5) {
    assert.ok(l.won);
    assert.equal(l.actions, 58);
    assert.equal(l.reset, 0);
    assert.deepEqual(
      e.map((t) => [t.action, t.ref]),
      prev.map((t) => [t.action, t.ref]),
    );
    assert.equal(l.trace, prior.levels[i].trace);
    assert.equal(e.filter((t) => !t.index).length, 24);
    assert.equal(prev.filter((t) => !t.index).length, 25);
    assert.ok(e[47].index > 0 && prev[47].index === 0);
  } else if (i === 6) {
    assert.equal(
      e.findIndex((t, k) => JSON.stringify(t.action) !== JSON.stringify(prev[k]?.action)),
      4,
    );
    assert.equal(e[4].action.id, 4);
    assert.equal(prev[4].action.id, 2);
  }
  const seen = new Set();
  let repeats = 0,
    local = 0,
    reset = 0;
  for (const [k, t] of e.entries()) {
    const a = t.action;
    assert.ok(t.ref && t.plan && t.digest && t.index < 16);
    if (t.index) {
      assert.equal(e[k - 1].index + 1, t.index);
      assert.equal(e[k - 1].plan, t.plan);
    }
    if (k && revision(t) !== revision(e[k - 1]) + 1) {
      assert.equal(revision(t), revision(e[k - 1]) + 2);
      assert.equal(board.state, 'GAME_OVER');
      board = await host.dispatch({ type: 'reset' });
      stamp('reset');
      reset++;
      controls.push({ level: l.level, after: k, next: k + 1, ref: t.ref });
      seen.clear();
    }
    const key = JSON.stringify([t.ref.split(':frame:')[1], a]);
    if (seen.has(key)) local++;
    seen.add(key);

    board = await host.dispatch({ type: 'action', actionId: a.id, data: a.data });
    stamp(a);

    if (board.state === 'GAME_OVER') terminal.push({ level: l.level, gesture: k + 1 });
    if (i === 5 || (i === 6 && k < legs.length)) {
      const effect = ledger.find((r) => r.kind === 'effect' && r.b.observation_ref === t.ref);
      assert.deepEqual(board.frame, effect.rows);
      if (i === 6) assert.equal(effect.a.observation_ref, legs[k].after);
      assert.equal(effect.a.levels_completed, board.levelsCompleted);
    }
  }
  assert.equal(l.won, board.levelsCompleted >= l.level);
  assert.equal(l.undo, 0);
  assert.equal(l.reset, reset);
  assert.equal(sha.copy().digest('hex'), l.trace);
  repeats = e.length - new Set(e.map((t) => JSON.stringify([t.ref.split(':frame:')[1], t.action]))).size;
  levels.push({
    ...l,
    cap: current.cap,
    continued: e.filter((t) => t.index).length,
    repeats,
    withinAttempts: local,
    previous: prior.levels[i]?.actions,
    previousRepeats: prior.levels[i]?.repeats,
    previousContinued: prior.levels[i]?.continued,
  });
}

save(
  'actions.json',
  events.map((t) => [t.level, t.action]),
);
save('resultat.json', [
  {
    code: current.code,
    credit: current.credit,
    revision: current.revision,
    baseline: prior.revision,
    reason: current.reason,
    levels,
    controls,
    terminal,
  },
]);
console.log(
  levels.map((l) => [l.level, l.actions, l.won, l.repeats, l.continued]),
  terminal,
);
