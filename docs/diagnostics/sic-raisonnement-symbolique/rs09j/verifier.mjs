import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { run, read, save } from '../rs09i/source.mjs';
import { observedCommandKey as key } from '../../../../src/sic/observed-command-frontier.ts';
const archived = read('parcours'),
  h = read('../rs09h/parcours'),
  readJ = (name) => read('../rs09j/' + name);
function collect(dir) {
  const r = run(dir),
    data = JSON.parse(readFileSync(join(dir, 'SS13-active.json')));
  const { phases, impact } = data.relations;
  assert.equal(data.target, 5);
  assert.equal(data.status, 'stopped');
  const prior = archived.commands,
    commands = r.tickets.filter((t) => t.level === 5);
  const trace = r.records.filter((t) => t.kind === 'signal' && t.reason.source === prior[0].ref);
  const last = trace.at(-1).reason;
  for (const { step, actual, proceed } of trace) {
    assert.deepEqual(actual, step.after);
    assert.ok(proceed);
  }
  const actual = r.executed.filter((t) => t.b.levels_completed === 4);
  assert.equal(actual.length, commands.length);
  for (const [i, t] of phases.entries()) {
    const event = actual[i];
    assert.deepEqual(
      [event.b.observation_ref, event.a.observation_ref, key(event.action), event.index],
      [t.at, t.after, t.command, t.index],
    );
    assert.ok(
      t.proof.every((id) => event.refs.includes(id) && r.tickets.findIndex((q) => q.ref === id) >= 0),
    );
  }
  const signal = trace.map((t) => ({
    before: t.before,
    after: t.ref,
    pose: t.actual,
    output: t.output ?? null,
  }));
  return {
    summary: r.summary,
    phases,
    impact,
    signal,
    commands,
    replacements: last.replacements,
    observations: last.observations,
  };
}
function check(t) {
  const { summary, phases, impact, signal, commands, replacements } = t;
  assert.deepEqual([summary.credit, summary.levels.length, summary.workers], [5, 5, 1]);
  const shape = ({ elapsedMs, ...l }) => l;
  assert.deepEqual(summary.levels.map(shape), archived.summary.levels.slice(0, 5).map(shape));
  assert.equal(commands.length, 38);
  assert.equal(phases.length, 38);
  for (const [i, p] of phases.entries()) {
    const c = commands[i],
      prior = archived.commands[i];
    assert.deepEqual(
      [c.ref, c.index, c.action, c.family, c.plan],
      [prior.ref, prior.index, prior.action, prior.family, prior.plan],
    );
    const first = commands[i - c.index];
    const command = key({ action_ref: 'ACTION' + c.action.id, data: c.action.data ?? {} });
    assert.deepEqual(
      [p.level, p.order, p.at, p.source, p.origin, p.index, p.family, p.command],
      [5, 281 + i, c.ref, first.ref, commands[0].ref, c.index, c.family, command],
    );
    if (i < 37) assert.equal(p.after, commands[i + 1].ref);
    assert.equal(p.credit, i === 37);
    assert.equal(p.closed, !commands[i + 1]?.index);
    assert.ok(p.matched && p.index < 16);
  }
  assert.ok(archived.required.every((ref) => phases[0].proof.includes(ref)));
  assert.equal(phases.filter((t) => t.closed).length, 9);
  assert.equal(phases.filter((t) => t.phase === 'selection').length, 3);
  assert.equal(phases.filter((t) => t.phase === 'preparation').length, 30);
  assert.deepEqual(
    phases.filter((t) => t.phase === 'intervention').map((p) => [p.order - 280, p.rules]),
    [
      [2, ['C19', 'C20']],
      [5, ['C13', 'C23']],
      [6, ['C19']],
      [22, ['C28']],
      [38, ['C14']],
    ],
  );
  assert.deepEqual([impact.executed, impact.compared, impact.decisive], [5, 0, 0]);
  assert.ok(impact.counts.C24.proposed > 0 && impact.counts.C24.executed === 0);
  assert.equal(impact.counts.C19.executed, 2);
  for (const [i, t] of replacements.entries()) {
    const at = [2, 6][i],
      phase = phases[at - 1],
      s = signal.find((s) => s.before === phase.at);
    assert.deepEqual(t.receipt, { before: s.before, after: s.after, active: i === 1, maintained: i === 1 });
    assert.equal(s.pose.actors[t.actor], t.from);
    assert.ok(!s.pose.loads.includes(t.from) && s.pose.loads.includes(t.site));
    assert.ok(phases[at].proof.includes(s.after));
    const sample = archived.samples.find((r) => r.at === at);
    assert.deepEqual(s.output, sample.output);
    assert.deepEqual(s.pose, sample.pose);
  }
  assert.notDeepEqual(
    signal.find((t) => t.before === phases[1].at).output,
    signal.find((t) => t.before === phases[4].at).output,
  );
  assert.deepEqual(
    signal.find((t) => t.before === phases[4].at).output,
    signal.find((t) => t.before === phases[5].at).output,
  );
  const replay = readJ('relecture');
  assert.deepEqual([replay.starts, replay.steps.length, replay.revision], [57, 153, h.summary.revision]);
  assert.deepEqual(
    replay.interventions.map((p) => [p.at, p.after]),
    h.receipts.map((r) => [r.before, r.after]),
  );
  assert.equal(replay.steps.filter((t) => t.phase === 'preparation').length, 123);
  assert.equal(replay.steps.filter((t) => t.phase === 'selection').length, 25);
  assert.equal(replay.steps.filter((t) => t.phase === 'intervention').length, 5);
  for (const [i, p] of replay.steps.entries()) {
    assert.equal(p.index, h.commands[i].index);
    assert.equal(p.credit, i === 152);
    assert.equal(
      p.command,
      key({ action_ref: 'ACTION' + h.commands[i].action.id, data: h.commands[i].action.data ?? {} }),
    );
  }
  const trials = readJ('retraits');
  assert.deepEqual(
    trials.map((t) => t.v),
    [0, 1, 2],
  );
  for (const trial of trials) {
    const [base, without, ...others] = trial.choices;
    assert.ok(trial.sameRoute && trial.cost === 38 && trial.choices.every((x) => x.admitted));
    assert.deepEqual(base.action, without.action);
    assert.deepEqual(
      others.map((t) => t.id),
      ['C13', 'C20', 'C23', 'C24'],
    );
    for (const c of others) assert.notDeepEqual(c.action, base.action);
  }
  console.log(
    summary.revision,
    summary.credit,
    summary.levels.map((t) => t.actions),
    phases.length,
    impact.executed,
    replay.steps.length,
    replay.interventions.length,
  );
}
const log = process.argv[2] ? collect(process.argv[2]) : readJ('parcours');
check(log);
if (process.argv[2]) save('../rs09j/parcours', log);
