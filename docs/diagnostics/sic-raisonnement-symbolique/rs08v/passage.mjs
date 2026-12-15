import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readMotion } from '../../../../src/sic/motion-study.ts';
import { visibleGate } from '../../../../src/sic/motion-transfer.ts';
import { nearerBank } from '../../../../src/sic/inner-voice-passage.ts';
export const dir = process.argv[2];
export const log = (tag, ext) =>
  readFileSync(join(dir, '08' + tag, 'start', 'SS15.actions' + ext), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
export const doc = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
export const save = (n, x) => writeFileSync(new URL(n, import.meta.url), JSON.stringify(x, null, 2) + '\n');
export const events = log('V', ''),
  ledger = log('V', '.passage'),
  level = events.filter((t) => t.level === 4);
const contrast = doc('contrastes.json');
const first = level.findIndex((t) => t.ref === contrast.source);
assert.equal(first, 65);
const start = ledger.find((t) => t.kind === 'handoff' && t.o.observation_ref === contrast.source);
assert.deepEqual(start.directions, []);
const { study: m } = start;
const bank = nearerBank(new Set(m.floor), new Set(m.water), m.goals, m.position.state.actors);
assert.equal(bank.depth, 3);
const directions = contrast.directions.map((d) => d.evidence);
const legs = [];
for (const [i, event] of level.slice(first, first + contrast.cost).entries()) {
  const gesture = first + i + 1;
  const guard = ledger.find((t) => t.kind === 'guard' && t.ref === event.ref && t.admitted);
  const effect = ledger.find((t) => t.kind === 'effect' && t.b.observation_ref === event.ref);
  assert.ok(guard && effect);
  const { study, rows } = effect;
  assert.ok(!study.suspended);
  assert.equal(guard.index, event.index);
  assert.equal('ACTION' + event.action.id, guard.step.input);
  assert.equal(effect.a.observation_ref, level[first + i + 1].ref);
  assert.equal(guard.step.passage.source, contrast.source);
  assert.ok(guard.step.passage.refs.every((r) => guard.refs.includes(r)));
  assert.ok(directions.every((r) => guard.refs.includes(r)));
  for (const { action, evidence, axis } of contrast.directions) {
    const d = effect.directions.find((t) => t.action === action);
    assert.equal(d.evidence, evidence);
    assert.equal(d.axis[0] + d.axis[1] * 64, axis);
  }
  const physical = readMotion(study, rows);
  assert.deepEqual(physical.state, study.position.state);
  assert.ok(m.gates.every((g) => visibleGate(m, g, rows) === true));
  assert.ok(m.gates.every((g) => g.group.proofs.every((r) => guard.refs.includes(r))));
  if (i === 0) {
    assert.ok(guard.step.passage.handover.length);
    assert.ok(['C10', 'C19', 'C21', 'C24'].every((c) => event.questions.includes(c)));
    const { actor, site, from } = guard.step.passage.handover[0];
    assert.equal(m.position.state.actors[actor], site);
    assert.ok(m.position.state.loads.includes(from));
    assert.equal(physical.state.actors[actor], from);
    assert.ok(physical.state.loads.includes(site));
  } else assert.ok(guard.refs.includes(level[first + 1].ref));
  const { actors, loads, supports } = physical.state;
  legs.push({
    gesture,
    ref: event.ref,
    digest: event.digest,
    action: event.action,
    index: event.index,
    plan: event.plan,
    actors,
    loads,
    supports,
    active: physical.active,
    open: m.gates.map((g) => g.cell),
    arrived: bank.accept(physical.state),
    after: effect.a.observation_ref,
    ...(event.index ? {} : { proofs: guard.refs }),
  });
}
assert.equal(legs.length, contrast.cost);
assert.equal(legs.find((t) => t.arrived).gesture, 91);
assert.ok(legs.some((t) => t.actors.some((a) => t.supports.includes(a))));
assert.deepEqual(
  legs.filter((t) => t.action.id !== 6).map((t) => [t.active, 'ACTION' + t.action.id]),
  contrast.common,
);
assert.deepEqual(
  legs.flatMap((t, i) => (t.supports.join() !== (legs[i - 1]?.supports.join() ?? '') ? [t.gesture] : [])),
  [73, 74, 75, 81],
);
const handoff = ledger.find((t) => t.kind === 'fallback' && t.ref === legs.at(-1).after);
assert.ok(handoff && directions.every((r) => handoff.refs.includes(r)));
assert.notEqual(handoff.kindOfOffer, 'calibrate_actor_action');
const next = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === handoff.ref);
assert.ok(!next.sequence);
// The planner has no new single-gap bank. Independently reconstruct the
// minimum wet part of an ordinary path, including adjacent wet cells.
assert.equal(
  nearerBank(new Set(m.floor), new Set(m.water), m.goals, next.study.position.state.actors),
  undefined,
);
const distance = new Map(m.goals.map((n) => [n, 0])),
  queue = [...m.goals],
  via = new Map();
for (let i = 0; i < queue.length; i++) {
  const n = queue[i];
  for (const j of [n - 1, n + 1, n - 64, n + 64]) {
    if (!m.floor.includes(j) && !m.water.includes(j)) continue;
    const value = distance.get(n) + Number(m.water.includes(j));
    if (value >= (distance.get(j) ?? Infinity)) continue;
    distance.set(j, value);
    queue.push(j);
    via.set(j, n);
  }
}
const need = {
  depth: 2,
  paths: next.study.position.state.actors.map((start) => {
    assert.equal(distance.get(start), 2);
    const water = [];
    for (let n = start; via.has(n); n = via.get(n)) if (m.water.includes(n)) water.push(n);
    assert.equal(water.length, 2);
    assert.ok([1, 64].includes(Math.abs(water[0] - water[1])));
    return { start, water };
  }),
};
save('passage.json', { before: bank.depth, after: need.depth, paths: need.paths, handoff, legs });
console.log('passage', legs.length, legs.filter((t) => t.index).length, need.depth);
