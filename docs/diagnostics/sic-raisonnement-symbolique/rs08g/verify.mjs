import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { motionOutcome } from '../../../../src/sic/visible-motion-experiments.ts';
const root = process.argv[2];
const path = (p) => new URL(p, import.meta.url);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const file = (g, s, ext = '-active.json') => join(root, '08G', s, g + ext);
const journal = (g, s, ext) =>
  readFileSync(file(g, s, ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const prior = read(path('../rs08d/resultat.json'));
const directPrediction = read(path('../rs08f/resultat.json'));
const types = {
  start: '227bbd7008eb401976453795a1344ea760232b28',
  late: '93c45d3258b5a97dd5bd5070c85834ee171f8d75',
  visible: 'f30df2d6e35f2881e0666db25fd33ecac48fb814',
};
const progress = process.argv.includes('--progress');
const games = [];
function receipt(g, s) {
  const r = read(file(g, s));
  assert.equal(r.code, g);
  assert.equal(r.mode, 'active');
  assert.equal(r.workers, 1);
  assert.equal(r.cap, 240);
  assert.equal(
    r.revision,
    s === 'direct' && g === 'SS13' ? '63e8de552c71a390fad7e08e80ba7d95632b4149' : (types[s] ?? types.visible),
  );
  assert.deepEqual(r.audit.events, journal(g, s, '.actions'));
  assert.equal(
    r.audit.events.length,
    r.levels.reduce((a, b) => a + b.actions, 0),
  );
  assert.ok(r.audit.events.every((t) => t.ref && t.digest && t.plan));
  assert.equal(r.audit.events[0].level, 1);
  return r;
}
function audit(g, s, cost) {
  const r = receipt(g, s);
  const events = r.audit.events.filter((e) => e.level === 1);
  const entries = journal(g, s, '.actions.study');
  const guards = entries.filter((e) => e.kind === 'guard'),
    returns = entries.filter((e) => e.kind === 'return');
  assert.equal(events.length, cost);
  assert.equal(guards.length, cost);
  assert.equal(returns.length, cost);
  assert.ok(r.levels[0].won && !r.levels[0].undo && !r.levels[0].reset);
  const changes = [],
    selections = [],
    probes = [];
  for (const [i, e] of events.entries()) {
    const before = guards[i],
      after = returns[i],
      step = before.step;
    assert.equal(before.source, e.ref);
    assert.equal(after.prior, e.ref);
    assert.equal(step.input, 'ACTION' + e.action.id);
    assert.equal(before.index, e.index);
    assert.equal(after.index, e.index);
    assert.deepEqual(step, after.step);
    assert.ok(!after.suspended);
    if (i) assert.equal(returns[i - 1].source, e.ref);
    if (e.index) assert.equal(events[i - 1].index + 1, e.index);
    assert.ok(e.index < 16);
    if (s !== 'direct' && !e.index) assert.ok(e.questions.includes('C14'));
    if (step.contrast) {
      assert.equal(e.index, 0);
      if (s !== 'direct') assert.ok(e.questions.includes('C13'));
      probes.push(i + 1);
    }
    if (step.selection) {
      selections.push(i + 1);
      assert.deepEqual(before.models, after.models);
      assert.deepEqual(before.proofs, after.proofs);
      assert.equal(step.forecasts.length, 0);
    }
    if (i === events.length - 1) continue;
    const actual = motionOutcome(after.position.state, after.position.active);
    assert.equal(after.latest, after.source);
    if (step.selection) {
      assert.equal(actual, step.expected);
      continue;
    }
    const late = after.later?.source === after.source;
    const outcome = late ? after.later.intermediate : actual;
    const kept = step.forecasts.filter((f) => f.outcome === outcome).map((f) => f.model);
    assert.ok(kept.length > 0, 'no compatible prediction at ' + g + ' ' + (i + 1));
    if (step.targets.length) {
      assert.deepEqual(kept, ['reflect']);
      assert.equal(after.reflection, after.source);
    } else {
      assert.deepEqual(kept, after.models[step.actor]);
      if (kept.length < before.models[step.actor].length) {
        assert.ok(after.proofs[step.actor].includes(after.source));
        changes.push({
          at: i + 1,
          actor: step.actor,
          kept,
          source: after.prior,
          after: after.source,
          actual,
        });
      }
    }
  }
  const l = r.levels[0];
  return {
    r,
    events,
    returns,
    summary: {
      motions: cost - selections.length,
      probes,
      selections,
      changes,
      continuations: events.filter((e) => e.index > 0).length,
      maxPrefix: 1 + Math.max(...events.map((e) => e.index)),
      trace: l.trace,
      tickets: l.tickets,
    },
  };
}
function costByLevel(r) {
  return r.levels.map((l) => {
    const entries = r.audit.events.filter((e) => e.level === l.level);
    assert.equal(entries.length, l.actions);
    const strategies = {},
      seen = new Set(),
      pairs = new Set();
    let repeated = 0,
      unchanged = 0;
    for (const [i, t] of entries.entries()) {
      const frame = t.ref.split(':frame:')[1],
        key = JSON.stringify([frame, t.action]);
      if (pairs.has(key)) repeated++;
      if (entries[i + 1]?.ref.endsWith(frame)) unchanged++;
      pairs.add(key);
      seen.add(frame);
      strategies[t.strategy] = (strategies[t.strategy] ?? 0) + 1;
    }
    return { level: l.level, states: seen.size, repeated, unchanged, strategies };
  });
}
const compact = (r) => ({
  revision: r.revision,
  reason: r.reason,
  levels: r.levels,
  credit: r.credit,
  cap: r.cap,
  peakKiB: r.peakKiB,
});
for (const [g, s, cost] of [
  ['SS15', 'start', 45],
  ['SS13', 'visible', 49],
]) {
  if (progress && (!existsSync(file(g, s)) || !existsSync(file(g, 'direct')))) continue;
  const old = prior.games.find((r) => r.code === g);
  const initial = directPrediction.find((r) => r.game === g);
  const { r, summary, events, returns } = audit(g, s, cost);
  assert.equal(r.credit, r.levels.filter((l) => l.won).length);
  assert.equal(events[0].ref, initial.source);
  assert.equal(old.first.now.source, events[0].ref);
  assert.equal(old.common.credit, 0);
  assert.equal(r.levels[1].level, 2);
  const control = audit(g, 'direct', cost);
  assert.equal(control.r.control, 'direct');
  assert.equal(control.r.target, 1);
  assert.equal(control.r.credit, 1);
  assert.ok(control.events.every((e) => !e.questions.includes('C14') && !e.questions.includes('C13')));
  assert.deepEqual(control.summary, summary);
  assert.deepEqual(
    control.events.map((e) => [e.ref, e.action, e.index]),
    events.map((e) => [e.ref, e.action, e.index]),
  );
  assert.deepEqual(
    control.returns.map((t) => [t.step, t.models]),
    returns.map((t) => [t.step, t.models]),
  );
  const withdrawals = ['C13', 'C14'].map((id) => {
    const x = receipt(g, id),
      first = x.audit.events[0];
    assert.equal(x.withdraw, id);
    assert.equal(x.audit.events.length, 1);
    assert.equal(first.ref, events[0].ref);
    assert.ok(!first.questions.includes(id));
    assert.deepEqual(first.action, { id: old.first.now.action[0] });
    assert.notDeepEqual(first.action, events[0].action);
    return { id, first, trace: x.trace };
  });
  const extra = {};
  if (g === 'SS13') {
    const start = receipt(g, 'start'),
      late = receipt(g, 'late');
    assert.equal(start.credit, 0);
    assert.equal(late.levels[0].actions, 173);
    assert.ok(late.levels[0].won);
    assert.deepEqual(start.audit.events.slice(0, 5), events.slice(0, 5));
    assert.deepEqual(late.audit.events.slice(0, 22), events.slice(0, 22));
    assert.equal(returns[4].later.id, 'C11');
    assert.equal(returns[4].later.index, 2);
    assert.equal(returns[22].occluded, events[22].ref);
    assert.notDeepEqual(events[22].action, late.audit.events[22].action);
    Object.assign(extra, {
      start: compact(start),
      late: compact(late),
      delayed: returns[4].later,
      occlusion: events[22],
      fallback: late.audit.events[22],
    });
  }
  games.push({
    code: g,
    priorPilot: old.reference.levels[0][0],
    unassisted: compact(r),
    byLevel: costByLevel(r),
    first: events[0],
    summary,
    withdrawals,
    direct: compact(control.r),
    sameDirectTrace: true,
    sameDirectPlans: true,
    sameDirectForecasts: true,
    ...extra,
  });
}
if (!progress) {
  assert.equal(games.length, 2);
  if (process.argv.includes('--write'))
    writeFileSync(path('resultat.json'), JSON.stringify(games, null, 2) + '\n');
  assert.deepEqual(read(path('resultat.json')), games);
}
for (const r of games)
  console.log(
    r.code,
    r.unassisted.credit,
    r.unassisted.levels.map((l) => l.actions),
    r.summary.probes,
    r.summary.continuations,
    r.summary.maxPrefix,
    r.summary.changes.map((c) => c.at),
  );
