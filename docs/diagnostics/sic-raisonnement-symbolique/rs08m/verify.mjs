import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import {
  startHandles,
  nextHandles,
  recordHandle,
  handleGuard,
  handleCheck,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';

const root = resolve(process.argv[2]),
  file = (n) => join(root, '08M/start/HDLE' + n);
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const baseline = read(new URL('../rs08l/resultat.json', import.meta.url));
const r = read(file('-active.json')),
  events = lines(file('.actions')),
  history = lines(file('.actions.handle'));
assert.equal(r.revision, 'b34b3275a7230f39f4dbe6e5cffc585950f8bbc2');
assert.equal(r.code, 'HDLE');
assert.equal(r.mode, 'active');
assert.equal(r.workers, 1);
assert.equal(r.target, 2);
assert.equal(r.cap, 240);
assert.equal(r.credit, 2);
assert.deepEqual(
  r.levels.map((l) => [l.level, l.won, l.actions, l.reset, l.undo]),
  [
    [1, true, 82, 0, 0],
    [2, true, 56, 0, 0],
  ],
);
assert.equal(r.reason, 'target_levels_completed');
assert.equal(r.levels[0].trace, baseline.levels[0].trace);
assert.equal(r.levels[0].tickets, baseline.levels[0].tickets);
assert.deepEqual(r.audit.events, events);
assert.equal(events.length, 138);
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
const guards = history.filter((t) => t.kind === 'guard'),
  returns = history.filter((t) => t.kind === 'return');
assert.equal(guards.length, events.length);
assert.equal(returns.length, events.length);
assert.equal(history.length, 2 * events.length);
const policy = await loadHandlePolicy();
const { createGameDispatcher } = await import(
  pathToFileURL(join(root, 'HDLE/src/runtime/native-game-dispatcher.ts')).href
);
const host = createGameDispatcher(async () => {
  throw Error('backend');
});
let board = await host.dispatch({ type: 'load', code: 'HDLE', level: 1 });
const stamp = (ref) => ({
  level_epoch: board.level,
  observation_ref: ref,
  available_action_refs: board.availableActionIds.map((n) => 'ACTION' + n),
});
let m,
  plan = [],
  evidence = [],
  contrast = {},
  uses = [],
  goals = [],
  continuedMotion = [];
const choice = (t) => (t ? { input: t.input, ...(t.selection ? { actor: t.actor } : {}) } : null);
for (const [i, e] of events.entries()) {
  const prior = board.frame,
    obs = stamp(e.ref),
    j = i + 1 - (e.level === 1 ? 0 : 82);
  const g = guards[i],
    back = returns[i],
    s = g.step;
  assert.equal(board.level, e.level);
  if (j === 1) {
    m = startHandles(prior, obs, policy, m);
    assert.ok(m);
  }
  assert.equal(g.ref, e.ref);
  if (events[i + 1]) assert.equal(back.ref, events[i + 1].ref);
  assert.equal(e.family, 'sic_observed_actor_composition');
  assert.deepEqual(s, back.step);
  assert.equal(s.input, 'ACTION' + e.action.id);
  assert.ok(!back.suspended);
  if (!e.index) {
    plan = nextHandles(m, prior, obs, 241 - j, policy);
    assert.ok(plan?.length);
    if (e.level === 2) {
      // Same public observation, same preceding actions. Only remove one part of memory.
      for (const [name, remove] of Object.entries({
        motion: (c) => {
          if (j === 1) c.known = {};
        },
        turn: (c) => {
          for (const k in c.changes) if (c.changes[k].turn) delete c.changes[k];
        },
        commitment: (c) => delete c.intent,
      })) {
        if (contrast[name]) continue;
        const copy = structuredClone(m);
        remove(copy);
        const other = nextHandles(copy, prior, obs, 241 - j, policy)?.[0];
        if (JSON.stringify(choice(other)) !== JSON.stringify(choice(s)))
          contrast[name] = { at: j, ref: e.ref, full: choice(s), removed: choice(other) };
      }
    }
  }
  assert.deepEqual(plan[e.index], s);
  assert.ok(handleGuard(m, s, prior, e.ref, policy));
  if (s.selection) {
    const [x, y] = handlePoint(m.grid, s.after.actors[s.actor]);
    assert.deepEqual(e.action.data, { x, y });
  }
  for (const ref of s.proofs) {
    assert.ok(g.refs.includes(ref));
    const from = returns.findIndex((t) => t.ref === ref);
    assert.ok(from >= 0 && from < i);
    if (e.level === 2 && from < 82) uses.push({ at: j, from: from + 1 });
  }
  board = await host.dispatch({ type: 'action', actionId: e.action.id, data: e.action.data ?? {} });
  if (board.level === e.level) {
    const match = handleCheck(m, s, board.frame, back.ref, policy);
    if (e.level === 2) assert.ok(match);
    recordHandle(m, s, prior, board.frame, obs, stamp(back.ref), policy);
    assert.deepEqual(m.known, back.known);
    assert.deepEqual(m.pose, back.pose);
    assert.deepEqual(m.changes, back.changes);
    assert.deepEqual(m.marks, back.marks);
    assert.deepEqual(m.witnesses.at(-1), back.witness);
    assert.deepEqual(m.control, back.control);
    if (e.level !== 2) continue;
    const w = back.witness;
    if (w?.source === back.ref) {
      assert.equal(w.rule, 'sic.handle.' + w.predicate + '.visible');
      if (e.index && w.predicate === 'coupled') continuedMotion.push(j);
      if (s.interaction) {
        assert.equal(s.input, m.control.input);
        assert.ok(s.proofs.includes(m.control.source));
        if (s.interaction.expected) assert.ok(s.proofs.includes(g.changes[s.interaction.surface].source));
        else assert.ok(e.questions.includes('C13'));
      }
      evidence.push({
        at: j,
        effect: w.predicate,
        after: back.ref,
        ...(s.interaction
          ? {
              index: s.interaction.index,
              pattern: s.interaction.surface,
              predicted: !!s.interaction.expected,
            }
          : {}),
      });
    }
  } else assert.ok(j === r.levels[e.level - 1].actions && board.level === e.level + 1);
  if (
    e.level === 2 &&
    s.intent &&
    s.after.bodies[s.intent.index] === s.intent.goal &&
    s.before.bodies[s.intent.index] !== s.intent.goal
  )
    goals.push({ at: j, ...s.intent });
}
assert.equal(board.level, 3);
assert.equal(new Set(goals.map((t) => t.index)).size, 3);
assert.ok(uses.some((t) => t.at === 2 && t.from === 36));
assert.equal(returns[35].witness.source, returns[35].ref);
assert.equal(returns[35].witness.predicate, 'coupled');
assert.equal(guards[82].step.input, guards[86].step.input);
assert.equal(returns[82].control.source, returns[82].ref);
assert.ok(guards[103].refs.includes(returns[86].ref));
assert.ok(guards[100].refs.includes(returns[93].ref));
assert.deepEqual(
  evidence.filter((t) => t.effect === 'rotated').map((t) => t.at),
  [5, 22, 23, 24, 29, 38, 51, 52, 53],
);
assert.deepEqual(
  evidence.filter((t) => t.effect === 'extended').map((t) => t.at),
  [12],
);
assert.deepEqual(
  Object.values(contrast).map((t) => t.at),
  [1, 6, 22],
);
// Contract for the research dispatcher. Consecutive witnessed translations of the
// same body within a native plan cannot be replaced with more walking steps.
const continuity = levels.map((l, k) => {
  const coupled = (i) =>
    returns[i].witness?.source === returns[i].ref && returns[i].witness.predicate === 'coupled';
  const pairs = events.filter(
    (e, i) =>
      e.level === l.level &&
      e.index > 0 &&
      coupled(i) &&
      coupled(i - 1) &&
      guards[i].step.contact === guards[i - 1].step.contact &&
      guards[i].step.before.bodies[guards[i].step.contact] ===
        returns[i - 1].pose.bodies[guards[i].step.contact],
  );
  assert.ok(l.continued >= [55, 29][k]);
  assert.ok(pairs.length >= [10, 11][k]);
  return { level: l.level, sameBody: pairs.length };
});
const report = {
  continuity,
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
  guards: guards.length,
  contrast,
  control: returns[82].control,
  uses,
  continuedMotion,
  evidence,
  goals,
  boundary: returns.at(-1).ref,
};
const path = new URL('resultat.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(path, JSON.stringify(report, null, 2) + '\n');
assert.deepEqual(read(path), report);
console.log(
  r.code,
  levels.map((l) => [l.actions, l.won]),
  contrast,
  goals,
  continuedMotion,
);
