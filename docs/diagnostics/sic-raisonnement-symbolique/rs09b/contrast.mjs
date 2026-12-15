import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, '09' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);

const records = log('B', '.passage'),
  prior = log('A', ''),
  events = log('B', '');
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

const edge = effect(532),
  memory = preserveMotion(edge.study, edge.b, edge.a);
const scene = decode(edge.rows, edge.study.shape, {
  plates: [],
  supports: {},
  gates: {},
  goals: [],
  switches: {},
});
const transfer = (mem) => transferMotion(mem, scene, edge.study.shape, edge.a);
const m = transfer(memory);
const at = (n) => effect(532 + n);
const issue = (study, n) => engine.nextMotion(study, at(n).b, at(n - 1).rows, 241 - n);
const priorTrial = transfer({ ...memory, subjects: undefined });
const firstWithout = await issue(priorTrial, 1);
assert.equal(firstWithout[0].input, 'ACTION3');
assert.equal(prior[532].action.id, 6);
assert.equal(events[532].action.id, 1);
assert.deepEqual(
  m.position,
  records.find((t) => t.kind === 'decision' && t.o.observation_ref === edge.a.observation_ref).study.position,
);
const removed = [];
for (const k of ['joint', 'exchange', 'disappearance']) {
  const subjects = { ...memory.subjects, proofs: memory.subjects.proofs.filter((p) => p.kind !== k) };
  assert.equal(transfer({ ...memory, subjects }), undefined);
  removed.push({ role: k, transfer: false });
}
let decisions = 0;
for (let n = 1; n <= 129; ) {
  if (n === 20) {
    for (const id of ['C19', 'C28']) {
      const trial = structuredClone(m);
      cut = id;
      const counter = await issue(trial, n);
      cut = undefined;
      assert.equal(trial.crossing, undefined);
      removed.push({ id, without: counter?.[0]?.input ?? null, with: guard(552).step.input });
    }
  }
  const seq = await issue(m, n);
  assert.ok(seq?.length, n);
  retainNativeJson(seq);
  decisions++;
  for (const [k, s] of seq.entries()) {
    const { a, b, rows } = at(n),
      g = guard(532 + n);
    assert.equal(g.index, k, n);
    assert.deepEqual(s, g.step, n);
    assert.ok(engine.admitMotion(m, s, at(n - 1).rows), n);
    assert.ok(engine.checkMotion(m, s, rows, n === 129).matched, n);
    if (n < 129) {
      engine.recordMotion(m, s, b, a, rows);
      assert.ok(!m.suspended, n);
      assert.deepEqual(m.position, at(n).study.position, n);
    }
    ++n;
  }
}
const result = {
  commands: 129,
  decisions,
  first: { before: prior[532].action.id, withoutRole: firstWithout[0].input, with: events[532].action.id },
  removed,
};
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
console.log(result);
