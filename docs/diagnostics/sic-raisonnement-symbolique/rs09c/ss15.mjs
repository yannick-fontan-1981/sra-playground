import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { read } from './replay.mjs';
import { groupFor, pressureAssignments } from '../../../../src/sic/pressure-hypotheses.ts';
const folder = process.argv[2];
const [before] = read('../rs09b/resultat');
const prior = read('../rs09b/passage');
if (folder) {
  const game = JSON.parse(readFileSync(join(folder, 'SS15-active.json')));
  const lines = (file) =>
    readFileSync(join(folder, 'SS15.actions' + file), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  const events = lines(''),
    records = lines('.passage');
  const { code, revision, mode, workers, target, cap, credit, reason, levels, trace, tickets } = game;
  assert.equal(code, 'SS15');
  assert.equal(events.length, 661);
  assert.deepEqual(events, game.audit.events);
  assert.deepEqual([mode, workers, target, cap, credit], ['active', 1, 8, 240, 8]);
  assert.equal(credit, before.credit);
  assert.deepEqual(
    events.map((e) => [e.level, e.action]),
    read('../rs09b/actions'),
  );
  const at = events[551];
  const state = records.find((t) => t.kind === 'decision' && t.o.observation_ref === at.ref).study;
  const plan = state.crossing;
  const group = state.gates.find((g) => g.group?.sites.includes(plan.target)).group;
  assert.deepEqual(
    plan.mandatory,
    group.live.map((r) => r.id),
  );
  assert.deepEqual(plan.held, prior.plan.held);
  assert.equal(plan.target, prior.plan.target);
  assert.ok(['C19', 'C28'].every((id) => at.questions.includes(id)));
  const guards = records.filter((t) => t.kind === 'guard' && t.admitted);
  assert.equal(prior.legs.length, 129);
  for (const [i, leg] of prior.legs.entries()) {
    const event = events[i + 532];
    const found = guards.filter((t) => t.ref === event.ref);
    assert.equal(found.length, 1);
    const g = found[0];
    assert.equal(g.step.input, 'ACTION' + event.action.id);
    assert.deepEqual([event.ref, event.index, event.digest], [leg.ref, leg.index, leg.digest]);
    if (i >= 19) assert.ok(plan.refs.every((s) => g.refs.includes(s)));
    if (!leg.index) assert.deepEqual(g.refs, leg.proofs);
  }
  writeFileSync(
    new URL('ss15.json', import.meta.url),
    JSON.stringify(
      {
        code,
        revision,
        mode,
        workers,
        target,
        cap,
        credit,
        reason,
        levels,
        trace,
        tickets,
        ref: at.ref,
        group,
        guarded: guards.filter((t) => t.ref.includes(':epoch:8:')).length,
      },
      null,
      2,
    ) + '\n',
  );
}
const current = read('ss15');
assert.equal(current.revision, read('active')[0].revision);
assert.equal(current.guarded, 129);
for (const [i, l] of current.levels.entries()) {
  for (const k of ['level', 'actions', 'undo', 'reset', 'won', 'trace', 'tickets'])
    assert.equal(l[k], before.levels[i][k], k);
}
const { group } = current;
function reconsider(samples) {
  const empty = { actors: [], loads: [], supports: [], reflectors: [] };
  const start = groupFor(group.sites, empty, false, samples[0].ref);
  const live = start.live.filter((r) =>
    samples.every((t) => {
      const count = r.sites.filter((s) => t.active.includes(s)).length;
      return count >= r.count === (t.gate === 'open');
    }),
  );
  const result = pressureAssignments({ ...start, live, samples, proofs: samples.map((t) => t.ref) });
  assert.equal(result.status, 'supported');
  return {
    live,
    fixed: result.fixed.map((t) => [group.sites[t.index], t.value]),
    robust: result.possible.filter((t) => !t.counter).map((t) => t.values),
  };
}
const full = reconsider(group.samples);
assert.deepEqual(full.live, group.live);
assert.deepEqual(full.fixed, [[prior.plan.target, 1]]);
assert.deepEqual(full.robust, [[1, 1, 1]]);
const cut = reconsider(group.samples.filter((t) => t.ref !== current.ref));
assert.deepEqual(cut.fixed, []);
console.log(
  current.credit,
  current.levels.map((t) => t.actions),
  full.fixed,
  cut.live.length,
);
