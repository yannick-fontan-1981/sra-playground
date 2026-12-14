import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';

// Local counterfactuals only. The native campaign never loads this hook.
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return mod;
    const needle = 'const facts = relations.map';
    assert.ok(String(mod.source).includes(needle));
    return {
      ...mod,
      source: String(mod.source).replace(needle, 'if(globalThis.cutQuestion===id)return; ' + needle),
    };
  },
});
const { startHandles, nextHandles, recordHandle, handleGuard, handleCheck } = await import(
  '../../../../src/sic/handle-study.ts'
);
hook.deregister();
const root = resolve(process.argv[2]),
  file = (n) => join(root, '08N/final/HDLE' + n);
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const baseline = read(new URL('../rs08m/resultat.json', import.meta.url));
const r = read(file('-active.json')),
  events = lines(file('.actions')),
  history = lines(file('.actions.handle'));
assert.equal(r.revision, '3ffead725f315615ed40e15f54f64f432a8d73e6');
assert.equal(r.code, 'HDLE');
assert.equal(r.mode, 'active');
assert.equal(r.workers, 1);
assert.equal(r.target, 3);
assert.equal(r.cap, 240);
assert.equal(r.credit, 3);
assert.deepEqual(
  r.levels.map((l) => [l.level, l.won, l.actions, l.reset, l.undo]),
  [
    [1, true, 82, 0, 0],
    [2, true, 56, 0, 0],
    [3, true, 70, 0, 0],
  ],
);
assert.equal(r.reason, 'target_levels_completed');
for (const [i, l] of baseline.levels.entries()) {
  assert.equal(r.levels[i].trace, l.trace);
  assert.equal(r.levels[i].tickets, l.tickets);
}
assert.deepEqual(r.audit.events, events);
assert.equal(events.length, 208);
const guards = history.filter((t) => t.kind === 'guard'),
  returns = history.filter((t) => t.kind === 'return');
assert.equal(guards.length, events.length);
assert.equal(returns.length, events.length);
assert.equal(history.length, 2 * events.length);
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
  const coupled = (i) =>
    returns[i].witness?.source === returns[i].ref && returns[i].witness.predicate === 'coupled';
  const pairs = events.filter(
    (e, i) =>
      e.level === l.level &&
      e.index &&
      coupled(i) &&
      coupled(i - 1) &&
      guards[i].step.contact === guards[i - 1].step.contact,
  );
  return {
    ...l,
    continued: a.filter((t) => t.index).length,
    sameBody: pairs.length,
    distinct: new Set(a.map((t) => t.ref.split(':frame:')[1])).size,
  };
});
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
    j = i + 1 - [0, 82, 138][e.level - 1];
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
    if (e.level === 3) {
      for (const name of [...new Set([...e.questions, 'proof'])]) {
        const copy = structuredClone(m);
        if (name === 'proof') copy.teams = copy.teams.filter((t) => t.witness !== returns[139].ref);
        else globalThis.cutQuestion = name;
        let other;
        try {
          other = nextHandles(copy, prior, obs, 241 - j, policy)?.[0];
        } finally {
          delete globalThis.cutQuestion;
        }
        const check = (contrast[name] ??= { tested: 0, switched: [], silent: [] });
        check.tested++;
        if (JSON.stringify(choice(other)) !== JSON.stringify(choice(s))) {
          if (!other) check.silent.push(j);
          else check.switched.push({ at: j, full: choice(s), removed: choice(other) });
        }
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
    if (e.level === 3 && from < 138) uses.push({ at: j, from: from + 1 });
  }
  board = await host.dispatch({ type: 'action', actionId: e.action.id, data: e.action.data ?? {} });
  if (board.level === e.level) {
    const match = handleCheck(m, s, board.frame, back.ref, policy);
    recordHandle(m, s, prior, board.frame, obs, stamp(back.ref), policy);
    assert.deepEqual(m.known, back.known);
    assert.deepEqual(m.pose, back.pose);
    assert.deepEqual(m.changes, back.changes);
    assert.deepEqual(m.marks, back.marks);
    assert.deepEqual(m.witnesses.at(-1), back.witness);
    assert.deepEqual(m.teams, back.teams);
    assert.deepEqual(m.groupFacts.slice(-2), back.facts);
    if (e.level !== 3) continue;
    const w = back.witness;
    const inferred = m.groupFacts.filter((t) => t.source === back.ref).map((t) => t.predicate);
    if (w?.source === back.ref) {
      assert.equal(w.rule, 'sic.handle.' + w.predicate + '.visible');
      if (e.index && w.predicate === 'coupled') continuedMotion.push(j);
      const moved = m.pose.actors.filter((n, k) => n !== s.before.actors[k]);
      if (inferred.includes('joint')) {
        const delta = m.pose.bodies[s.contact] - s.before.bodies[s.contact];
        assert.ok(delta && moved.length > 1);
        for (const [k, n] of m.pose.actors.entries())
          if (n !== s.before.actors[k]) assert.equal(n - s.before.actors[k], delta);
      }
      evidence.push({ at: j, effect: w.predicate, inferred, match, moved: moved.length, after: back.ref });
    }
  } else assert.ok(j === r.levels[e.level - 1].actions && board.level === e.level + 1);
  if (
    e.level === 3 &&
    s.intent &&
    s.after.bodies[s.intent.index] === s.intent.goal &&
    s.before.bodies[s.intent.index] !== s.intent.goal
  )
    goals.push({ at: j, ...s.intent });
}
assert.equal(board.level, 4);
assert.equal(new Set(goals.map((t) => t.index)).size, 3);
const proof = m.teams.find((t) => t.arity === 3);
assert.ok(proof);
assert.equal(proof.witness, returns[139].ref);
for (const j of [28, 63]) {
  const g = guards[137 + j];
  for (const src of [proof.witness, ...proof.schema.needs.map((n) => n.source)])
    assert.ok(g.refs.includes(src));
  assert.ok(contrast.proof.switched.some((t) => t.at === j));
}
assert.ok(evidence.find((t) => t.at === 2 && t.moved === 3 && t.inferred.includes('fixed')));
assert.ok(evidence.find((t) => t.at === 19 && t.effect === 'stationary'));
assert.equal(guards[157].refs.includes(returns[156].ref), true);
for (const [i, l] of levels.entries()) {
  assert.ok(l.continued >= [55, 29, 36][i]);
  assert.ok(l.sameBody >= [10, 11, 6][i]);
}
const attempt = read(join(root, '08N/start/HDLE-active.json'));
assert.equal(attempt.revision, '1f7b8d2702b999952f63c233f9cad48ba73fff4b');
const prior = attempt.levels.map((l) => ({
  level: l.level,
  trace: l.trace,
  continued: attempt.audit.events.filter((e) => e.level === l.level && e.index).length,
}));
assert.equal(prior[1].continued, 22);
assert.equal(prior[1].trace, levels[1].trace);
const report = {
  initial: { revision: attempt.revision, prior },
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
  proof,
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
  levels.map((l) => [l.actions, l.continued, l.sameBody]),
  goals,
  Object.entries(contrast).map(([id, c]) => [id, c.tested, c.switched.map((t) => t.at), c.silent.length]),
);
