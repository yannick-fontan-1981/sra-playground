import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
const root = process.argv[2],
  base = join(root, '06M/catalogue');
const read = (p) => readFileSync(p, 'utf8').trim(),
  lines = (p) => read(p).split(/\r?\n/).map(JSON.parse);
const reference = JSON.parse(read(new URL('../rs06m/resultats.json', import.meta.url)));
const refs = readdirSync(base)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(read(join(base, f, 'source.sha')), reference.sha);
    return lines(join(base, f, 'strict.jsonl'));
  });
const ref = refs.find((r) => r.code === 'KEYD'),
  step = (s) => Number(s.split(':revision:')[1].split(':')[0]);
const file = (name) => join(root, '08C', 'KEYD-' + name + '.jsonl');
const old = JSON.parse(read(new URL('../rs08b/resultat.json', import.meta.url))).find(
  (x) => x.game === 'KEYD',
);
const result = [];
for (const name of ['full', 'shared']) {
  const r = JSON.parse(read(file(name)));
  const levels = name === 'full' ? 6 : 3;
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.levels, levels);
  assert.equal(r.levelStats.length, levels);
  assert.equal(r.authority, r.actions);
  assert.equal(r.trace, ref.levelStats[levels - 1].prefixHash);
  assert.deepEqual(r.recoveries, ref.recoveries);
  assert.deepEqual(
    r.effects.map((e) => e.slice(0, 6)),
    ref.effects.slice(0, r.actions).map((e) => e.slice(0, 6)),
  );
  assert.ok(
    r.levelStats.every(
      (l, i) =>
        l.won &&
        l.activeMs <= l.budget.activeTimeMs &&
        l.prefixHash === ref.levelStats[i].prefixHash &&
        l.actions === ref.levelStats[i].actions &&
        l.budget.actions === ref.levelStats[i].budget.actions &&
        l.budget.activeTimeMs === ref.levelStats[i].budget.activeTimeMs,
    ),
  );
  const readers = r.effects.flatMap((e, i) => (e[7] !== ref.effects[i][7] ? [i + 1] : []));
  const journal = lines(file(name) + '.audit');
  const crossings = journal.filter((e) => e.kind === 'unlock');
  for (const e of crossings) {
    const q = e.access.find((q) => q.id === 'C26');
    assert.ok(q && q.status === 'possible' && q.source === e.source && q.probe[1] === e.issued);
    assert.deepEqual(q.forecasts, [
      ['praticable', 'gate/' + e.to],
      ['impraticable', 'gate/' + e.to],
    ]);
    assert.deepEqual([...expectedCoherences(e.source, q.evidence, 'C26')], [q]);
    assert.notEqual(e.from, e.to);
  }
  const summary = {
    name,
    levels,
    actions: r.actions,
    trace: r.trace,
    readers,
    proposalEvidenceChanges: r.effects.flatMap((e, i) =>
      e[9] === ref.effects[i][9] ? [] : [{ at: i + 1, before: ref.effects[i][9], after: e[9] }],
    ),
    openings: crossings.map((e) => step(e.source)),
    series: r.series,
    stats: r.levelStats.map((l, i) => ({
      level: l.level,
      actions: l.actions,
      ms: l.activeMs,
      budget: l.budget,
      previous: ref.levelStats[i].costs.resume.count,
      resume: l.costs.resume.count,
    })),
  };
  if (name === 'shared') {
    assert.deepEqual(readers, [old.at]);
    assert.equal(r.effects[old.at - 1][7], old.reader);
    const trace = lines(join(root, '08C/KEYD-shared.audit'));
    assert.deepEqual(
      trace.filter((x) => x.effect).map((x) => x.effect),
      r.effects,
    );
    assert.deepEqual(
      trace.filter((x) => x.cut).map((x) => x.cut),
      r.experiment.cuts,
    );
    assert.deepEqual(r.experiment.cuts, [{ source: old.source, c: 'ACTION1', p: 'gate/7' }]);
    const passed = journal.filter((e) => e.handoff);
    assert.equal(passed.length, 1);
    const [p] = passed,
      after = journal.find((e) => e.source === p.after);
    assert.equal(p.source, old.source);
    assert.equal(p.after, old.stale[1].source);
    assert.equal(p.energy, old.stale[1].reserve);
    assert.equal(after.from, p.to);
    assert.equal(after.issued, p.route);
    assert.ok([p.source, p.after].every((ref) => after.evidence.includes(ref)));
    const view = trace.find((x) => x.source === p.after);
    assert.ok(view.actor && view.reserve === view.expectedEnergy && view.at === p.to);
    summary.handoff = p;
  } else {
    assert.deepEqual(readers, []);
    assert.deepEqual(
      r.effects.map((e) => e.slice(0, 9)),
      ref.effects.map((e) => e.slice(0, 9)),
    );
    assert.ok(r.resumes < ref.resumes);
    assert.equal(crossings.length, 11);
    assert.deepEqual(
      summary.proposalEvidenceChanges.map((c) => c.at),
      [42, 72, 98],
    );
    assert.deepEqual(
      journal.filter((x) => x.effect).map((x) => x.effect),
      r.effects,
    );
    assert.equal(
      journal.some((e) => e.handoff),
      false,
    );
    assert.ok(summary.openings.includes(old.at));
  }
  result.push(summary);
}
console.log(JSON.stringify(result, null, 2));
