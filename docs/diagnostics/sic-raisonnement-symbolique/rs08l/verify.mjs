import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import { startHandles, nextHandles, recordHandle, handleGuard } from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';

const root = resolve(process.argv[2]),
  file = (n) => join(root, '08L/start/HDLE' + n);
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const baseline = read(new URL('../rs08k/hdle.json', import.meta.url));
const original = lines(join(root, 'HDLE/HDLE.actions'))[0];
const r = read(file('-active.json')),
  events = lines(file('.actions')),
  history = lines(file('.actions.handle'));
assert.equal(r.revision, 'ca91a8a25f63aec15e458706daacd55048641c6a');
assert.equal(r.code, 'HDLE');
assert.equal(r.mode, 'active');
assert.equal(r.workers, 1);
assert.equal(r.target, 8);
assert.equal(r.cap, 240);
assert.equal(r.credit, 1);
assert.deepEqual(
  r.levels.map((l) => [l.level, l.won, l.actions, l.reset, l.undo]),
  [
    [1, true, 82, 0, 0],
    [2, false, 240, 0, 0],
  ],
);
assert.equal(r.reason, 'level_action_budget');
assert.equal(baseline.credit, 0);
assert.equal(baseline.cap, r.cap);
assert.equal(events[0].ref, original.ref);
assert.notDeepEqual(events[0].action, original.action);
assert.deepEqual(r.audit.events, events);
assert.equal(events.length, 322);
const levels = r.levels.map((l) => {
  const a = events.filter((e) => e.level === l.level);
  assert.equal(a.length, l.actions);
  for (const [j, t] of a.entries()) {
    assert.ok(t.digest && t.index >= 0 && t.index < 16 && t.plan);
    if (t.index) {
      assert.equal(t.plan, a[j - 1].plan);
      assert.equal(t.index, a[j - 1].index + 1);
    }
  }
  return {
    ...l,
    continued: a.filter((t) => t.index).length,
    distinct: new Set(a.map((t) => t.ref.split(':frame:')[1])).size,
  };
});
assert.ok(events[1].questions.includes('C13'));
assert.ok(events[2].questions.includes('C07') && events[2].questions.includes('C28'));
assert.equal(history.length, 168);
const policy = await loadHandlePolicy();
const { createGameDispatcher } = await import(
  pathToFileURL(join(root, 'HDLE/src/runtime/native-game-dispatcher.ts')).href
);
const host = createGameDispatcher(async () => {
  throw Error('backend');
});
let board = await host.dispatch({ type: 'load', code: 'HDLE', level: 1 });
const stamp = (i) => ({
  level_epoch: board.level,
  observation_ref: events[i].ref,
  available_action_refs: board.availableActionIds.map((n) => 'ACTION' + n),
});
assert.equal(
  startHandles(board.frame, stamp(0), (p, b, f) => (p === 'candidate' ? undefined : policy(p, b, f))),
  undefined,
);
const withoutBlock = (p, b, f) => (p === 'stationary' ? undefined : policy(p, b, f));
let shadow, choice, contrast;
let m,
  plan = [],
  evidence = [],
  reused = [],
  turn = [];
for (const [i, e] of events.slice(0, 82 + 138).entries()) {
  const prior = board.frame,
    obs = stamp(i);
  assert.equal(board.level, e.level);
  if (i < 84) {
    if (i === 0 || i === 82) {
      m = startHandles(prior, obs, policy);
      assert.ok(m);
      plan = [];
    }
    if (i < 5) {
      if (!i) shadow = structuredClone(m);
      choice = nextHandles(shadow, prior, obs, 240 - i, withoutBlock)[0];
      if (i < 4) {
        assert.equal(choice.input, 'ACTION' + e.action.id);
        if (choice.selection) {
          const [x, y] = handlePoint(shadow.grid, choice.after.actors[choice.actor]);
          assert.deepEqual(e.action.data, { x, y });
        }
      } else {
        contrast = { at: i + 1, ref: e.ref, withBlock: 'ACTION' + e.action.id, withoutBlock: choice.input };
        assert.equal(contrast.withBlock, 'ACTION4');
        assert.equal(contrast.withoutBlock, 'ACTION6');
      }
    }
    const guard = history.filter((t) => t.kind === 'guard')[i],
      back = history.filter((t) => t.kind === 'return')[i],
      step = guard.step;
    assert.equal(guard.kind, 'guard');
    assert.equal(back.kind, 'return');
    assert.equal(guard.ref, e.ref);
    assert.equal(back.ref, events[i + 1].ref);
    assert.equal(e.family, 'sic_observed_actor_composition');
    assert.deepEqual(step, back.step);
    assert.equal(step.input, 'ACTION' + e.action.id);
    assert.ok(!back.suspended);
    if (!e.index) plan = nextHandles(m, prior, obs, 240 - (i < 82 ? i : i - 82), policy);
    assert.deepEqual(plan[e.index], step);
    assert.ok(handleGuard(m, step, prior, e.ref, policy));
    if (step.selection) {
      const [x, y] = handlePoint(m.grid, step.after.actors[step.actor]);
      assert.deepEqual(e.action.data, { x, y });
    }
    for (const ref of step.proofs) {
      assert.ok(guard.refs.includes(ref));
      const proof = evidence.find((t) => t.after === ref);
      assert.ok(proof && proof.level === e.level);
      reused.push([i + 1, proof.at]);
    }
    const w = back.witness;
    if (w?.source === back.ref) {
      assert.ok(step.test && w.rule === 'sic.handle.' + w.predicate + '.visible');
      evidence.push({
        level: e.level,
        at: i + 1 - (e.level === 1 ? 0 : 82),
        effect: w.predicate,
        role: step.test,
        after: back.ref,
      });
    }
  }
  board = await host.dispatch({ type: 'action', actionId: e.action.id, data: e.action.data ?? {} });
  if (i < 84 && e.level === board.level) {
    const back = history.filter((t) => t.kind === 'return')[i];
    if (i < 4) recordHandle(shadow, choice, prior, board.frame, obs, stamp(i + 1), withoutBlock);
    recordHandle(m, back.step, prior, board.frame, obs, stamp(i + 1), policy);
    assert.deepEqual(m.known, back.known);
    assert.deepEqual(m.pose, back.pose);
    assert.deepEqual(m.assist, back.assist);
    assert.deepEqual(m.witnesses.at(-1), back.witness);
  }
  if (i === 81) assert.equal(board.level, 2);
  if (i === 83) assert.equal(nextHandles(m, board.frame, stamp(84), 238, policy), undefined);
  if (i === 82 + 137) {
    const body = m.pose.bodies[0] + 3,
      ink = m.colors[0];
    const tile = (rows, n) => {
      const [x, y] = handlePoint(m.grid, n),
        radius = m.grid.pitch >> 1;
      return rows.slice(y - radius, y + radius + 1).map((row) => row.slice(x - radius, x + radius + 1));
    };
    assert.deepEqual(tile(prior, body), tile(board.frame, body));
    const sites = [-1, -64, 1, 64],
      counts = (rows) =>
        sites.map(
          (d) =>
            tile(rows, body + d)
              .flat()
              .filter((c) => c === ink).length,
        );
    turn = {
      at: i + 1 - 82,
      action: e.action,
      before: counts(prior),
      after: counts(board.frame),
      ref: e.ref,
      returned: events[i + 1].ref,
    };
    assert.deepEqual(turn.before, [4, 0, 0, 0]);
    assert.deepEqual(turn.after, [0, 4, 0, 0]);
  }
}
assert.ok(reused.some(([step, from]) => step === 17 && from === 16));
const report = {
  code: r.code,
  revision: r.revision,
  game: baseline.game,
  mode: r.mode,
  workers: r.workers,
  cap: r.cap,
  target: r.target,
  credit: r.credit,
  reason: r.reason,
  levels,
  first: { ref: original.ref, previous: original.action, now: events[0].action },
  guards: history.length / 2,
  evidence,
  reused,
  turn,
  contrast,
};
const path = new URL('resultat.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(path, JSON.stringify(report, null, 2) + '\n');
assert.deepEqual(read(path), report);
console.log(
  r.code,
  levels.map((l) => [l.actions, l.won]),
  evidence.length,
  reused.length,
);
