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
export const events = log('Y', ''),
  ledger = log('Y', '.passage'),
  level = events.filter((t) => t.level === 6);

import { mirrorVisible } from '../../../../src/sic/motion-phase.ts';
import { tile } from '../../../../src/sic/motion-corner.ts';
import { closesOnPress, confirmRemoteBarrier } from '../../../../src/sic/remote-phase-barrier.ts';
const comparison = doc('contrastes.json');
const first = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === comparison.source);
const m = first.study;
assert.equal(level.length, 58);
const { phase, pressure } = comparison,
  mirror = phase.mirror;
const observed = (n) => ledger.find((t) => t.kind === 'effect' && t.b.observation_ref === level[n - 1].ref);
const legs = [];
const refs = [...m.directions, ...m.proofs.flat()];
const forecasts = [];
let reproduced = 0;
for (const [i, event] of level.entries()) {
  const gesture = i + 1;
  const guard = ledger.find((t) => t.kind === 'guard' && t.ref === event.ref && t.admitted);
  const effect = observed(gesture);
  assert.ok(guard && effect);
  const { study, rows } = effect;
  assert.ok(!study.suspended);
  assert.equal(guard.index, event.index);
  assert.equal('ACTION' + event.action.id, guard.step.input);
  assert.ok(refs.every((r) => guard.refs.includes(r)));
  assert.equal(effect.a.observation_ref, events[352 + gesture].ref);
  const step = guard.step;
  let physical, doors;
  if (gesture === 58) assert.equal(effect.a.levels_completed, 6);
  else {
    physical = readMotion(study, rows);
    assert.deepEqual(physical.state, study.position.state);
    if (study.phase.mirror) {
      assert.ok(mirrorVisible(study, rows, physical.state.reflectors[0], physical.state.actors));
      assert.equal(physical.state.reflectors[0], gesture < 19 ? mirror.pivot : mirror.pivot + mirror.axis);
    }
    doors = study.gates.map((g) => {
      const held = physical.state.loads.includes(g.control) || physical.state.actors.includes(g.control);
      const covered = physical.state.actors.includes(g.cell);
      const open = visibleGate(study, g, rows);
      if (covered) assert.equal(open, undefined);
      else {
        assert.equal(typeof open, 'boolean');
        const direct = open !== held;
        assert.equal(closesOnPress(open, held), direct);
        assert.equal(direct, !!g.inverse);
        reproduced++;
      }
      return { cell: g.cell, control: g.control, held, open: open ?? 'occupied' };
    });
    if (gesture >= 4) assert.ok(physical.state.supports.includes(390));
  }
  if (step.phaseTest || step.impulse || step.targets.length) {
    assert.equal(event.index, 0);
    if (step.targets.length) forecasts.push([gesture, step.targets[0]]);
    if (step.impulse) {
      assert.ok(event.questions.includes('C22'));
      assert.ok(event.questions.includes('C24'));
      assert.equal(step.impulse, mirror.pivot + mirror.axis);
      assert.ok(observed(gesture - 1).study.position.state.actors.includes(mirror.gate.cell));
      assert.ok(physical.state.actors.includes(mirror.pivot));
    }
    refs.push(event.ref, effect.a.observation_ref);
  }
  legs.push({
    gesture,
    ref: event.ref,
    index: event.index,
    action: event.action,
    digest: event.digest,
    actor: step.actor,
    after: effect.a.observation_ref,
    credit: effect.a.levels_completed,
    ...physical?.state,
    doors,
    targets: step.targets,
    ...(event.index ? {} : { proofs: guard.refs }),
  });
}
assert.equal(pressure.from, level[1].ref);
const release = {
  control: pressure.control,
  cell: pressure.cell,
  pressed: false,
  solid: false,
  before: pressure.after,
  after: tile(m, observed(3).rows, pressure.cell).join(),
  from: level[2].ref,
  to: level[3].ref,
};
const law = confirmRemoteBarrier(pressure, release);
assert.ok(law.closedWhenPressed);
assert.deepEqual(forecasts, [
  [4, 390],
  [27, 330],
  [42, 330],
]);
assert.ok(legs[2].loads.includes(201) && !legs[3].loads.length);
assert.ok(legs[26].actors.includes(330) && legs[41].actors.includes(330));
assert.ok(!legs[1].doors.find((g) => g.cell === pressure.cell).open);
assert.ok(legs[2].doors.find((g) => g.cell === pressure.cell).open);
save('passage.json', { reproduced, law, forecasts, legs });
console.log(reproduced, legs.length, legs.filter((t) => t.action.id === 6).length);
