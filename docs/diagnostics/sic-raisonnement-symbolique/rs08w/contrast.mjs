import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const base = log('V', '.passage').find((t) => t.kind === 'decision' && t.o.revision === 236);
const { o, study: m, rows, remaining } = base;
const events = log('V', '');
const prior = events.findIndex((t) => t.ref === o.observation_ref);
assert.equal(prior, 235);

let cut;
globalThis.omit = () => cut;
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/motion-study.ts')) return { ...mod, source: mod.source + '\nexport {modelFor};' };
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const source = String(mod.source),
        marker = 'const facts = relations.map';
      assert.equal(source.split(marker).length, 2);
      return { ...mod, source: source.replace(marker, 'if(globalThis.omit()===id)return; ' + marker) };
    }
    return mod;
  },
});
const { passageMotion, modelFor, readMotion } = await import('../../../../src/sic/motion-study.ts');
const { findRelayPlan } = await import('../../../../src/sic/observed-relay-plan.ts');
const { nearerBank } = await import('../../../../src/sic/inner-voice-passage.ts');
const { routeCost } = await import('../../../../src/sic/motion-passage.ts');
const { tile } = await import('../../../../src/sic/motion-corner.ts');
const { subjectAccess, singleBridge } = await import('../../../../src/sic/motion-subjects.ts');
const { recordMotion } = await import('../../../../src/sic/motion-study.ts');
hook.deregister();
const offer = async (study = structuredClone(m), budget = remaining) => passageMotion(study, o, rows, budget);
const measured = structuredClone(m);
const [first] = await offer(measured);
const plan = measured.passage;
const cuts = ['C24', 'C10', 'C20', 'C28'];

for (const c of cuts) {
  cut = c;
  assert.equal(await offer(), undefined, c);
}
cut = undefined;
const tests = [];
for (const [i, d] of plan.directions.entries()) {
  const x = structuredClone(m);
  assert.equal(d.evidence, x.directions[i]);
  assert.ok(
    events.some(
      (t, k) => t.ref === d.evidence && t.level === 1 && 'ACTION' + events[k - 1].action.id === d.action,
    ),
  );
  x.directions[i] = '';
  assert.equal(await offer(x), undefined);
  tests.push(d.evidence);
}
for (const g of m.gates) {
  const sample = g.group.samples.at(-1);
  const x = structuredClone(m);
  x.gates.find((t) => t.cell === g.cell).group.proofs.pop();
  assert.equal(await offer(x), undefined);
  tests.push(sample.ref);
}
const { active, state } = m.position;
const cost = routeCost(plan.route, active);
assert.equal(await offer(undefined, cost - 1), undefined);
const model = {
  ...modelFor(
    m,
    m.candidates.map((a) => a[0]),
  ),
  trigger: '',
};

const samples = plan.uncertain.map((cell) => ({ cell, pixels: tile(m, rows, cell) }));
const access = subjectAccess(model, state, o, samples, m.motif, [m.shape.floor, m.shape.backing]);
assert.equal(nearerBank(model.floor, model.water, model.goals, state.actors), undefined);
assert.equal(singleBridge(model, state), undefined);
assert.equal(access.study.target, 1038);
assert.equal(cost, 64);
const solve = (model) =>
  findRelayPlan(model, access.state, {
    objective: {
      accept: access.accept,
      rank: access.rank,
      admit: (p) => model.gates.every((g) => g.opensWhen(p)),
    },
    maxNodes: 25000,
    singleStep: true,
    yieldControl: async () => {},
  });
const direct = await solve(access.extended);
assert.deepEqual(direct, plan.route);
const compact = (route) => route?.map((t) => [t.actor, t.action]);
const variants = {};
for (const flag of ['sinkingSubjects', 'trialSubjectMotion', 'cancelAdjacentSubjects']) {
  const alt = await solve({ ...access.extended, [flag]: false });
  variants[flag] = alt
    ? {
        cost: routeCost(alt, active),
        firstDifferent: alt.findIndex((t, i) => JSON.stringify(t) !== JSON.stringify(direct[i])) + 1,
      }
    : null;
}
console.log(cost, variants);

const journal = log('W', '.passage');
const observed = (gesture) => {
  const k = gesture + 144;
  return {
    d: journal.find((t) => t.kind === 'decision' && t.o.revision === k),
    e: journal.find((t) => t.kind === 'effect' && t.b.revision === k),
  };
};
const experiments = [];
for (const gesture of [96, 99, 134]) {
  const { d, e } = observed(gesture),
    s = d.sequence[0],
    probe = s.passage.probe;
  assert.equal(d.sequence.length, 1);
  cut = 'C13';
  assert.equal(await passageMotion(structuredClone(d.study), d.o, d.rows, d.remaining), undefined);
  cut = 'C11';
  const variant = structuredClone(d.study);
  recordMotion(variant, s, d.o, e.a, e.rows);
  assert.ok(!variant.subjectMemory?.proofs.some((p) => p.before === probe.before));
  cut = undefined;
  const p = e.study.subjectMemory.proofs.at(-1);
  assert.equal(p.before, probe.before);
  assert.equal(p.after, e.a.observation_ref);
  assert.notDeepEqual(probe.prediction, probe.alternative);
  assert.deepEqual(readMotion(e.study, e.rows).state.subjects, probe.prediction);
  experiments.push({ gesture, ...probe, after: p.after });
}
const { d, e } = observed(100),
  hold = structuredClone(d.study),
  s = d.sequence[0];
cut = 'C24';
assert.equal(await passageMotion(structuredClone(d.study), d.o, d.rows, d.remaining), undefined);
cut = undefined;
recordMotion(hold, s, d.o, { ...e.a, observation_ref: 'synthetic:stationary' }, d.rows);
assert.deepEqual(
  hold.subjectMemory.proofs.map((t) => t.kind),
  ['exchange'],
);
assert.deepEqual(hold.directions, d.study.directions);
assert.ok(!hold.passage && hold.suspended);
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: 'SS15', level: 1 });
for (const { action: a } of events.slice(0, 252))
  board = await host.dispatch({ type: 'action', actionId: a.id, data: a.data });
const atRisk = board.frame,
  contacts = [];
for (const id of [1, 2, 4, 5, 3]) {
  const after = await host.dispatch({ type: 'action', actionId: id });
  contacts.push({ id, state: after.state, changed: JSON.stringify(after.frame) !== JSON.stringify(atRisk) });
  if (id !== 3) {
    const undo = await host.dispatch({ type: 'undo' });
    assert.deepEqual(undo.frame, atRisk);
  }
}
assert.deepEqual(
  contacts.filter((t) => t.state === 'GAME_OVER').map((t) => t.id),
  [3],
);
const answer = {
  source: o.observation_ref,
  previous: events[prior].action,
  first: first.input,
  cuts,
  tests,
  cost,
  directions: plan.directions,
  cells: plan.uncertain,
  target: access.study.target,
  common: compact(plan.route),
  direct: compact(direct),
  variants,
  experiments,
  syntheticStationary: hold.subjectMemory,
  contacts,
};
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(answer, null, 2) + '\n');
console.log(
  experiments.map((t) => t.kind),
  contacts,
);
