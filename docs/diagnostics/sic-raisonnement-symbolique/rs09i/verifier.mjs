import assert from 'node:assert/strict';
import { read, save, run } from './source.mjs';
import { frameFrom } from '../rs09f/recueillir.mjs';
const frame = read('entree');
function repeated(r) {
  const start = r.actions.findIndex((t) => t.ref === frame.o.observation_ref);
  const samples = r.actions.slice(start, start + r.summary.levels[4].actions);
  const seen = new Map();
  let same = 0,
    restorations = 0,
    matching = 0,
    sameNext = 0;
  for (const [i, t] of samples.entries()) {
    const key = JSON.stringify([t.rows, t.action]),
      k = seen.get(key);
    const restoring = t.plan.strategy === 'restore_reference_for_element_tests';
    if (restoring) restorations++;
    if (k !== undefined) {
      same++;
      if (restoring) {
        matching++;
        if (samples[i + 1] && JSON.stringify(samples[i + 1].rows) === JSON.stringify(samples[k + 1].rows))
          sameNext++;
      }
    }
    seen.set(key, i);
  }
  return { count: samples.length, same, restorations, matching, sameNext };
}
function collect(g, before, current) {
  const begin = 280,
    goal = 5;
  for (const trial of [before, current]) {
    assert.deepEqual(frameFrom(trial, 5), frame);
    assert.deepEqual(trial.tickets.slice(0, begin), g.tickets.slice(0, begin));
    assert.equal(trial.summary.levels[3].trace, g.summary.levels[3].trace);
  }
  const issue = before.records.find((t) => t.kind === 'mismatch');
  const firstChanged = before.tickets.findIndex((t, i) => i >= begin && current.tickets[i]?.ref !== t.ref);
  const pixel = issue.observed.supports.find((x) => !issue.expected.supports.includes(x));
  const tile = (run, i, c) => {
    const {
      pitch,
      phase: [u, v],
    } = frame.shape;
    const x = u + pitch * (c % 64),
      y = v + pitch * (c >> 6);
    return run.actions[begin + i].rows.slice(y, y + pitch).flatMap((r) => r.slice(x, x + pitch));
  };
  const overlay = [18, 19].map((i) => tile(current, i, pixel));
  const glyph = tile(before, 20, pixel);
  assert.deepEqual(overlay[0], glyph);
  assert.ok(
    overlay[1].every((ink, i) =>
      frame.shape.mask.includes(i)
        ? frame.o.palette[ink] === frame.transfer.projectionColor
        : ink === glyph[i],
    ),
  );
  const incident = {
    ref: issue.ref,
    expected: issue.expected,
    observed: issue.observed,
    pixel,
    overlay,
    reappears: glyph,
    firstChanged: firstChanged - begin + 1,
  };
  const commands = current.tickets.filter((t) => t.level === goal);
  const trace = current.records.filter(
    (t) => t.kind === 'signal' && t.reason.source === frame.o.observation_ref,
  );
  const records = current.records.filter(
    (t) => t.kind === 'reason' && t.reason.source === frame.o.observation_ref,
  );
  const first = records[0].reason;
  const required = [
    ...new Set([
      first.source,
      frame.transfer.verifiedRoster.observation,
      ...frame.transfer.motionRoles.directions,
      ...frame.transfer.motionRoles.members.flatMap((t) => t.proofs),
    ]),
  ];
  const decisions = records.map((t) => {
    const index = commands.findIndex((c) => c.ref === t.ref);
    assert.ok(index >= 0 && commands[index].index === 0);
    let n = 1;
    while (commands[index + n]?.index === n) n++;
    return {
      start: index + 1,
      count: n,
      ref: t.ref,
      evidence: current.actions[begin + index].refs,
      issued: commands[index].action,
    };
  });
  const samples = trace.map((t) => {
    const at = commands.findIndex((c) => c.ref === t.before) + 1;
    assert.ok(at > 0);
    assert.deepEqual(t.step.after, t.actual);
    assert.equal(t.proceed, true);
    assert.equal(t.step.action, 'ACTION' + commands[at - 1].action.id);
    if (commands[at]) assert.equal(t.ref, commands[at].ref);
    return {
      at,
      before: t.before,
      after: t.ref,
      pose: t.actual,
      output: t.output,
      marks: t.marks,
      remaining: t.reason.remainingTables,
    };
  });
  const last = trace.at(-1).reason;
  return {
    reference: g.summary,
    early: before.summary,
    summary: current.summary,
    repetitions: [g, before, current].map(repeated),
    incident,
    first,
    required,
    commands,
    decisions,
    samples,
    last,
  };
}
function verify(t) {
  const { reference, summary, repetitions, incident, first, required, commands, decisions, samples, last } =
    t;
  assert.deepEqual([reference.credit, reference.levels[4].actions], [4, 240]);
  assert.equal(
    summary.levels.slice(0, 4).reduce((n, t) => n + t.actions + t.undo + t.reset, 0),
    280,
  );
  assert.ok(summary.credit >= 5);
  assert.equal(summary.levels[4].won, true);
  assert.equal(commands.length, 38);
  assert.deepEqual(first.rules, ['C24', 'C20', 'C23', 'C13']);
  assert.equal(first.remainingTables, 8);
  assert.equal(last.remainingTables, 4);
  assert.deepEqual(last.revision.remaining, ['joint']);
  assert.equal(last.changed, commands[5].ref);
  assert.equal(last.held, commands[6].ref);
  assert.equal(last.transferred, commands[22].ref);
  assert.deepEqual(
    last.crossings.map((x) => x.ref),
    [commands[31].ref, commands[32].ref],
  );
  assert.deepEqual(repetitions[0], { count: 240, same: 73, restorations: 78, matching: 68, sameNext: 66 });
  assert.equal(repetitions.at(-1).restorations, 0);
  assert.equal(incident.ref, commands[19].ref);
  const actual = samples.find((r) => r.at === 19);
  assert.deepEqual(actual.pose, incident.expected);
  assert.deepEqual(incident.expected.supports, []);
  assert.ok(required.every((ref) => decisions[0].evidence.includes(ref)));
  assert.ok(decisions.find((d) => d.start === 7).evidence.includes(last.changed));
  assert.ok(decisions.find((d) => d.start === 23).evidence.includes(last.held));
  assert.deepEqual(
    commands.filter((t) => t.index === 0).map((t) => t.ref),
    decisions.map((t) => t.ref),
  );
  assert.equal(
    decisions.reduce((n, r) => n + r.count, 0),
    commands.length,
  );
  assert.ok(decisions.every((d) => d.count >= 1 && d.count <= 16));
  const probes = read('retraits');
  for (const id of [0, 1, 2]) {
    const cases = probes.filter((r) => r.v === id);
    assert.equal(cases.length, 5);
    assert.equal(cases[0].action.action_ref, 'ACTION6');
    assert.ok(cases.every((r) => r.legal && r.ref === cases[0].ref));
    assert.ok(cases.slice(1).every((r) => r.action.action_ref !== cases[0].action.action_ref));
    assert.deepEqual(
      cases
        .slice(1)
        .map((r) => r.rule)
        .sort(),
      [...first.rules].sort(),
    );
  }
  const checks = read('variantes');
  assert.equal(checks.withheld.length, 14);
  for (const trial of read('transferts')) {
    assert.deepEqual([trial.n, trial.credit], [38, 1]);
    assert.ok(trial.steps.every((x) => x.admitted && (x.matched || x.n === 38)));
    assert.deepEqual(
      trial.steps.map((x) => x.id),
      commands.map((c) => c.action.id),
    );
  }
  console.log(
    summary.revision,
    summary.credit,
    summary.levels.map((x) => x.actions),
    decisions.map((d) => d.count),
    repetitions,
  );
}
const data = process.argv[2] ? collect(...process.argv.slice(2).map(run)) : read('parcours');
verify(data);
if (process.argv[2]) save('parcours', data);
