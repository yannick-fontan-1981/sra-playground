import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sharedSources } from '../rs06m/sources.mjs';

const [catalogue, withdrawal, out] = process.argv.slice(2);
const read = (path) => readFileSync(path, 'utf8').trim();
const jsonl = (path) => read(path).split(/\r?\n/).map(JSON.parse);
const history = JSON.parse(read(new URL('../rs05j/report.json', import.meta.url))).games;
const archive = readdirSync(catalogue)
  .filter((name) => name.startsWith('rs05b-'))
  .flatMap((name) => {
    const base = join(catalogue, name);
    assert.equal(read(join(base, 'source.sha')), '06eee9b9aede30df9666006a39d6e04581a64dba');
    return jsonl(join(base, 'strict.jsonl'));
  });
const variants = jsonl(withdrawal);
assert.deepEqual(
  variants.map((r) => r.code),
  ['COMB', 'TEQU'],
);
function command([id, xy]) {
  return id === 6 ? 'ACTION6:' + xy.x + ',' + xy.y : 'ACTION' + id;
}
const summary = variants.map((cut) => {
  const { code } = cut;
  const full = archive.find((r) => r.code === code);
  const j = history.find((r) => r.code === code);
  assert.equal(full.trace, j.run.trace);
  assert.equal(cut.trace, j.before.trace);
  assert.equal(cut.actions - full.actions, j.saved);
  for (const r of [full, cut]) {
    assert.equal(r.mode, 'sic');
    assert.equal(r.parallelWorkers, 1);
    assert.equal(r.relations.mode, 'active');
    assert.equal(r.authority, r.actions);
    assert.equal(r.actions, r.effects.length);
    assert.equal(r.experiment.arm, 'complete');
    assert.equal(r.experiment.early, 'complet');
    assert.equal(r.experiment.reuse.policy, 'complete');
    assert.equal(r.viability.removed, false);
    assert.equal(r.levels, 6);
    assert.equal(r.reason, 'target_levels_completed');
    assert.equal(r.recoveries.undo + r.recoveries.reset, 0);
    assert.equal(r.trace, r.levelStats.at(-1).prefixHash);
    assert.ok(
      r.levelStats.every(
        (t, i) =>
          t.level === i + 1 && t.won && t.actions <= t.budget.actions && t.scoredMs <= t.budget.activeTimeMs,
      ),
    );
  }
  const levels = full.levelStats.map((l, i) => {
    const other = cut.levelStats[i];
    assert.deepEqual(l.budget, other.budget);
    return { level: l.level, full: l.actions, cut: other.actions, saved: other.actions - l.actions };
  });
  const sources = sharedSources(full);
  assert.ok(sources.length && sources.every((p) => p.suspended));
  const trials = cut.experiment.withdrawals;
  assert.ok(trials.length > 0);
  assert.equal(new Set(trials.map((x) => x.ref)).size, trials.length);
  assert.equal(cut.relations.receipts.length, 0);
  for (const t of trials) {
    assert.deepEqual(t.active, ['C01', 'C02', 'C08', 'C11', 'C13', 'C24', 'C25']);
    assert.deepEqual(t.kept, ['C01', 'C02']);
    assert.equal(
      t.options.filter((s) => s.cost === Math.min(...t.options.map((x) => x.cost)))[0].action,
      t.action,
    );
  }
  const index = full.effects.findIndex((e, i) => command(e) !== command(cut.effects[i]));
  assert.ok(index > 0);
  assert.deepEqual(
    full.effects.slice(0, index).map((t) => t.slice(0, 6)),
    cut.effects.slice(0, index).map((t) => t.slice(0, 6)),
  );
  const p = full.relations.proofs.find((t) => t.at === trials[0].ref);
  assert.equal(index + 1, p.order);
  assert.equal(p.order, sources[0].order);
  assert.equal(p.command, trials[0].action);
  assert.equal(p.command, command(full.effects[index]));
  assert.equal(trials[0].options.length, 1);
  const pick = (r) => ({
    action: command(r.effects[index]),
    family: r.effects[index][7],
    changed: r.effects[index][2],
  });
  return {
    code,
    levels,
    full: full.actions,
    cut: cut.actions,
    saved: cut.actions - full.actions,
    proposals: { full: sources.length, cut: trials.length },
    first: {
      order: p.order,
      level: p.level,
      source: sources[0].source,
      frame: p.at.split(':frame:').at(-1),
      full: pick(full),
      cut: pick(cut),
    },
    traces: { full: full.trace, cut: cut.trace },
  };
});
console.log(
  summary.map(({ code, saved, first }) => [code, saved, first.order, first.full.action, first.cut.action]),
);
if (out) {
  const result = JSON.stringify(summary, null, 2) + '\n';
  if (existsSync(out)) assert.equal(read(out), result.trim());
  else writeFileSync(out, result, { flag: 'wx' });
}
