import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';

const root = process.argv[2];
const read = (path) => readFileSync(join(root, path), 'utf8').trim();
const lines = (path) => read(path).split(/\r?\n/).map(JSON.parse);
const ref = '06M/catalogue';
const baseline = readdirSync(join(root, ref))
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => lines(ref + '/' + f + '/strict.jsonl'));
const csv = readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const command = ([id, p]) => (id === 6 ? 'ACTION6:' + p.x + ',' + p.y : 'ACTION' + id);
const result = [];
for (const [code, name] of [
  ['GLOB', 'GLOB'],
  ['HOLE', 'hole'],
  ['CATR', 'final-CATR'],
  ['SPOR', 'solo-SPOR'],
]) {
  const b = JSON.parse(read('07H/' + name + '.jsonl'));
  const base = baseline.find((g) => g.code === code);
  assert.equal(
    base.trace,
    csv
      .find((s) => s.startsWith(code + ','))
      .split(',')
      .at(-1),
  );
  const old = code === 'HOLE' ? JSON.parse(read('07G/cut.jsonl')) : base;
  assert.equal(b.reason, 'target_levels_completed');
  assert.equal(b.actions, b.authority);
  assert.deepEqual(b.recoveries, { reset: 0, undo: 0 });
  assert.equal(b.levels, old.levels);
  for (const [i, l] of b.levelStats.entries()) {
    assert.deepEqual(l.budget, old.levelStats[i].budget);
    assert.ok(l.won && l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  }
  const entry = {
    code,
    before: old.levelStats.map((l) => l.actions),
    after: b.levelStats.map((l) => l.actions),
    beforeHash: old.trace,
    afterHash: b.trace,
  };
  result.push(entry);
  if (code === 'HOLE' || code === 'GLOB') {
    assert.equal(old.trace, b.trace);
    if (code === 'HOLE')
      assert.deepEqual(
        JSON.parse(read('07H/hole.jsonl.audit.shared')),
        JSON.parse(read('07G/cut.jsonl.audit.shared')),
      );
    continue;
  }
  const rows = lines('07H/' + name + '.jsonl.audit');
  const pairs = lines('07H/' + name + '.jsonl.audit.pairs');
  // A direct rule with access to the same pairs and the same history.
  // This only compares the point at which to offer a plan, not its outcome.
  entry.direct = pairs.map(({ step, control, source, op, comparison, priority }) => {
    const previous = rows.find((r) => r.at === source);
    const current = rows.find((r) => r.step === step);
    assert.ok(current && previous);
    assert.equal(control.ref, previous.at);
    assert.equal(control.op, previous.op);
    const eligible =
      previous.source.split(':frame:').at(-1) === previous.at.split(':frame:').at(-1) &&
      ![op, comparison.action, 'RESET', 'ACTION7'].includes(previous.op) &&
      !comparison.evidence.includes(previous.at);
    const action = eligible ? current.plan.action : null;
    assert.equal(priority?.action ?? null, action);
    return { step: step + 1, control: previous.op, producer: op, action };
  });
  entry.questions = pairs.map((q) => q.step + 1);
  entry.priority = pairs.filter((q) => q.priority).map((q) => q.step + 1);
  entry.executed = rows.filter((r) => r.trial?.questions).map((r) => r.step);
  if (code === 'CATR') {
    const cut = JSON.parse(read('07H/controlled.jsonl')),
      early = JSON.parse(read('07H/CATR.jsonl'));
    assert.equal(cut.trace, old.trace);
    assert.equal(b.trace, cut.trace);
    assert.deepEqual(entry.priority, []);
    assert.equal(early.reason, 'level_action_budget');
    assert.equal(early.levels, 4);
    assert.deepEqual(early.effects.slice(0, 23), cut.effects.slice(0, 23));
    assert.deepEqual(early.effects.slice(26, 67), cut.effects.slice(26, 67));
    assert.notEqual(command(early.effects[67]), command(cut.effects[67]));
    entry.pairOnly = {
      actions: early.levelStats.map((l) => l.actions),
      credits: early.levels,
      trace: early.trace,
      laterChange: [early.effects[67], cut.effects[67]],
    };
    entry.cut = cut.trace;
  } else {
    if (existsSync(join(root, '07H/final-SPOR.jsonl'))) {
      const timed = JSON.parse(read('07H/final-SPOR.jsonl'));
      assert.equal(timed.reason, 'level_wall_time_budget');
      entry.incomplete = { reason: timed.reason, levels: timed.levels, last: timed.levelStats.at(-1) };
      for (const [i, l] of timed.levelStats.slice(0, -1).entries())
        assert.equal(l.prefixHash, b.levelStats[i].prefixHash);
    }
    const initial = JSON.parse(read('07H/normal.jsonl'));
    assert.equal(initial.trace, base.levelStats[0].prefixHash);
    assert.equal(JSON.parse(read('07H/updated.jsonl')).trace, b.levelStats[0].prefixHash);
  }
  const path = code === 'CATR' ? 'CATR' : name;
  const candidate = JSON.parse(read('07H/' + path + '.jsonl'));
  const recorded = lines('07H/' + path + '.jsonl.audit');
  const diff = candidate.effects.findIndex((e, i) => command(e) !== command(old.effects[i]));
  assert.ok(diff > 0);
  assert.deepEqual(candidate.effects.slice(0, diff), old.effects.slice(0, diff));
  assert.equal(old.effects[diff][2], 0);
  const row = recorded.find((r) => r.step === diff),
    done = recorded.find((r) => r.step === diff + 1);
  assert.equal(row.at, done.source);
  assert.equal(row.opportunity, false);
  assert.deepEqual(done.trial, row.comparison);
  assert.equal(done.op, command(candidate.effects[diff]));
  assert.equal(done.op, done.trial.action);
  assert.notEqual(candidate.effects[diff - 1][7], candidate.effects[diff][7]);
  const { questions, ...prediction } = done.trial;
  // Direct comparator: as soon as the new control has the same measured
  // transition as the sole other control, take the available one-step plan.
  const [first, last] = row.config.factors;
  assert.equal(row.config.factors.length, 2);
  assert.deepEqual(first.values, last.values);
  assert.notDeepEqual(first.site, last.site);
  assert.equal(last.forward, row.at);
  const pair = pairs.find((p) => p.step === diff);
  const control = pair.control;
  assert.equal(control.ref, row.source);
  assert.equal(control.from === control.to, code === 'SPOR');
  assert.deepEqual(prediction.evidence, [
    first.forward,
    last.forward,
    ...(pair.priority ? [control.ref] : []),
  ]);
  assert.deepEqual(pair.comparison.questions, questions);
  assert.deepEqual(pair.comparison.evidence, [first.forward, last.forward]);
  assert.equal(row.plan.action, first.action);
  assert.equal(row.plan.target, row.plan.expected);
  assert.deepEqual({ ...prediction, evidence: pair.comparison.evidence }, row.plan);
  assert.deepEqual(
    questions.map((q) => q.id),
    ['C01', 'C09', 'C24'],
  );
  for (const q of questions) {
    const terms = q.evidence.map((e) => e.terms);
    assert.equal(q.source, row.at);
    assert.deepEqual(expectationFor(q.id, row.at, ...terms), q);
    for (let i = 0; i < terms.length; i++)
      assert.equal(expectationFor(q.id, row.at, ...terms.filter((_, j) => j !== i)), undefined);
  }
  entry.firstComparison = {
    step: diff + 1,
    producer: candidate.effects[diff - 1][7],
    consumer: candidate.effects[diff][7],
    direct: row.plan.action,
    trial: done.trial,
    contradicted: done.config.failures.includes(prediction.from + '/' + prediction.action),
  };
  assert.equal(entry.executed.includes(diff + 1), code === 'SPOR');
}
console.log(JSON.stringify(result, null, 2));
