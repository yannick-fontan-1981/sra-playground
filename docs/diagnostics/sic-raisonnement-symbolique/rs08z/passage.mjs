import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readMotion } from '../../../../src/sic/motion-study.ts';
import { visibleGate } from '../../../../src/sic/motion-transfer.ts';
export const dir = process.argv[2];
export const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, tag === 'X' ? 'final' : 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
export const doc = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
export const save = (n, x) => writeFileSync(new URL(n, import.meta.url), JSON.stringify(x, null, 2) + '\n');
export const events = log('Z', ''),
  ledger = log('Z', '.passage'),
  level = events.filter((t) => t.level === 7);

const legs = [];
const effectAt = (n) => ledger.find((t) => t.kind === 'effect' && t.b.revision === n);
const origin = effectAt(356);
const refs = [origin.b.observation_ref, origin.a.observation_ref];
assert.equal(origin.study.surfaceProof.before, refs[0]);
assert.equal(origin.study.surfaceProof.after, refs[1]);
assert.deepEqual(origin.study.position.state.supports, [390]);
const sixth = events.filter((e) => e.level === 6);
assert.equal(sixth.length, 58);
assert.equal(
  ledger.filter((t) => t.kind === 'guard' && !t.admitted && sixth.some((e) => e.ref === t.ref)).length,
  0,
);
const decisions = ledger.filter((t) => t.kind === 'decision' && t.o.level_epoch === 7);
const used = decisions.find((t) => t.o.observation_ref === level[0].ref);
assert.deepEqual(used.study.surfaceReading.refs, refs);
assert.deepEqual(used.study.surfaceReading.pending, [645]);
const retained = [...used.study.proofs.flat(), ...used.study.directions];
for (const [i, event] of level.slice(0, 38).entries()) {
  const gesture = i + 1,
    effect = effectAt(410 + gesture);
  const guard = ledger.find((t) => t.kind === 'guard' && t.ref === event.ref && t.admitted);
  assert.ok(guard && effect && !effect.study.suspended, gesture);
  assert.equal(event.index, guard.index);
  assert.equal('ACTION' + event.action.id, guard.step.input);
  assert.equal(event.ref, effect.b.observation_ref);
  assert.equal(effect.a.observation_ref, events[411 + i].ref);
  assert.ok([...refs, ...retained].every((r) => guard.refs.includes(r)));
  const { study, rows } = effect;
  const physical = readMotion(study, rows);
  assert.deepEqual(physical.state, study.position.state);
  if (gesture === 5) {
    assert.equal(event.index, 0);
    assert.ok(event.questions.includes('C13'));
    assert.deepEqual(
      guard.step.forecasts.map((f) => f.model),
      ['collective', 'stationary'],
    );
    assert.equal(guard.step.surfaceProbe.source, event.ref);
    assert.equal(guard.step.surfaceProbe.from, 645);
    assert.equal(guard.step.surfaceProbe.to, 646);
    assert.deepEqual(study.surfaceReading.pending, []);
    assert.deepEqual(study.surfaceReading.fixed, []);
    refs.push(event.ref, effect.a.observation_ref);
    assert.deepEqual(study.surfaceReading.refs, refs);
  }
  assert.ok(physical.state.supports.includes(gesture < 5 ? 645 : 646));
  if (gesture === 11) assert.equal(physical.state.actors[1], 646);
  legs.push({
    gesture,
    ref: event.ref,
    after: effect.a.observation_ref,
    index: event.index,
    action: event.action,
    digest: event.digest,
    ...physical.state,
    ...(guard.step.surfaceProbe ? { probe: guard.step.surfaceProbe, forecasts: guard.step.forecasts } : {}),
    ...(event.index ? {} : { proofs: guard.refs }),
  });
}
assert.ok(legs[33].loads.length === 1 && legs[34].loads.length === 0);
assert.deepEqual(legs.at(-1).supports, [134, 646]);
const last = effectAt(448).study;
const group = last.gates.find((g) => g.group).group;
assert.equal(group.live.length, 1);
assert.equal(group.open, false);
assert.equal(group.live[0].count, 2);
assert.ok(ledger.some((t) => t.kind === 'handoff' && t.o.revision === 449));
save('passage.json', { refs, legs, group });
console.log('surface', legs.length, legs.filter((t) => !t.index).length, refs.length);
