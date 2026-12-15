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
const base = log('U', '.contact')
  .filter((t) => t.kind === 'decision')
  .at(-1);
const { o, study: m, rows, remaining } = base;
const events = log('U', '');
const prior = events.findIndex((t) => t.ref === o.observation_ref);
assert.equal(prior, 209);
assert.equal(events[prior].strategy, 'calibrate_actor_action');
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
const { stableLandings, routeCost } = await import('../../../../src/sic/motion-passage.ts');
const { tile } = await import('../../../../src/sic/motion-corner.ts');
hook.deregister();
const offer = async (study = structuredClone(m), budget = remaining) => passageMotion(study, o, rows, budget);
const measured = structuredClone(m);
const [first] = await offer(measured);
const plan = measured.passage;
assert.equal(first.passage.handover.length, 1);
assert.equal(plan.directions.length, 4);
const cuts = ['C24', 'C10', 'C21', 'C19'];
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
const bank = nearerBank(model.floor, model.water, model.goals, state.actors);
const admit = (p) => model.gates.every((g) => g.opensWhen(p));
const allowed = stableLandings(model, plan.uncertain);
const solve = async (hold, compare) =>
  findRelayPlan(model, state, {
    objective: {
      accept: bank.accept,
      rank: bank.rank,
      admit: (p) => admit(p) && (!hold || p.actors[active] === state.actors[active]),
      ...(compare ? { allowsStep: allowed } : {}),
    },
    maxNodes: 12000,
    singleStep: true,
    yieldControl: async () => {},
  });
const direct = await solve(false, true);
assert.deepEqual(direct, plan.route);
assert.equal(await solve(true, true), undefined);
const rival = await solve(false, false);
const divergence = rival.findIndex((t) => !allowed(t));
assert.ok(divergence >= 0);
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
let board = await host.dispatch({ type: 'load', code: 'SS15', level: 1 });
for (const { action: a } of events.slice(0, prior))
  board = await host.dispatch({ type: 'action', actionId: a.id, data: a.data });
assert.deepEqual(board.frame, rows);
let current = active,
  extra = 0,
  conflict;
for (const [i, t] of rival.entries()) {
  if (t.actor !== current) {
    current = t.actor;
    extra++;
    const at = t.before.actors[current],
      {
        phase: [x, y],
        pitch: p,
      } = m.shape;
    board = await host.dispatch({
      type: 'action',
      actionId: 6,
      data: { x: x + (at % 64) * p + (p >> 1), y: y + (at >> 6) * p + (p >> 1) },
    });
  }
  const before = board.frame;
  board = await host.dispatch({ type: 'action', actionId: +t.action.slice(6) });
  const seen = readMotion(m, board.frame);
  if (i < divergence) {
    assert.deepEqual(seen.state.actors, t.after.actors);
    assert.deepEqual(seen.state.supports, t.after.supports);
    continue;
  }
  assert.equal(seen, undefined);
  const from = t.before.actors[current],
    target = plan.uncertain.filter((n) => tile(m, before, n).join() === tile(m, board.frame, from).join());
  assert.equal(target.length, 2);
  const changed = target.filter((n) => tile(m, before, n).join() !== tile(m, board.frame, n).join());
  assert.equal(changed.length, 1);
  const to = changed[0];
  const occupant = tile(m, board.frame, to);
  assert.ok(m.shape.mask.filter((k) => occupant[k] === m.inks[current]).length >= m.shape.mask.length - 1);
  conflict = {
    gesture: i + 1 + extra,
    action: t.action,
    from,
    expected: t.after.actors[current],
    observed: to,
    before: [from, to].map((n) => tile(m, before, n)),
    after: [from, to].map((n) => tile(m, board.frame, n)),
  };
  break;
}
const answer = {
  source: o.observation_ref,
  previous: events[prior].action,
  first: first.input,
  substitution: first.passage.handover,
  cuts,
  tests,
  cost,
  directions: plan.directions,
  common: plan.route.map((t) => [t.actor, t.action]),
  direct: direct.map((t) => [t.actor, t.action]),
  fixedHolder: 'no route within 12000 nodes',
  uncertain: plan.uncertain,
  withoutAlternative: { cost: routeCost(rival, active), conflict },
};
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(answer, null, 2) + '\n');
console.log(cost, conflict);
