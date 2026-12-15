import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readMotion } from '../../../../src/sic/motion-study.ts';
import { visibleGate } from '../../../../src/sic/motion-transfer.ts';
export const dir = process.argv[2];
export const log = (tag, ext) =>
  readFileSync(join(dir, tag === 'A' ? '09A' : '08' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
export const doc = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
export const save = (n, x) => writeFileSync(new URL(n, import.meta.url), JSON.stringify(x, null, 2) + '\n');
export const events = log('A', ''),
  ledger = log('A', '.passage'),
  level = events.filter((t) => t.level === 7);

const legs = [],
  at = (n) => ledger.find((t) => t.kind === 'effect' && t.b.revision === 410 + n);
assert.equal(level.length, 122);
const plan = at(17).study.assignment;
const { choice, pair } = plan;
assert.equal(choice.source, level[16].ref);
assert.equal(choice.chosen, 'load');
assert.deepEqual(choice.options, [
  { occupant: 'actor', available: 1, cost: 5 },
  { occupant: 'load', available: 2, cost: 23 },
]);
const refs = [
  level[16].ref,
  ...at(16).study.mirrorProof.refs,
  ...at(16).study.surfaceReading.refs,
  ...at(16).study.proofs.flat(),
  ...at(16).study.directions,
];
const doors = (study, rows) =>
  study.gates.map((g) => ({ cell: g.cell, open: visibleGate(study, g, rows) ?? null }));
for (const [i, e] of level.entries()) {
  const n = i + 1,
    effect = at(n),
    guard = ledger.find((t) => t.kind === 'guard' && t.admitted && t.ref === e.ref);
  assert.ok(guard && effect, n);
  assert.equal(e.index, guard.index);
  const { step } = guard;
  assert.equal(step.input, 'ACTION' + e.action.id);
  assert.equal(effect.b.observation_ref, e.ref);
  assert.equal(effect.a.observation_ref, events[411 + i].ref);
  const { study, rows } = effect;
  assert.ok(!study.suspended);
  if (n >= 17)
    assert.ok(
      refs.every((r) => guard.refs.includes(r)),
      n,
    );
  let physical;
  if (n === 122) assert.equal(effect.a.levels_completed, 7);
  else {
    physical = readMotion(study, rows);
    assert.deepEqual(physical.state, study.position.state);
    if (n >= 39) {
      assert.equal(physical.state.seated, pair.seat);
      assert.ok(physical.state.loads.includes(pair.isolated));
      assert.ok(study.gates.find((g) => g.cell === pair.group).group.open);
    }
  }
  if (n === 17) for (const id of ['C24', 'C08', 'C22', 'C07', 'C20']) assert.ok(e.questions.includes(id), id);
  if (n === 39) {
    assert.equal(e.index, 0);
    assert.ok(step.combined);
    assert.ok(e.questions.includes('C21') && e.questions.includes('C13'));
    assert.deepEqual(new Set(step.pressure.joint), new Set([pair.seat, pair.isolated]));
    assert.deepEqual(new Set(step.targets), new Set([pair.release, pair.isolated]));
    assert.equal(study.assignment.projected, effect.a.observation_ref);
    refs.push(e.ref, effect.a.observation_ref);
  }
  if (n === 48) {
    assert.equal(study.assignment.released, effect.a.observation_ref);
    refs.push(e.ref, effect.a.observation_ref);
  }
  legs.push({
    gesture: n,
    ref: e.ref,
    after: effect.a.observation_ref,
    index: e.index,
    digest: e.digest,
    action: e.action,
    ...physical?.state,
    ...(n === 122 ? { credit: effect.a.levels_completed } : { doors: doors(study, rows) }),
    ...(e.index ? {} : { proofs: guard.refs, questions: e.questions }),
  });
}
const open = (n, cell) => legs[n - 1].doors.find((g) => g.cell === cell).open;
assert.ok(legs[37].loads.includes(pair.pad) && legs[37].actors.includes(pair.origin));
assert.ok(legs[38].actors.includes(pair.release));
assert.equal(open(38, pair.other), true);
assert.equal(open(39, pair.other), false);
assert.equal(open(38, pair.group), false);
assert.equal(open(39, pair.group), true);
assert.equal(open(39, pair.cell), false);
assert.equal(open(48, pair.cell), true);
const group = at(39).study.gates.find((g) => g.cell === pair.group).group;
assert.equal(group.live.length, 2);
assert.ok(!ledger.some((t) => t.kind === 'guard' && !t.admitted && level.some((e) => e.ref === t.ref)));
save('passage.json', { choice, pair, group, legs });
console.log(legs.filter((t) => !t.index).length, legs.length, legs.filter((t) => t.action.id === 6).length);
