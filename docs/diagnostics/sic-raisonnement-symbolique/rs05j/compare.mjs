// node compare.mjs <initial evidence dir> <serialization fix evidence dir>
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const base = JSON.parse(fs.readFileSync(new URL('../rs05i/audit.json', import.meta.url)));
const sha = 'ba0edc695b7c63fbe11d11e444f3745e5b0f7651';
assert.equal(base.sha, '16918e2f347e6867402e1969d451fb6fcb2ab640');
// From the same COMB chronological receipt as the full digest in the I audit.
const prefix = '20b99f9a68d710d8c7bc0927b2b8b9eecc20f6b7f05a8047181dfc9e03e09fdc';
const fix = '2f57a87994abf20f276d642d26022843651a803b';
const games = [];
for (const code of ['COMB', 'TEQU', 'RSWP']) {
  const repaired = code === 'TEQU';
  const source = repaired ? fix : sha;
  const dir = path.join(process.argv[repaired ? 3 : 2], 'rs05j-' + code);
  const read = (name) => fs.readFileSync(path.join(dir, name), 'utf8').trim();
  assert.equal(read('source.sha'), source);
  const before = base.report.find((r) => r.code === code);
  function check(off, levels) {
    const r = JSON.parse(read((off || 'strict') + '.jsonl'));
    if (!repaired) assert.equal(r.usage.sic_verify_combined_marks, undefined);
    if (repaired) {
      const initial = path.join(process.argv[2], 'rs05j-' + code);
      assert.equal(fs.readFileSync(path.join(initial, 'source.sha'), 'utf8').trim(), sha);
      const partial = JSON.parse(fs.readFileSync(path.join(initial, (off || 'strict') + '.jsonl')));
      assert.match(partial.message, /requires explicit JSON values/);
      const won = partial.levelStats.filter((l) => l.won);
      assert.deepEqual(
        won.map((l) => l.prefixHash),
        r.levelStats.slice(0, won.length).map((l) => l.prefixHash),
      );
    }
    assert.equal(r.code, code);
    assert.equal(r.mode, 'sic');
    assert.equal(r.off, off);
    assert.equal(r.parallelWorkers, 1);
    assert.equal(r.reason, 'target_levels_completed');
    assert.equal(r.authority, r.actions);
    assert.equal(r.levels, levels);
    assert.equal(r.target, levels);
    assert.equal(r.levelStats.length, levels);
    assert.ok(r.levelStats.every((l, i) => l.won && l.level === i + 1));
    assert.equal(
      r.actions,
      r.levelStats.reduce((n, l) => n + l.actions, 0),
    );
    assert.equal(r.trace, r.levelStats.at(-1).prefixHash);
    if (off) {
      assert.equal(r.trials.length, 0);
      assert.equal(r.returns.length, 0);
      assert.equal(r.trace, levels === 1 ? prefix : before.trace);
    }
    const trials = r.trials.map((t) => {
      const returns = r.returns.filter((a) => a.ref === t.ref);
      assert.equal(returns.length, t.credit ? 0 : 1);
      assert.equal(t.fact.after, t.ref);
      assert.deepEqual(t.relations, ['C08', 'C25', 'C13']);
      assert.deepEqual(
        t.predictions.map((p) => p.outcome),
        ['stable', 'changed'],
      );
      assert.ok(t.predictions.every((p) => p.action === t.action));
      return {
        order: t.order,
        level: t.level,
        from: t.fact.from,
        to: t.fact.to,
        source: t.fact.command,
        original: t.original,
        action: t.action,
        protect: t.protect,
        baseline: t.baseline,
        best: t.best,
        credit: t.credit,
        returned: returns[0]?.actual,
        verdicts: returns[0]?.verdicts,
      };
    });
    return {
      off,
      actions: r.actions,
      levels,
      trace: r.trace,
      perLevel: r.levelStats.map((l) => l.actions),
      ms: r.levelStats.reduce((n, l) => n + l.ms, 0),
      trials,
    };
  }
  const run = check('', before.levels);
  const controls =
    code === 'COMB'
      ? ['C08', 'C25', 'C13'].map((c) => check(c, 1))
      : run.trials.length
        ? [check('all', before.levels)]
        : [];
  if (!run.trials.length) assert.equal(run.trace, before.trace);
  games.push({
    code,
    source,
    before: { trace: before.trace, perLevel: before.perLevel, actions: before.actions },
    run,
    controls,
    saved: before.actions - run.actions,
  });
}
console.log(JSON.stringify({ sha, fix, reference: base.sha, games }, null, 2));
