import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const base = (p) => new URL(p, import.meta.url);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const games = [],
  root = process.argv[2];
const refs = read(base('../rs08h/resultat.json'));
const controls = read(base('contrast.json'));
for (const g of ['SS15', 'SS13']) {
  const local = (s) => join(root, '08I', g === 'SS13' ? 'covered' : 'start', g + s);
  const load = (s) => readFileSync(local(s), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const r = read(local('-active.json'));
  const old = refs.find((x) => x.code === g);
  const { events } = r.audit;
  const t = load('.actions.transfer');
  assert.equal(r.code, g);
  assert.equal(r.workers, 1);
  assert.equal(r.cap, 240);
  assert.equal(
    r.revision,
    g === 'SS13' ? 'cb4952289d8421c86c47820a3b0ec994590fe329' : 'db50a16672d9505946e9e823885ab969a2d8079f',
  );
  assert.equal(r.mode, 'active');
  assert.equal(r.credit, r.levels.filter((l) => l.won).length);
  assert.equal(r.reason, 'level_action_budget');
  assert.equal(r.levels.at(-1).actions, r.cap);
  assert.deepEqual(events, load('.actions'));
  assert.equal(
    events.length,
    r.levels.reduce((s, l) => s + l.actions, 0),
  );
  for (let i = 0; i < 2; i++) assert.equal(r.levels[i].trace, old.levels[i].trace);
  const levels = r.levels.map((l, i) => {
    const e = events.filter((a) => a.level === l.level);
    assert.equal(e.length, l.actions);
    assert.equal(l.level, i + 1);
    const states = new Set(),
      keys = new Set();
    for (const [i, a] of e.entries()) {
      assert.ok(a.digest && a.index < 16 && a.plan);
      if (a.index) {
        assert.equal(a.plan, e[i - 1].plan);
        assert.equal(a.index, e[i - 1].index + 1);
      }
      const frame = a.ref.split(':frame:')[1];
      states.add(frame);
      keys.add(JSON.stringify([frame, a.action]));
    }
    return {
      ...l,
      states: states.size,
      repeated: e.length - keys.size,
      continued: e.filter((t) => t.index > 0).length,
      maxPrefix: Math.max(...e.map((t) => t.index)) + 1,
    };
  });

  const e = events.filter((a) => a.level === 3);
  const returns = load('.actions.study').filter((a) => a.kind === 'return' && a.prior.includes(':epoch:3:'));
  const guards = t.filter((a) => a.kind === 'guard' && a.source.includes(':epoch:3:'));
  const answers = t.filter(
    (a) => a.kind === 'return' && a.release?.after === a.source && a.release?.before.includes(':epoch:3:'),
  );
  const releases = returns.flatMap((a, i) => {
    if (!a.step.trial) return [];
    assert.equal(e[i].ref, a.step.trial.question.source);
    assert.equal(e[i].index, 0);
    assert.equal(e[i + 1].index, 0);
    assert.ok(e[i].questions.includes('C25'));
    const answer = answers.find((t) => t.source === a.source);
    assert.equal(answer.release.before, a.prior);
    assert.equal(answer.release.outcome, 'désactivation');
    assert.ok(guards[i + 2].refs.includes(a.source));
    assert.equal(guards[i + 2].gates.find((g) => g.control === answer.release.control).closed, a.source);
    return [{ at: i + 1, action: e[i].action, ...answer.release }];
  });
  assert.equal(returns.length, e.length);
  assert.equal(guards.length, e.length);
  assert.ok(e[0].questions.includes('C08'));
  assert.equal(guards[0].gates.length, g === 'SS13' ? 3 : 2);
  assert.equal(guards[0].gates.filter((g) => g.initiallyOpen).length, 1);
  for (const [i, entry] of returns.entries()) {
    assert.equal(entry.prior, e[i].ref);
    assert.equal(entry.source, events[i + levels[0].actions + levels[1].actions + 1].ref);
    assert.equal(entry.step.input, 'ACTION' + e[i].action.id);
    assert.equal(guards[i].source, entry.prior);
    assert.ok(!entry.suspended);
    assert.deepEqual(guards[i].proofs, guards[0].proofs);
  }
  const pilot = read(join(root, g === 'SS15' ? 'V/confirm' : 'Y/complete', g + '-observe.json'));
  const prior = pilot.maintenance.tickets.filter((a) => a.level === 3);
  assert.ok(pilot.levels[2].won);
  assert.equal(prior.length, pilot.levels[2].actions);
  assert.equal(prior[0].ref.split(':frame:')[1], e[0].ref.split(':frame:')[1]);
  const count = (cmds) => ({
    gestures: cmds.length,
    selections: cmds.filter((a) => a.action.id === 6).length,
    projections: cmds.filter((a) => a.action.id === 5).length,
    directions: cmds.filter((a) => a.action.id < 5).length,
  });
  const comparison = controls.find((x) => x.game === g);
  if (releases.length) assert.equal(comparison.source, releases[0].before);
  else assert.equal(comparison, undefined);
  const initial = read(join(root, '08I/start', g + '-active.json'));
  const summary = {
    code: g,
    revision: r.revision,
    credit: r.credit,
    cap: r.cap,
    reason: r.reason,
    levels,
    initialAttempt: {
      revision: initial.revision,
      levels: initial.levels.map((l) => l.actions),
      credit: initial.credit,
    },
    simultaneous: guards[0].gates,
    proofs: guards[0].proofs,
    releases,
    cost: { historical: { ...count(prior), trace: pilot.levels[2].trace }, current: count(e) },
  };
  games.push(summary);
}
const f = base('resultat.json');
if (process.argv.includes('--write')) writeFileSync(f, JSON.stringify(games, null, 2) + '\n');
assert.deepEqual(read(f), games);
for (const x of games)
  console.log(
    x.code,
    x.credit,
    x.levels.map((l) => [l.actions, l.repeated]),
    x.releases.map((a) => a.at),
    x.cost.current,
  );
