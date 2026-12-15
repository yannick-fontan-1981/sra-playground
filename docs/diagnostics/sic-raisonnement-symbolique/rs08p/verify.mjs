import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const file = (n) => new URL(n, import.meta.url);
const read = (p) => JSON.parse(readFileSync(p));
const results = [];
for (const old of read(file('../rs08o/resultat.json'))) {
  const code = old.code;
  const path = (tag, ext) => join(process.argv[2], tag, 'start', code + ext);
  const r = read(path('08P', '-active.json'));
  assert.equal(r.revision, 'e7536d023fca5962334d1271ab67b75ebc4aa0f9');
  assert.equal(r.mode, 'active');
  assert.equal(r.workers, 1);
  assert.equal(r.target, old.levels.length);
  assert.equal(r.cap, old.cap);
  assert.equal(r.credit, r.levels.filter((l) => l.won).length);
  assert.equal(r.levels.length, r.target);
  const commands = (tag) => readFileSync(path(tag, '.actions'), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const a = commands('08O'),
    b = commands('08P');
  assert.deepEqual(r.audit.events, b);
  const levels = r.levels.map((l, i) => {
    const before = old.levels[i];
    const prev = a.filter((t) => t.level === i + 1),
      current = b.filter((t) => t.level === i + 1);
    assert.equal(current.length, l.actions);
    let continued = 0;
    for (const [k, t] of current.entries()) {
      assert.ok(t.ref && t.digest && t.plan && t.index < 16);
      if (t.index) {
        assert.equal(current[k - 1].index + 1, t.index);
        assert.equal(current[k - 1].plan, t.plan);
        continued++;
      }
    }
    let same = 0;
    const keys = ['ref', 'action', 'digest', 'index', 'plan'];
    while (
      same < prev.length &&
      same < current.length &&
      keys.every((key) => JSON.stringify(prev[same][key]) === JSON.stringify(current[same][key]))
    )
      same++;
    const identical = same === prev.length && same === current.length;
    if (code === 'SS15' && l.level === 4) {
      assert.equal(same, 43);
      assert.equal(current[same].action.id, 5);
      assert.equal(prev[same].action.id, 6);
      for (const test of read(file('contrastes.json'))) {
        const t = current[test.gesture - 1];
        assert.equal(t.ref, test.source);
        assert.deepEqual(t.action, test.action);
        assert.equal(t.digest, test.digest);
        assert.equal(test.after, current[test.gesture].ref);
      }
    } else {
      assert.ok(identical);
      for (const key of ['trace', 'tickets', 'won', 'reset', 'undo', 'level', 'actions'])
        assert.equal(l[key], before[key]);
      assert.equal(continued, before.continued);
    }
    const repeats =
      current.length -
      new Set(current.map((t) => JSON.stringify([t.ref.split(':frame:')[1], t.action]))).size;
    return { ...l, continued, priorContinued: before.continued, same, identical, repeats };
  });
  results.push({
    code,
    revision: r.revision,
    baseline: old.revision,
    credit: r.credit,
    cap: r.cap,
    reason: r.reason,
    levels,
  });
}
console.table(
  results.map((r) => ({
    game: r.code,
    credits: r.credit,
    steps: r.levels.map((t) => t.actions).join('/'),
    continued: r.levels.reduce((a, t) => a + t.continued, 0),
  })),
);
writeFileSync(file('resultat.json'), JSON.stringify(results, null, 2) + '\n');
