import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const input = process.argv[2];
const log = (ext) =>
  readFileSync(join(input, '08U/start/SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
const audit = log('.contact'),
  events = log('').filter((e) => e.level === 4);
let cut;
const hook = registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (url.endsWith('/sic/motion-study.ts'))
      return { ...m, source: String(m.source) + '\nexport {modelFor};' };
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const source = String(m.source),
        marker = 'const facts = relations.map';
      assert.equal(source.split(marker).length, 2);
      return { ...m, source: source.replace(marker, 'if(globalThis.omitted()===id)return; ' + marker) };
    }
    return m;
  },
});
globalThis.omitted = () => cut;
const { modelFor } = await import('../../../../src/sic/motion-study.ts');
const { contactRoute, traceContact } = await import('../../../../src/sic/motion-contact.ts');
const { relaySingleSteps } = await import('../../../../src/sic/observed-relay-plan.ts');
hook.deregister();
const decisions = audit.filter((t) => t.kind === 'decision' && t.sequence?.[0]?.contact);
assert.equal(decisions.length, 2);
const results = [];
for (const { o, rows, study: m, sequence, remaining } of decisions) {
  const ref = o.observation_ref;
  const k = events.findIndex((t) => t.ref === ref);
  assert.ok(k >= 0);
  const model = modelFor(
    m,
    m.candidates.map((t) => t[0]),
  );
  const propose = (study = m, budget = remaining) => contactRoute(study, o, rows, model, budget);
  const { trial, route } = propose();
  assert.deepEqual(trial, sequence[0].contact);
  const { link } = trial;
  const cuts = ['C27', 'C04', 'C01', 'C13', 'C24'];
  for (const id of cuts) {
    cut = id;
    assert.equal(propose(), undefined, id);
  }
  cut = undefined;
  assert.equal(propose(m, route.length - 1), undefined);
  for (const mutate of [
    (x) => (x.corner.observed = ''),
    (x) => (x.corner.source = ''),
    (x) => (x.proofs[x.position.active] = []),
    (x) => x.gates.find((t) => t.cell === trial.gate).group.proofs.pop(),
  ]) {
    const copy = structuredClone(m);
    mutate(copy);
    assert.equal(propose(copy), undefined);
  }
  const legs = [];
  for (const [i, step] of sequence.entries()) {
    const event = events[k + i],
      guard = audit.find((x) => x.kind === 'guard' && x.ref === event.ref && x.admitted && x.index === i);
    assert.ok(guard);
    assert.equal(event.index, i);
    assert.equal(event.plan, events[k].plan);
    assert.equal('ACTION' + event.action.id, step.input);
    assert.equal(guard.step.input, step.input);
    assert.ok(trial.refs.every((t) => guard.refs.includes(t)));
    assert.ok(guard.refs.includes(ref));
    legs.push({
      gesture: k + i + 1,
      ref: event.ref,
      action: event.action,
      index: i,
      digest: event.digest,
      refs: guard.refs,
    });
  }
  // A direct rule with the very same candidate contact and verified actions
  // can walk to it by ordinary transitions, without generating forecasts.
  const { active, state } = m.position;
  const choices = new Map([[state.actors[active], []]]);
  for (const [n, path] of choices) {
    if (n === link.control.cell) break;
    const before = { ...state, actors: state.actors.map((v, i) => (i === active ? n : v)) };
    for (const t of relaySingleSteps({ ...model, trigger: '' }, before)) {
      const a = t.after,
        dest = a.actors[active];
      if (
        t.actor !== active ||
        choices.has(dest) ||
        !m.verified.includes(t.action) ||
        m.plates.includes(dest) ||
        !o.available_action_refs.includes(t.action) ||
        a.actors.some((v, i) => i !== active && v !== state.actors[i]) ||
        ['loads', 'supports', 'reflectors'].some((key) => a[key].join() !== state[key].join())
      )
        continue;
      choices.set(dest, [...path, t.action]);
    }
  }
  const direct = choices.get(link.control.cell);
  assert.deepEqual(
    direct,
    route.map((t) => t.action),
  );
  const result = { gesture: k + 1, trial, cuts, direct, legs };
  if (trial.cost === 1) {
    const effect = audit.find((t) => t.kind === 'effect' && t.b.observation_ref === ref);
    const seen = effect.study.contactResult;
    assert.equal(seen.source, ref);
    assert.equal(seen.after, effect.a.observation_ref);
    assert.equal(seen.outcome, 'translation');
    assert.ok(seen.gateOpened);
    assert.equal(effect.study.position.state.seated, link.gap.cell);
    assert.ok(link.preserved.every((n) => effect.study.position.state.loads.includes(n)));
    const trace = () => traceContact(m, trial, effect.frames, seen.after, effect.rows);
    assert.ok(seen.trace);
    assert.deepEqual(trace(), seen.trace);
    cut = 'C11';
    assert.equal(trace(), undefined);
    cut = undefined;
    assert.equal(traceContact(m, trial, [effect.rows], seen.after, effect.rows), undefined);
    result.response = {
      ...seen,
      frames: effect.frames.length,
      group: effect.study.gates.find((g) => g.cell === trial.gate).group.samples.at(-1),
    };
  }
  results.push(result);
}
console.log(results.map((t) => [t.gesture, t.direct.length, t.legs.length, t.response?.gateOpened]));
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(results, null, 2) + '\n');
