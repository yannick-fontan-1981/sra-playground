import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { RelationEngine } from '../src/sic/relation-engine.ts';
import { reviewCoverage, type CoverageQuestion, type CoverageInput } from '../src/sic/coverage-reasoning.ts';

const at = 'frame-4';
const scope = { at, reader: 'inventory', domain: 'slots', property: 'occupied' };
function question(): CoverageQuestion {
  return {
    scope,
    now: 4,
    schema: {
      source: 'domain',
      members: ['a', 'b', 'c'],
      requirements: [{ role: 'c', origin: 'learned', source: 'contract', due: 4 }],
    },
    witness: { ...scope, source: at, visibility: 'covered' },
    observations: [{ role: 'c', source: at, status: 'absent' }],
  };
}
const marked = (...items: string[]) => items.map((t) => ({ subject: t[0]!, sign: t.slice(1), source: at }));
const scan = (
  questions: CoverageQuestion[] = [],
  marks: CoverageInput['marks'] = [],
  spaces: CoverageInput['spaces'] = [],
) => reviewCoverage({ at, questions, marks, spaces });
const result = (q: CoverageQuestion) => scan([q]).C02[0]!.requirements[0]!;

test('T01: complete pairs do not imply a coverage rule, a specified domain can already be complete', () => {
  const marks = marked('aX', 'bY', 'cX', 'dY');
  const reading = scan([], marks);
  assert.deepEqual(
    reading.C01.map((g) => g.subjects),
    [
      ['a', 'c'],
      ['b', 'd'],
    ],
  );
  assert.deepEqual(reading.C02, []);
  const q = question();
  q.observations = [{ role: 'c', status: 'present', source: at }];
  const paired = scan([q], marks);
  assert.equal(paired.C02[0]?.complete, true);
  assert.equal(result(q).state, 'satisfied');
});
test('T03 and T04: no forced bijection, no matching on an unknown sign or repeated copy', () => {
  assert.deepEqual(scan([], marked('aP', 'bP', 'cP')).C01[0]?.subjects, ['a', 'b', 'c']);
  assert.deepEqual(scan([], marked('aP', 'bP', 'cP')).C02, []);
  assert.deepEqual(scan([], marked('a', 'b', 'cP', 'cP')).C01, []);
});
test('T05: covered required role without C01. A conjecture and an independent requirement have different force', () => {
  const q = question(),
    reading = scan([q]);
  assert.deepEqual(reading.C01, []);
  assert.equal(reading.C02[0]?.window, 'instant');
  assert.deepEqual(reading.C02[0]?.scope, scope);
  assert.equal(result(q).state, 'conditional-gap');
  assert.deepEqual(result(q).roots, ['domain', 'contract', at]);
  const r = q.schema.requirements[0]!;
  r.purpose = { source: 'capacity-test', capacity: 'access' };
  assert.equal(result(q).state, 'functional-gap');
  r.origin = 'conjecture';
  assert.equal(result(q).state, 'conjecture');
  r.origin = 'learned';
  r.source = at;
  assert.equal(result(q).supported, false);
  assert.equal(result(q).state, 'conjecture');
});
test('T06: even a closed domain does not require a member in every visible space', () => {
  const q = question();
  q.schema.requirements = [];
  const r = scan([q], marked('aX', 'bX'), [{ site: 'c', source: at }]);
  assert.equal(r.C01.length, 1);
  assert.deepEqual(r.C02[0]?.requirements, []);
  assert.ok(r.spaces[0]?.alternatives.includes('optional'));
  assert.equal(r.spaces[0]?.fillingWouldBlock, false);
});
test('T07: filling a passage can contradict its use, conditional on a matched prior prediction', () => {
  const site = 'passage',
    source = 'prior';
  const before = reviewCoverage({ at: source, questions: [], marks: [], spaces: [{ site, source }] });
  assert.ok(before.spaces[0]?.alternatives.includes('passage'));
  assert.equal(before.spaces[0]?.fillingWouldBlock, false);
  const prediction = Object.freeze({ predictedBlockedAt: source, site, before: source });
  const path = (walls: boolean[]) => walls.every((w) => !w);
  const passageWitness = {
    ...prediction,
    after: at,
    openBefore: path([false, false, false]),
    openAfter: path([false, true, false]),
  };
  const compare = (w: typeof passageWitness) =>
    scan([], marked('aX', 'bX'), [{ site, source, passageWitness: w }]);
  const after = compare(passageWitness);
  assert.equal(after.C01.length, 1);
  assert.equal(after.spaces[0]?.fillingWouldBlock, true);
  for (const altered of [
    { after: 'other' },
    { openAfter: true },
    { predictedBlockedAt: at },
    { site: 'other' },
  ])
    assert.equal(compare({ ...passageWitness, ...altered }).spaces[0]?.fillingWouldBlock, false);
});
test('T08: the wrong observer, scope, visibility or temporal coverage cannot certify an absence', () => {
  const q = question(),
    w = q.witness!;
  for (const patch of [
    { visibility: 'partial' },
    { visibility: 'outside' },
    { visibility: 'occluded' },
    { reader: 'other' },
    { domain: 'other' },
    { at: 'stale' },
    { property: 'colour' },
  ] as const) {
    assert.equal(result({ ...q, witness: { ...w, ...patch } }).state, 'unknown');
  }
  assert.equal(result({ ...q, observations: [] }).state, 'unknown');
  assert.equal(result({ ...q, witness: undefined }).state, 'unknown');
  q.interval = { start: 1, end: 4 };
  assert.equal(result(q).state, 'unknown');
  w.interval = { start: 2, end: 4 };
  assert.equal(result(q).state, 'unknown');
  w.interval = { start: 1, end: 4 };
  assert.equal(result(q).state, 'conditional-gap');
  assert.equal(
    result({ ...q, observations: [...q.observations, { role: 'c', status: 'present', source: at }] }).state,
    'ambiguous',
  );
});
test('T09: a future obligation has a deadline and is not in breach today', () => {
  const q = question();
  q.schema.requirements[0]!.due = 5;
  assert.equal(result(q).state, 'pending');
  assert.equal(result(q).due, 5);
});
test('T10: a missing connection can be a gap even when all objects exist', () => {
  const q = question(),
    edge = 'connect(a,b)';
  q.scope = { ...scope, reader: 'ports', property: 'edge' };
  q.witness = { ...q.witness!, ...q.scope };
  q.schema = {
    members: [edge],
    source: 'port-map',
    requirements: [{ role: edge, origin: 'plan', source: 'operation', due: 4 }],
  };
  q.observations = [{ role: edge, source: at, status: 'absent' }];
  assert.equal(result(q).role, edge);
  assert.equal(result(q).state, 'conditional-gap');
  assert.deepEqual(scan([q]).spaces, []);
});
test('Native observer preserves seven-rule counters and cannot promote a geometric gap to an obligation', async () => {
  for (const hole of [false, true]) {
    const rows = Array.from({ length: 40 }, () => Array(40).fill(5));
    for (let i = 0; i < 5; i++) {
      if (hole && i === 2) continue;
      for (let y = 10; y < 13; y++) rows[y]!.fill(1, 2 + 7 * i, 5 + 7 * i);
    }
    const o = await measureNativeObservation(
      {
        frame_rows: rows,
        frame_hash: 'one',
        level: 1,
        levels_completed: 0,
        state: 'NOT_FINISHED',
        available_action_refs: ['ACTION6'],
      },
      1,
    );
    const engine = new RelationEngine('observe');
    const frame = engine.prepare(o, rows, {});
    const first = engine.report();
    assert.equal(first.coverage.counts.C01, 1);
    assert.equal(first.coverage.counts.C02, 0);
    assert.equal(first.counts.C02!.activated, Number(hole));
    assert.equal(first.coverage.counts.geometricGaps, Number(hole));
    const copy = engine.inspectCoverage()!;
    copy.C01.length = 0;
    for (let i = 0; i < 4; i++) assert.equal(engine.prepare(o, rows, {}), frame);
    assert.deepEqual(engine.report(), first);
    assert.equal(engine.report().receipts.length, 0);
  }
});
