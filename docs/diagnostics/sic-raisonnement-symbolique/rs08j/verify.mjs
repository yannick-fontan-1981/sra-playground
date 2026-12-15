import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];
const base = (p) => new URL(p, import.meta.url);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const old = read(base('../rs08i/resultat.json'));
const plans = read(base('../rs08i/contrast.json'));
const results = [];
for (const ref of old) {
  const code = ref.code;
  const path = (s) => join(root, '08J/start', code + s);
  const lines = (s) => readFileSync(path(s), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const r = read(path('-active.json'));
  assert.equal(r.revision, '7e21cc68764d54afed6fcc1390f6f3818ed48030');
  assert.equal(r.mode, 'active');
  assert.equal(r.workers, 1);
  assert.equal(r.cap, 240);
  assert.equal(r.target, 3);
  assert.equal(r.credit, 3);
  assert.equal(r.reason, 'target_levels_completed');
  const events = r.audit.events;
  assert.deepEqual(events, lines('.actions'));
  assert.equal(
    events.length,
    r.levels.reduce((s, l) => s + l.actions, 0),
  );
  const levels = r.levels.map((l, i) => {
    assert.ok(l.won && l.level === i + 1 && !l.reset && !l.undo);
    if (i < 2) assert.equal(l.trace, ref.levels[i].trace);
    const e = events.filter((t) => t.level === l.level);
    assert.equal(e.length, l.actions);
    for (const [i, a] of e.entries()) {
      assert.ok(a.digest && a.index < 16);
      if (a.index) {
        assert.equal(a.plan, e[i - 1].plan);
        assert.equal(a.index, e[i - 1].index + 1);
      }
    }
    return {
      ...l,
      delta: l.actions - ref.levels[i].actions,
      states: new Set(e.map((a) => a.ref.split(':frame:')[1])).size,
    };
  });
  const acts = events.filter((t) => t.level === 3);
  const s = lines('.actions.study').filter((t) => t.kind === 'return' && t.prior.includes('epoch:3:'));
  const t = lines('.actions.transfer');
  const guards = t.filter((e) => e.kind === 'guard' && e.source.includes('epoch:3:'));
  assert.equal(s.length, acts.length);
  assert.equal(guards.length, acts.length);
  assert.deepEqual(guards[0].gates, ref.simultaneous);
  assert.deepEqual(guards[0].proofs, ref.proofs);
  const trials = [];
  for (const [i, entry] of s.entries()) {
    assert.equal(entry.prior, acts[i].ref);
    assert.equal(guards[i].source, entry.prior);
    assert.equal(entry.step.input, 'ACTION' + acts[i].action.id);
    if (i + 1 < acts.length) assert.equal(entry.source, acts[i + 1].ref);
    assert.ok(!entry.suspended);
    if (entry.step.trial) {
      assert.ok(acts[i].questions.includes('C25'));
      const answer = t.find((e) => e.kind === 'return' && e.release?.after === entry.source);
      assert.equal(answer.release.before, entry.prior);
      trials.push({ at: i + 1, ...answer.release });
    }
  }
  const first = s.findIndex((e) => guards[0].gates.every((g) => e.position.state.loads.includes(g.control)));
  const comparison = plans.find((p) => p.game === code).comparison;
  const initial = read(join(root, '08I', code === 'SS15' ? 'start' : 'covered', code + '-active.json'));
  const a = initial.audit.events.filter((e) => e.level === 3);
  const i = acts.findIndex((t, i) => JSON.stringify(t.action) !== JSON.stringify(a[i]?.action));
  assert.ok(i >= 0);
  assert.equal(acts[i].ref, a[i].ref);
  assert.equal(acts.length, comparison.favorHeld.gestures);
  const firstDifference = { at: i + 1, source: a[i].ref, old: a[i].action, current: acts[i].action };
  results.push({
    firstDifference,
    code,
    revision: r.revision,
    levels,
    credit: r.credit,
    cap: r.cap,
    reason: r.reason,
    estimate: comparison.favorHeld,
    firstStable: first < 0 ? null : first + 1,
    trials,
    selections: s.filter((e) => e.step.selection).length,
    total: events.length,
  });
}
const f = base('resultat.json');
if (process.argv.includes('--write')) writeFileSync(f, JSON.stringify(results, null, 2) + '\n');
assert.deepEqual(read(f), results);
for (const r of results)
  console.log(
    r.code,
    r.total,
    r.levels.map((l) => l.actions),
    r.trials.map((t) => t.at),
    r.firstStable,
  );
