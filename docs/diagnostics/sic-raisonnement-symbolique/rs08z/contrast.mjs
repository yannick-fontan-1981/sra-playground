import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, tag === 'X' ? 'final' : 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);

const records = log('Z', '.passage'),
  prior = log('Y', ''),
  events = log('Z', '');
let cut;
globalThis.omit = () => cut;
const loader = registerHooks({
  load(url, c, next) {
    const mod = next(url, c);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return { ...mod, source: mod.source + '\nexport {decode};' };
    if (url.endsWith('/sic/motion-study.ts'))
      return { ...mod, source: mod.source + '\nexport {modelFor,issueMotion};' };
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const source = String(mod.source),
        marker = 'const facts = relations.map';
      assert.equal(source.split(marker).length, 2);
      return { ...mod, source: source.replace(marker, 'if(globalThis.omit()===id)return; ' + marker) };
    }
    return mod;
  },
});
const { decode } = await import('../../../../src/sic/observed-actor-composition.ts');
const { preserveMotion, transferMotion } = await import('../../../../src/sic/motion-transfer.ts');
const engine = await import('../../../../src/sic/motion-study.ts');
const { relaySingleSteps } = await import('../../../../src/sic/observed-relay-plan.ts');
const { retainNativeJson } = await import('../../../../src/logos-engine/v6-native-owned.ts');
loader.deregister();

const effect = (n) => records.find((t) => t.kind === 'effect' && t.b.revision === n);
const guard = (n) =>
  records.find((t) => t.kind === 'guard' && t.admitted && t.ref === effect(n).b.observation_ref);
const before = effect(355),
  created = effect(356),
  edge = effect(410);
const learn = () => {
  const m = structuredClone(before.study);
  engine.recordMotion(m, guard(356).step, created.b, created.a, created.rows);
  assert.ok(!m.suspended);
  return m.surfaceProof;
};
const proof = learn();
assert.deepEqual(proof, created.study.surfaceProof);
assert.deepEqual(proof, edge.study.surfaceProof);
cut = 'C11';
assert.equal(learn(), undefined);
cut = undefined;
const memory = preserveMotion(edge.study, edge.b, edge.a);
const scene = decode(edge.rows, edge.study.shape, {
  plates: [],
  supports: {},
  gates: {},
  goals: [],
  switches: {},
});
const restore = (surfaceProof) =>
  transferMotion({ ...memory, surfaceProof }, scene, edge.study.shape, edge.a);
const none = restore(undefined);
assert.ok(none && !none.surfaceReading && !none.water.includes(645));
assert.equal(await engine.nextMotion(none, edge.a, edge.rows, 240), undefined);
cut = 'C24';
assert.equal(restore(proof).surfaceReading, undefined);
cut = undefined;
assert.equal(restore({ ...proof, after: proof.before }).surfaceReading, undefined);
assert.equal(restore({ ...proof, appearance: 'changed' }).surfaceReading, undefined);
const m = restore(proof);
assert.deepEqual(m.surfaceReading.pending, [645]);
let count = 0;
for (let i = 411; i <= 448; ) {
  const { b } = effect(i),
    rows = effect(i - 1).rows;
  const remaining = 651 - i;
  if (i === 415) {
    cut = 'C13';
    assert.equal(await engine.nextMotion(structuredClone(m), b, rows, remaining), undefined);
    cut = undefined;
  }
  const seq = await engine.nextMotion(m, b, rows, remaining);
  assert.ok(seq?.length);
  retainNativeJson(seq);
  count++;
  for (const [k, s] of seq.entries()) {
    const { a, b, rows: after } = effect(i),
      g = guard(i);
    assert.equal(g.index, k);
    assert.deepEqual(s, g.step);
    assert.ok(engine.admitMotion(m, s, effect(i - 1).rows));
    assert.ok(engine.checkMotion(m, s, after, false).matched);
    engine.recordMotion(m, s, b, a, after);
    assert.ok(!m.suspended);
    assert.deepEqual(m.position, effect(i).study.position);
    ++i;
  }
}
assert.equal(await engine.nextMotion(m, effect(448).a, effect(448).rows, 202), undefined);
const test = effect(414).study;
const direct = engine.modelFor(
  test,
  test.candidates.map((r) => r[0]),
);
const probe = guard(415).step;
const project = (model) =>
  relaySingleSteps(model, test.position.state).find(
    (t) => t.actor === probe.actor && t.action === probe.input,
  );
const free = project(direct),
  held = project({ ...direct, fixedSupports: new Set([645]) });
assert.deepEqual(free.after, effect(415).study.position.state);
assert.deepEqual(held.after.supports, [645]);
assert.deepEqual(held.after.actors, free.after.actors);
assert.equal(events[414].action.id, 4);
assert.equal(prior[414].action.id, 2);
const result = {
  proof,
  probe,
  direct: { free, held },
  reproduced: { commands: 38, decisions: count },
  withdrawals: [
    ['C11', 'no proof'],
    ['C24', 'no reuse'],
    ['C13', 'no proposal at 5'],
    ['prior effect', 'no first route'],
  ],
};
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
console.log(result.reproduced);
