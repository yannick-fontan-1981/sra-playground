import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const base = (p) => new URL(p, import.meta.url);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const results = [];
for (const ref of read(base('../rs08j/resultat.json'))) {
  const code = ref.code;
  const file = (s) => join(process.argv[2], '08K/start', code + s);
  const lines = (s) => readFileSync(file(s), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const r = read(file('-active.json'));
  assert.equal(r.revision, 'fc1c43e15efd2eb660b8d1a1e9737de8bd71fc98');
  assert.equal(r.mode, 'active');
  assert.equal(r.workers, 1);
  assert.equal(r.target, 4);
  assert.equal(r.cap, 240);
  const events = lines('.actions');
  assert.deepEqual(r.audit.events, events);
  assert.equal(r.credit, r.levels.filter((l) => l.won).length);
  const levels = r.levels.map((l, i) => {
    if (i < 3) assert.equal(l.trace, ref.levels[i].trace);
    const e = events.filter((t) => t.level === i + 1);
    assert.equal(e.length, l.actions);
    for (const [j, t] of e.entries()) {
      assert.ok(t.digest && t.index < 16 && t.plan);
      if (t.index) {
        assert.equal(t.plan, e[j - 1].plan);
        assert.equal(t.index, e[j - 1].index + 1);
      }
    }
    return {
      ...l,
      continued: e.filter((t) => t.index).length,
      distinct: new Set(e.map((t) => t.ref.split(':frame:')[1])).size,
    };
  });
  const e = events.filter((t) => t.level === 4);
  const s = lines('.actions.study').filter((t) => t.kind === 'return' && t.prior.includes('epoch:4:'));
  const transfer = lines('.actions.transfer');
  const guards = transfer.filter((t) => t.kind === 'guard' && t.source.includes('epoch:4:'));
  assert.equal(s.length, guards.length);
  assert.ok(e[0].questions.includes('C08'));
  const first = guards[0];
  for (const p of first.proofs.flat()) {
    assert.ok(p.includes('epoch:1:'));
    assert.ok(first.refs.includes(p));
  }
  const measured = [];
  for (const [i, a] of s.entries()) {
    assert.equal(a.prior, e[i].ref);
    assert.equal(a.step.input, 'ACTION' + e[i].action.id);
    assert.equal(guards[i].source, a.prior);
    assert.ok(!a.suspended);
    if (e[i + 1]) assert.equal(a.source, e[i + 1].ref);
    if (!a.step.pressure) continue;
    const q = a.step.pressure;
    const w = transfer.find((t) => t.source === a.source && t.kind === 'return');
    const g = w.gates.find((g) => g.cell === q.cell);
    assert.equal(q.source, a.prior);
    assert.equal(g.group.proofs.at(-1), a.source);
    assert.deepEqual(
      g.group.live.map((z) => z.id),
      q.forecasts.filter((f) => f.outcome === (g.group.open ? 'open' : 'closed')).map((f) => f.model),
    );
    if (q.forecasts.length > g.group.live.length) assert.ok(e[i].questions.includes('C13'));
    if (a.step.trial) {
      assert.ok(e[i].questions.includes('C25'));
      assert.equal(w.release.after, a.source);
    }
    measured.push({
      at: i + 1,
      source: a.prior,
      after: a.source,
      cell: q.cell,
      site: q.site,
      held: q.active,
      open: g.group.open,
      prior: q.forecasts.length,
      retained: g.group.live.map((r) => r.id),
    });
  }
  const record = {
    code,
    revision: r.revision,
    credit: r.credit,
    reason: r.reason,
    cap: r.cap,
    levels,
    proofs: first.proofs,
    measured,
    guarded: s.length,
  };
  if (code === 'SS15') {
    assert.deepEqual(
      measured.map((m) => m.retained.length),
      [2, 2, 1, 1, 1, 1, 4],
    );
    const g = first.gates.find((g) => g.cell === measured[0].cell);
    const passage = guards.flatMap((v, i) => {
      const actor = s[i].position.state.actors.indexOf(g.cell);
      if (actor < 0) return [];
      assert.ok(v.refs.includes(measured[2].after));
      return [{ at: i + 1, actor }];
    });
    assert.equal(new Set(passage.map((p) => p.actor)).size, 2);
    record.passage = passage;
    assert.ok(transfer.some((t) => t.kind === 'failed' && t.source === s.at(-1).source));
  } else {
    const history = lines('.actions.surface');
    const surface = history.at(-1).surfaces[0];
    const i = s.findIndex((e) => e.source === surface.crossed);
    assert.ok(i >= 0 && s[i].position.state.actors.includes(surface.cell));
    assert.ok(guards[i + 2].refs.includes(surface.crossed));
    assert.equal(s.length, e.length);
    record.surface = { ...surface, at: i + 1 };
  }
  results.push(record);
}
const dest = base('resultat.json');
if (process.argv.includes('--write')) writeFileSync(dest, JSON.stringify(results, null, 2) + '\n');
assert.deepEqual(read(dest), results);
console.log(results.map((r) => [r.code, r.credit, r.levels.map((l) => l.actions), r.guarded]));
