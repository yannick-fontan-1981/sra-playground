import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readMotion } from '../../../../src/sic/motion-study.ts';
import { visibleGate } from '../../../../src/sic/motion-transfer.ts';
export const dir = process.argv[2];
export const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
export const doc = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
export const save = (n, x) => writeFileSync(new URL(n, import.meta.url), JSON.stringify(x, null, 2) + '\n');
export const events = log('W', ''),
  ledger = log('W', '.passage'),
  level = events.filter((t) => t.level === 4);
const contrast = doc('contrastes.json');
const first = level.findIndex((t) => t.ref === contrast.source);
assert.equal(first, 91);
const start = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === contrast.source);
const m = start.study;
const directions = contrast.directions.map((d) => d.evidence);
const legs = [],
  proofs = [];
for (const [i, event] of level.slice(first, first + contrast.cost).entries()) {
  const gesture = first + i + 1;
  const guard = ledger.find((t) => t.kind === 'guard' && t.ref === event.ref && t.admitted);
  const effect = ledger.find((t) => t.kind === 'effect' && t.b.observation_ref === event.ref);
  assert.ok(guard && effect);
  const { study, rows } = effect;
  assert.ok(!study.suspended);
  assert.equal(guard.index, event.index);
  assert.equal('ACTION' + event.action.id, guard.step.input);
  assert.equal(effect.a.observation_ref, events[gesture + 144].ref);
  assert.equal(guard.step.passage.source, contrast.source);
  assert.ok(guard.step.passage.refs.every((r) => guard.refs.includes(r)));
  assert.ok(directions.every((r) => guard.refs.includes(r)));

  const { passage: p } = guard.step;
  assert.ok(proofs.every((ref) => guard.refs.includes(ref)));
  if (!i) assert.ok(contrast.cuts.every((id) => event.questions.includes(id)));
  if (p.probe) {
    assert.equal(event.index, 0);
    assert.ok(event.questions.includes('C13'));
    assert.ok(level[gesture].questions.includes('C11'));
    assert.ok(
      contrast.experiments.some(
        (t) => t.gesture === gesture && t.before === event.ref && t.after === effect.a.observation_ref,
      ),
    );
    proofs.push(event.ref, effect.a.observation_ref);
  }
  let physical;
  if (gesture === 155) {
    assert.equal(effect.a.levels_completed, 4);
    assert.equal(events[gesture + 144].level, 5);
  } else {
    physical = readMotion(study, rows);
    assert.deepEqual(physical.state, study.position.state);
    assert.deepEqual(physical.state.subjects, p.afterSubjects);
    assert.deepEqual(physical.state.supports, p.supports);
    assert.ok(!physical.state.subjects.some((n) => m.water.includes(n)));
    assert.ok(
      m.gates.every((g) =>
        physical.state.actors.includes(g.cell)
          ? visibleGate(m, g, rows) === undefined
          : visibleGate(m, g, rows) === true,
      ),
    );
  }
  legs.push({
    gesture,
    ref: event.ref,
    digest: event.digest,
    index: event.index,
    action: event.action,
    actor: guard.step.actor,
    ...physical?.state,
    after: effect.a.observation_ref,
    credit: effect.a.levels_completed,
    ...(p.probe ? { probe: p.probe } : {}),
    ...(event.index ? {} : { proofs: guard.refs }),
  });
}
assert.equal(legs.length, contrast.cost);
assert.equal(proofs.length, 6);
assert.equal(legs.find((t) => t.supports?.includes(contrast.target)).gesture, 135);
assert.equal(legs.find((t) => t.actors?.includes(contrast.target)).gesture, 143);
assert.deepEqual(
  legs.filter((t) => t.action.id !== 6).map((t) => [t.actor, 'ACTION' + t.action.id]),
  contrast.common,
);
save('passage.json', { legs });
console.log(legs.length, legs.filter((t) => t.action.id === 6).length);
