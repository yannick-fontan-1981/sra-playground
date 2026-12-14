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
export const events = log('X', ''),
  ledger = log('X', '.passage'),
  level = events.filter((t) => t.level === 5);

const comparison = doc('contrastes.json');
const first = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === comparison.source);
const m = first.study;
assert.equal(level.length, 53);
const refs = comparison.proofs.flatMap((t) => [t.before, t.after]);
assert.deepEqual(refs, m.rebound.refs);
const legs = [];
const paired = m.gates.filter((g) => g.group);
assert.equal(paired.length, 2);
assert.notEqual(paired[0].cell, paired[1].cell);
assert.deepEqual(paired[0].group.sites, paired[1].group.sites);
const sites = paired[0].group.sites;
const asks = [];
for (const [i, event] of level.entries()) {
  const gesture = i + 1;
  const guard = ledger.find((t) => t.kind === 'guard' && t.ref === event.ref && t.admitted);
  const effect = ledger.find((t) => t.kind === 'effect' && t.b.observation_ref === event.ref);
  assert.ok(guard && effect);
  const { study, rows } = effect;
  assert.ok(!study.suspended);
  assert.equal(guard.index, event.index);
  assert.equal('ACTION' + event.action.id, guard.step.input);
  assert.ok([...refs, ...m.directions, ...m.proofs.flat()].every((r) => guard.refs.includes(r)));
  assert.equal(effect.a.observation_ref, events[299 + gesture]?.ref ?? effect.a.observation_ref);
  const step = guard.step;
  if (i === 0) assert.ok(comparison.cuts.every((c) => event.questions.includes(c)));
  let physical, doors;
  if (gesture === 53) {
    assert.equal(effect.a.levels_completed, 5);
  } else {
    physical = readMotion(study, rows);
    assert.deepEqual(physical.state, study.position.state);
    assert.deepEqual(physical.state.subjects, step.tracked.after);
    doors = study.gates.map((g) => {
      const open = visibleGate(study, g, rows);
      if (physical.state.actors.includes(g.cell)) assert.equal(open, undefined);
      else if (g.group) assert.equal(open, g.group.open);
      else
        assert.equal(
          open,
          physical.state.loads.includes(g.control) || physical.state.actors.includes(g.control),
        );
      return { cell: g.cell, open: open ?? 'occupied', remaining: g.group?.live.map((t) => t.id) };
    });
    if (step.pressure) {
      const tests = [step.pressure, ...step.pressure.peers];
      assert.equal(tests.length, paired.length);
      assert.equal(event.index, 0);
      assert.equal(step.pressure.source, event.ref);
      for (const test of tests) {
        const group = study.gates.find((g) => g.cell === test.cell).group;
        assert.equal(group.proofs.at(-1), effect.a.observation_ref);
        assert.deepEqual(
          group.live.map((t) => t.id),
          test.forecasts.filter((f) => f.outcome === (group.open ? 'open' : 'closed')).map((f) => f.model),
        );
        assert.ok(group.proofs.slice(0, -1).every((r) => guard.refs.includes(r)));
      }
      asks.push({
        gesture,
        sites: physical.state.subjects.filter((n) => sites.includes(n)),
        outputs: doors.slice(0, 2),
        forecasts: tests.map((t) => t.forecasts),
      });
    }
  }
  legs.push({
    gesture,
    ref: event.ref,
    action: event.action,
    index: event.index,
    digest: event.digest,
    after: effect.a.observation_ref,
    actor: step.actor,
    ...physical?.state,
    doors,
    credit: effect.a.levels_completed,
    ...(event.index ? {} : { proofs: guard.refs }),
  });
}
assert.deepEqual(
  asks.map((t) => t.gesture),
  [2, 3, 4, 6],
);
assert.deepEqual(
  asks.map((t) => t.sites),
  [[sites[0]], [], [sites[1]], sites],
);
assert.deepEqual(
  asks.map((t) => t.outputs.map((d) => d.open)),
  [
    [false, false],
    [false, false],
    [false, false],
    [true, true],
  ],
);
assert.deepEqual(
  asks.map((t) => t.outputs.map((d) => d.remaining.length)),
  [
    [2, 2],
    [2, 2],
    [1, 1],
    [1, 1],
  ],
);
assert.ok([2, 4].every((n) => level[n - 1].questions.includes('C13')));
assert.equal(legs.find((t) => t.doors?.[2].open === true).gesture, 22);
assert.ok(legs.slice(5, -1).every((t) => t.doors.slice(0, 2).every((d) => d.open !== false)));
// Confirm that this combination has never appeared in the joint evidence
// available to the two forecasts on the ticket, even at the last moment.
const onset = ledger.find((t) => t.kind === 'decision' && t.o.observation_ref === level[5].ref);
assert.equal(onset.sequence.length, 1);
const probe = onset.sequence[0].pressure;
const unseen = onset.study.gates
  .filter((g) => g.group)
  .map((g) => {
    const states = [...new Set(g.group.samples.map((s) => s.active.join()))];
    assert.equal(states.length, 3);
    assert.ok(!states.includes(sites.join()));
    const prediction = [probe, ...probe.peers].find((t) => t.cell === g.cell).forecasts;
    assert.deepEqual(
      prediction.map((t) => t.outcome),
      ['open'],
    );
    return {
      cell: g.cell,
      source: onset.o.observation_ref,
      states,
      prediction,
      actual: asks[3].outputs.find((t) => t.cell === g.cell).open,
    };
  });
save('passage.json', { unseen, asks, legs });
console.log(
  legs.length,
  asks.map((t) => t.gesture),
  legs.filter((t) => t.action.id === 6).length,
);
