import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const log = (tag, ext) =>
  readFileSync(join(dir, tag === 'A' ? '09A' : '08' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);

const records = log('A', '.passage'),
  prior = log('Z', ''),
  events = log('A', '');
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

const edge = effect(410);
const memory = preserveMotion(edge.study, edge.b, edge.a);
const scene = decode(edge.rows, edge.study.shape, {
  plates: [],
  supports: {},
  gates: {},
  goals: [],
  switches: {},
});
const m = transferMotion(memory, scene, edge.study.shape, edge.a);
assert.deepEqual(m.mirrorProof, effect(411).study.mirrorProof);
let count = 0;
const at = (n) => effect(410 + n);
const contrast = [];
const issue = (study, n) => engine.nextMotion(study, at(n).b, at(n - 1).rows, 241 - n);
async function removed(reader, id) {
  const t = structuredClone(reader);
  if (id === 'mirror') delete t.mirrorProof;
  else cut = id;
  let next = 17;
  while (next <= 21) {
    const seq = await issue(t, next);
    assert.ok(seq?.length);
    assert.equal(t.assignment, undefined);
    for (const s of seq) {
      if (next === 21) {
        assert.equal(s.input, 'ACTION' + prior[430].action.id);
        assert.notEqual(s.input, 'ACTION' + events[430].action.id);
        contrast.push({ id, changed: next, without: s.input, with: 'ACTION' + events[430].action.id });
        cut = undefined;
        return;
      }
      const { a, b, rows } = at(next);
      assert.equal(s.input, guard(410 + next).step.input);
      engine.recordMotion(t, s, b, a, rows);
      assert.ok(!t.suspended);
      next++;
    }
  }
}
for (let n = 1; n <= 122; ) {
  if (n === 17) for (const id of ['mirror', 'C24', 'C08', 'C22', 'C07', 'C20']) await removed(m, id);
  if (n === 39) {
    for (const id of ['C21', 'C13']) {
      cut = id;
      assert.equal(await issue(structuredClone(m), n), undefined);
      cut = undefined;
      contrast.push({ id, changed: n, without: null, with: guard(449).step.input });
    }
    const missing = structuredClone(at(38).rows);
    const {
        pitch,
        phase: [x, y],
      } = m.shape,
      seat = m.assignment.pair.seat;
    const paint = (rows, site, pixels) =>
      pixels.forEach(
        (v, i) =>
          (rows[y + (site >> 6) * pitch + Math.floor(i / pitch)][x + (site % 64) * pitch + (i % pitch)] = v),
      );
    paint(missing, m.assignment.pair.release, Array(pitch ** 2).fill(m.shape.floor));
    assert.equal(await engine.nextMotion(structuredClone(m), at(39).b, missing, 202), undefined);
    const wrong = structuredClone(at(39).rows);
    paint(wrong, seat, Array(pitch ** 2).fill(m.shape.floor));
    const trial = structuredClone(m),
      s = guard(449).step;
    assert.equal(engine.checkMotion(trial, s, wrong, false).matched, false);
    engine.recordMotion(trial, s, at(39).b, at(39).a, wrong);
    assert.ok(trial.suspended);
    assert.deepEqual(trial.proofs, m.proofs);
    assert.equal(trial.assignment.projected, undefined);
  }
  const seq = await issue(m, n);
  assert.ok(seq?.length, n);
  retainNativeJson(seq);
  count++;
  for (const [k, s] of seq.entries()) {
    const { a, b, rows } = at(n),
      g = guard(410 + n);
    assert.equal(g.index, k, n);
    assert.deepEqual(s, g.step, n);
    assert.ok(engine.admitMotion(m, s, at(n - 1).rows), n);
    assert.ok(engine.checkMotion(m, s, rows, n === 122).matched, n);
    if (n < 122) {
      engine.recordMotion(m, s, b, a, rows);
      assert.ok(!m.suspended, n);
      assert.deepEqual(m.position, at(n).study.position, n);
    }
    ++n;
  }
}
const result = {
  reproduced: { commands: 122, decisions: count },
  contrast,
  occluded: 'withheld',
  missingMirror: 'stopped',
  choice: m.assignment.choice,
};
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
console.log(count, contrast.length);
