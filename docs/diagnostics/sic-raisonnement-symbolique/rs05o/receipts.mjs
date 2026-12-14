import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const read = (p) => JSON.parse(readFileSync(p));
const source = process.argv[2],
  stored = source ? null : read(new URL('receipts.json', import.meta.url));
function compact(label, code) {
  const r = read(source + '/' + label + '/' + code + '-observe.json');
  const { levels, revision, credit, reason, trace, tickets } = r;
  const old = read(source + '/../M/complete-complet/' + code + '-observe.json');
  assert.equal(old.cap, r.cap);
  assert.equal(r.cap, 240);
  const prefix = old.levels.slice(0, old.credit);
  for (const [i, l] of prefix.entries())
    for (const field of ['trace', 'tickets', 'actions']) assert.equal(levels[i][field], l[field]);
  const executed = r.experiment.decisions.filter((t) => t.level <= credit);
  for (const [j, d] of executed.entries()) {
    const t = r.maintenance.tickets[j];
    assert.deepEqual([t.level, t.ref, t.i, t.plan, t.action], [d.level, d.ref, d.index, d.plan, d.action]);
    assert.ok(d.digest);
  }
  const episode = r.experiment.reuse.episodes[0];
  if (!episode) assert.equal(trace, old.trace);
  return {
    label,
    code,
    revision,
    credit,
    reason,
    levels,
    trace,
    tickets,
    prior: old.credit,
    sameAsBase: trace === old.trace && tickets === old.tickets,
    episode,
    executed: executed.map(({ ref, action, index, credit }) => [ref, action, index, credit]),
  };
}
const modes = [
  ['direct', 'SS13'],
  ['localA', 'SS13'],
  ['completeA', 'SS13'],
  ['transferA', 'SS15'],
  ['joint', 'SS13'],
  ['joint', 'SS15'],
];
const runs = source ? modes.map((v) => compact(...v)) : stored.runs;
const fixtures = source
  ? ['refusal', 'mirror', 'occlusion'].map((n) => read(source + '/final-' + n + '.json'))
  : stored.fixtures;
for (const r of runs) {
  const { code, episode: e, levels, executed } = r;
  const { DuoPuzzleSession, compileLevel, initialState, stepDetailed } = await import(
    '../../../../experiments/sinking-star-' + code.toLowerCase() + '/src/core.ts'
  );
  const spec = (
    await import('../../../../experiments/sinking-star-' + code.toLowerCase() + '/src/levels.ts')
  )[code + '_LEVELS'];
  const session = new DuoPuzzleSession(spec);
  const hash = createHash('sha256'),
    offset = levels.slice(0, r.prior).reduce((n, l) => n + l.actions, 0);
  let board = session.observe(),
    world,
    state;
  const contacts = [],
    series = [];
  for (const [i, [ref, action, index, credit]] of executed.entries()) {
    const level = board.level;
    assert.ok(ref.endsWith(':frame:' + (await publicFrameHash(board.frame))));
    board = session.action(action.id, action.data);
    assert.equal(credit, board.levelsCompleted === level);
    hash.update(
      JSON.stringify([action, board.frame, board.frames, board.state, board.level, board.levelsCompleted]) +
        '\n',
    );
    if (credit) assert.equal(hash.copy().digest('hex'), levels[level - 1].trace);
    if (!e || level <= r.prior) continue;
    const n = i - offset;
    if (!world) {
      world = compileLevel(spec[level - 1]);
      state = initialState(world);
    }
    const t = e.executed[n];
    assert.equal(ref, t.before);
    assert.equal('ACTION' + action.id, t.action.action_ref);
    assert.ok(t.after.endsWith(':frame:' + (await publicFrameHash(board.frame))));
    assert.equal(t.result, credit ? 'credit' : 'match');
    if (index) {
      assert.equal(index, executed[i - 1][2] + 1);
      series[series.length - 1]++;
    } else series.push(1);
    const response = stepDetailed(world, state, action.id, action.data);
    assert.ok(!response.state.failed);
    for (const phase of response.phases) {
      if (phase.moves.length > 1 || phase.kind === 'gate')
        contacts.push({ n: n + 1, kind: phase.kind, actors: phase.moves.map((m) => m.actor), index });
    }
    state = response.state;
  }
  assert.equal(board.levelsCompleted, r.credit);
  if (e) {
    assert.equal(e.stop, 'credit');
    assert.equal(e.executed.length, executed.length - offset);
    assert.ok(series.every((n) => n > 0 && n <= 16));
    assert.equal(e.at, executed[offset][0]);
    assert.ok(
      e.roles.every((x) =>
        executed.slice(0, offset).some(([ref], i) => x.before === ref && x.after === executed[i + 1]?.[0]),
      ),
    );
    for (const plan of e.plans ?? []) {
      assert.equal(plan.ref, e.executed[plan.start].before);
      assert.ok(plan.count > 0 && plan.count <= 16);
      for (let j = 0; j < plan.count; j++) assert.equal(executed[offset + plan.start + j][2], j);
    }
    if (e.reading) {
      const trial = e.plans.find((p) => p.trial),
        reuse = e.plans.find((p) => p.reuse);
      assert.equal(trial.count, 1);
      assert.equal(trial.start, 89);
      assert.equal(reuse.start, 90);
      assert.equal(e.reading.before, trial.ref);
      assert.equal(e.reading.after, reuse.ref);
      assert.deepEqual(e.reading.remaining, ['joint']);
      assert.ok(reuse.refs.includes(e.reading.before) && reuse.refs.includes(e.reading.after));
      assert.ok(contacts.some((t) => t.kind === 'pull' && t.n === 90 && t.actors.every((k) => k === 'hero')));
      assert.ok(contacts.some((t) => t.kind === 'pull' && t.n === 91 && t.actors.every((k) => k === 'hero')));
      if (r.label === 'joint') {
        assert.equal(e.comparison.preceding, executed[29][0]);
        assert.ok(e.plans[0].refs.includes(executed[29][0]));
      }
    }
    if (code === 'SS15') {
      assert.deepEqual(
        contacts
          .filter((c) => c.kind === 'song')
          .slice(0, 2)
          .map((c) => c.n),
        [2, 3],
      );
      assert.ok(e.roles.some((x) => x.role?.startsWith('carry/actor/')));
      assert.ok(e.roles.some((x) => x.role?.startsWith('carry/load/')));
    }
  }
  if (stored) assert.deepEqual([r.contacts, r.series], [contacts, series]);
  else {
    r.contacts = contacts;
    r.series = series;
  }
}
assert.deepEqual(
  runs.map((r) => r.executed.length),
  [249, 245, 244, 47, 244, 81],
);
assert.equal(runs[2].trace, runs[4].trace);
assert.ok(runs[3].sameAsBase);
assert.deepEqual(
  fixtures.map((f) => f.credit),
  [3, 3, 2],
);
assert.deepEqual(
  fixtures.map((f) => f.reading.remaining),
  [['alone'], ['joint'], ['joint', 'alone']],
);
assert.equal(fixtures[0].offered, 96);
assert.equal(fixtures[2].stop, 'unbound return');
if (stored) console.log('Verified', runs.length, 'native runs and', fixtures.length, 'controlled readings');
else console.log(JSON.stringify({ runs, fixtures }));
