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

const records = log('Y', '.passage'),
  prior = log('X', ''),
  events = log('Y', '');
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
const { study: m, b, a, rows: screen } = records.find((t) => t.kind === 'effect' && t.b.revision === 352);
const memory = preserveMotion(m, b, a);
const scene = decode(screen, m.shape, { plates: [], supports: {}, gates: {}, goals: [], switches: {} });
const transfer = (mem = memory) => transferMotion(mem, scene, m.shape, a);
const study = transfer();

assert.deepEqual(
  study.gates.map((g) => g.inverse),
  [true, true],
);
cut = 'C08';
assert.equal(transfer(), undefined);
cut = undefined;
const decisions = records.filter((t) => t.kind === 'decision' && t.o.level_epoch === 6);
const at = (gesture) => decisions.find((t) => t.o.revision === 352 + gesture);
const observed = (gesture) => records.find((t) => t.kind === 'effect' && t.b.revision === 352 + gesture);
assert.deepEqual(study.position, at(1).study.position);
assert.notDeepEqual(events[352].action, prior[352].action);
const removals = [['C08', 1]];
for (const [rule, n] of [
  ['C13', 2],
  ['C13', 3],
  ['C13', 4],
  ['C22', 19],
  ['C24', 19],
  ['C13', 27],
  ['C13', 42],
]) {
  const d = at(n);
  cut = rule;
  const seq = await engine.nextMotion(structuredClone(d.study), d.o, d.rows, d.remaining);
  assert.equal(seq, undefined, rule + '/' + n);
  cut = undefined;
  removals.push([rule, n]);
}
const impulse = at(19),
  s = impulse.study;
const model = engine.modelFor(
  s,
  s.candidates.map((c) => c[0]),
);
const step = impulse.sequence[0];
const move = (variant) =>
  relaySingleSteps(variant, s.position.state).find((t) => t.actor === step.actor && t.action === step.input);
const proposal = move(model);
assert.equal(move({ ...model, transmitToReflector: false }), undefined);
assert.equal(move({ ...model, actorPiston: false }), undefined);
assert.equal(move({ ...model, observedPistons: {} }), undefined);
assert.deepEqual(proposal.after.actors, observed(19).study.position.state.actors);
assert.deepEqual(proposal.after.reflectors, [step.impulse]);
const phase = observed(3).study.phase;
assert.equal(phase.confirmed.length, 1);
const reset = structuredClone(observed(19).rows);
const {
  pitch: p,
  phase: [x, y],
} = s.shape;
const erase = (rows, cell) => {
  for (let i = 0; i < p; i++)
    rows[y + p * (cell >> 6) + i].fill(s.shape.floor, x + p * (cell % 64), x + p * (cell % 64) + p);
};
erase(reset, step.impulse);
assert.equal(engine.checkMotion(s, step, reset, false).matched, false);
const missing = structuredClone(at(4).rows);
erase(missing, at(4).sequence[0].targets[0]);
assert.equal(engine.admitMotion(at(4).study, at(4).sequence[0], missing), false);
const held = structuredClone(at(2).study);
engine.recordMotion(
  held,
  at(2).sequence[0],
  at(2).o,
  { ...observed(2).a, observation_ref: 'synthetic:unchanged' },
  at(2).rows,
);
assert.ok(held.suspended);
assert.deepEqual(held.phase.confirmed, []);
assert.deepEqual(held.directions, study.directions);
assert.deepEqual(held.proofs, study.proofs);
// Run the final reader from the real boundary. No recorded study or route
// is injected between commands. Check every instruction, including switches.
let n = 0;
const batches = [];
while (n < 58) {
  const d = at(n + 1);
  assert.equal(d.o.observation_ref, study.latest);
  const seq = await engine.nextMotion(study, d.o, d.rows, d.remaining);
  assert.deepEqual(retainNativeJson(seq), d.sequence);
  const end = decisions[decisions.indexOf(d) + 1]?.o.revision - 353;
  const executed = Number.isFinite(end) ? end - n : 58 - n;
  assert.ok(executed > 0 && executed <= seq.length);
  if (executed < seq.length) {
    const resume = at(n + 1 + executed);
    assert.equal(resume.o.revision, 400);
    assert.ok(
      records.some(
        (t) =>
          t.kind === 'guard' && t.ref === resume.o.observation_ref && !t.admitted && t.index === executed,
      ),
    );
    assert.deepEqual(seq.slice(executed), resume.sequence);
    assert.equal(engine.admitMotion(d.study, seq[executed], resume.rows), false);
    const fresh = structuredClone(d.study);
    fresh.position.state.actors = resume.study.position.state.actors;
    assert.ok(engine.admitMotion(fresh, seq[executed], resume.rows));
  }
  batches.push({ gesture: n + 1, ref: study.latest, length: seq.length, executed });
  for (const t of seq.slice(0, executed)) {
    const gesture = ++n;
    const effect = observed(gesture);
    const pre = gesture === 1 ? screen : observed(gesture - 1).rows;
    assert.ok(engine.admitMotion(study, t, pre));
    assert.ok(engine.checkMotion(study, t, effect.rows, effect.a.levels_completed === 6).matched);
    if (gesture === 58) break;
    engine.recordMotion(study, t, effect.b, effect.a, effect.rows);
    assert.ok(!study.suspended);
    assert.deepEqual(study.position, effect.study.position);
    assert.deepEqual(study.phase, effect.study.phase);
  }
}
assert.equal(n, 58);
assert.equal(batches.length, decisions.length);
const answer = {
  source: a.observation_ref,
  former: prior[352].action,
  first: events[352].action,
  removals,
  primary: phase.confirmed,
  visibleAfter: phase.mirror.gate.cell,
  pressure: observed(2).study.phase.pending.sample,
  phase,
  impulse: proposal,
  withoutTransmission: 'no transition',
  missingMirror: 'suspended',
  missingContour: 'refused',
  batches,
};
writeFileSync(new URL('contrastes.json', import.meta.url), JSON.stringify(answer, null, 2) + '\n');
console.log(batches.length, n, removals.length);
