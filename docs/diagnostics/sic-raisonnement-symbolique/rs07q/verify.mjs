import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { commonGoal, goalCoverage, recurrentIntervals } from '../../../../src/sic/composed-questions.ts';
const [archive, dir] = process.argv.slice(2);
const read = (d, f) => JSON.parse(readFileSync(join(d, f + '.jsonl')));
const ref = read(archive, 'SMLP'),
  run = read(dir, 'none'),
  cut = read(dir, 'parts'),
  rhythm = read(dir, 'rhythm');
const step = (e) => Number(e.source.split(':revision:')[1].split(':')[0]);
const events = run.experiment.composed;
const old = (parts, joint) =>
  parts.every((p) => p.variable && p.contributor) &&
  ['C14', 'C07', 'C23'].every((id) => joint.some((q) => q.id === id));
const all = (c) => c.common && c.variable && c.complementary;
let cases = 0,
  overclaims = 0;
const launches = [],
  intervals = [];
for (const e of events) {
  const goal = 'receiver/' + e.receiver.join(','),
    criteria = e.parts.map((p) => p.criterion);
  const joint = commonGoal(e.source, goal, e.parts);
  assert.deepEqual(joint, e.questions);
  const coverage = (qs) => goalCoverage(e.source, goal, criteria, qs);
  assert.equal(all(coverage(joint)), old(e.parts, joint));
  if (e.ready) {
    for (const criterion of criteria)
      for (const [role, name] of [
        ['critère', 'common'],
        ['variable', 'variable'],
        ['offre', 'complementary'],
      ]) {
        const filtered = joint.filter(
          (q) => !q.evidence.some((f) => f.terms[0] === role && f.terms.at(-1) === criterion),
        );
        const status = coverage(filtered);
        assert.equal(status[name], false);
        assert.equal(all(status), false);
        for (const k of ['common', 'variable', 'complementary'])
          if (k !== name) assert.equal(status[k], true);
        if (old(e.parts, filtered)) overclaims++;
        cases++;
      }
  }
  if (e.action.action_ref === 'ACTION5')
    launches.push({ step: step(e), actors: criteria.length, stage: e.stage, won: e.credit });
  if (!e.timing) continue;
  const { paths, pitch } = e.timing;
  const measure = (p) => recurrentIntervals(e.after, new Map(p), pitch, e.receiver);
  const seen = measure(paths);
  assert.equal(seen.baseline, 3);
  assert.equal(e.timing.old, seen.baseline);
  // Different durations at every step on a track leave no two independent witnesses.
  const varied = paths.map(([id, [track, times]]) => [id, [track, times.map((_, i) => (i * (i + 1)) / 2)]]);
  assert.equal(measure(varied).baseline, undefined);
  intervals.push({ step: step(e), observed: seen.baseline, openings: seen.openings.length, varied: null });
}
assert.equal(cases, 45);
assert.equal(overclaims, 39);
assert.equal(events.length, 31);

for (const r of [run, cut, rhythm]) {
  assert.equal(r.authority, r.actions);
  assert.ok(r.levelStats.every((l) => l.actions <= l.budget.actions && l.activeMs <= l.budget.activeTimeMs));
}
assert.deepEqual(run.effects, ref.effects);
for (const r of [run, cut]) {
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.actions, 59);
  assert.equal(r.levels, 6);
  assert.equal(r.trace, ref.trace);
  assert.deepEqual(
    r.levelStats.map((l) => l.prefixHash),
    ref.levelStats.map((l) => l.prefixHash),
  );
  assert.deepEqual(
    r.effects.map((e) => e.slice(0, 6)),
    ref.effects.map((e) => e.slice(0, 6)),
  );
}
const changes = cut.effects.flatMap((e, i) =>
  e[6] === run.effects[i][6] ? [] : [{ step: i + 1, from: run.effects[i][6], to: e[6] }],
);
assert.deepEqual(
  changes.map((c) => c.step),
  [44, 50, 59],
);
assert.deepEqual(
  cut.experiment.cuts.map((c) => [step(c), c.role]),
  [
    [44, 'critère'],
    [50, 'offre'],
    [59, 'variable'],
  ],
);
for (const c of changes) {
  const e = cut.experiment.composed.find((e) => step(e) === c.step);
  assert.ok(e.credit && !e.ready && e.verifyTiming);
  assert.equal(c.from, 'P02');
  assert.equal(c.to, 'P05');
  assert.ok(old(e.parts, e.questions));
  assert.equal(
    all(
      goalCoverage(
        e.source,
        'receiver/' + e.receiver.join(','),
        e.parts.map((p) => p.criterion),
        e.questions,
      ),
    ),
    false,
  );
}
assert.equal(rhythm.reason, 'level_action_budget');
assert.equal(rhythm.levels, 2);
assert.equal(rhythm.actions, 42);
assert.deepEqual(
  rhythm.experiment.cuts.map((c) => [step(c), c.role]),
  [[33, 'succession']],
);
assert.deepEqual(rhythm.effects.slice(0, 32), run.effects.slice(0, 32));
assert.equal(run.effects[32][0], 6);
assert.equal(rhythm.effects[32][0], 5);
assert.equal(rhythm.levelStats[2].actions, rhythm.levelStats[2].budget.actions);
console.log(
  JSON.stringify(
    {
      code: run.code,
      trace: run.trace,
      levels: run.levels,
      actions: run.actions,
      launches,
      cases,
      overclaims,
      changes,
      intervals,
      withdrawal: { at: 33, levels: rhythm.levels, actions: rhythm.actions, reason: rhythm.reason },
    },
    null,
    2,
  ),
);
