import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readMotion } from '../../../../src/sic/motion-study.ts';
import { visibleGate } from '../../../../src/sic/motion-transfer.ts';
export const dir = process.argv[2];
export const log = (tag, ext) =>
  readFileSync(join(dir, '09' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
export const doc = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
export const save = (n, x) => writeFileSync(new URL(n, import.meta.url), JSON.stringify(x, null, 2) + '\n');
export const events = log('B', ''),
  ledger = log('B', '.passage'),
  level = events.filter((t) => t.level === 8);

const legs = [],
  at = (n) => ledger.find((t) => t.kind === 'effect' && t.b.revision === 532 + n);
assert.equal(level.length, 129);
const initial = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === level[0].ref).study;
const plan = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === level[19].ref).study
  .crossing;
assert.ok(plan);
assert.equal(plan.target, 270);
assert.deepEqual(plan.held, [451, 455]);
assert.deepEqual(plan.costs, [10, 65, 19, 16]);
assert.equal(plan.mandatory.length, 4);
const { rebound, overlays } = initial;
assert.equal(rebound.refs.length, 6);
assert.ok(rebound.refs.every((r) => r.includes(':epoch:4:')));
assert.deepEqual(initial.position.state.loads, [966, 1037]);
assert.deepEqual(initial.position.state.subjects, [195, 199]);
assert.deepEqual(initial.position.state.supports, [905]);
assert.equal(at(19).study.gates.find((g) => g.cell === 208).group.live.length, 1);
assert.ok(at(19).study.gates.find((g) => g.cell === 208).group.live[0].inverse);
const refs = [
  ...rebound.refs,
  ...initial.surfaceReading.refs,
  ...initial.proofs.flat(),
  ...initial.directions,
];
const changes = [];
for (const [i, e] of level.entries()) {
  const gesture = i + 1,
    effect = at(gesture);
  const guard = ledger.find((t) => t.kind === 'guard' && t.admitted && t.ref === e.ref);
  assert.ok(guard && effect, gesture);
  assert.equal(e.index, guard.index);
  assert.equal('ACTION' + e.action.id, guard.step.input);
  assert.ok(
    refs.every((r) => guard.refs.includes(r)),
    gesture,
  );
  if (gesture >= 20)
    assert.ok(
      plan.refs.every((r) => guard.refs.includes(r)),
      gesture,
    );
  const { study, rows } = effect;
  assert.ok(!study.suspended);
  let physical;
  if (gesture < 129) {
    assert.equal(effect.a.observation_ref, level[i + 1].ref);
    physical = readMotion(study, rows);
    assert.deepEqual(physical.state, study.position.state);
  } else assert.equal(effect.a.levels_completed, 8);
  if (gesture === 20) for (const id of ['C28', 'C19']) assert.ok(e.questions.includes(id), id);
  if (guard.step.tracked?.kind) changes.push([gesture, guard.step.tracked.kind]);
  legs.push({
    gesture,
    ref: e.ref,
    index: e.index,
    after: effect.a.observation_ref,
    digest: e.digest,
    action: e.action,
    ...physical?.state,
    ...(physical
      ? {
          doors: study.gates.map((g) => ({
            cell: g.cell,
            open: visibleGate(study, g, rows) ?? null,
            live: g.group?.live.length,
          })),
        }
      : { credit: effect.a.levels_completed }),
    ...(e.index ? {} : { proofs: guard.refs, questions: e.questions }),
  });
}
assert.deepEqual(legs[1].subjects, [197, 199]);
assert.deepEqual(legs[28].subjects, [451, 455]);
assert.ok(legs.slice(28, -1).every((t) => t.subjects.join() === '451,455'));
assert.ok(legs[93].actors.every((n) => n % 64 >= 11));
assert.ok(legs[112].loads.includes(270));
assert.ok(legs[112].doors.find((g) => g.cell === 207).open);
const channel = legs
  .filter((t) => t.supports?.some((n) => overlays.channel.includes(n)))
  .map((t) => t.gesture);
assert.ok(channel.length);
const choices = legs.filter((t) => !t.index).length;
save('passage.json', {
  choices,
  overlays,
  rebound,
  channel,
  changes,
  plan: { ...plan, route: undefined },
  legs,
});
console.log(choices, legs.length, legs.filter((t) => t.action.id === 6).length, channel, changes.length);
