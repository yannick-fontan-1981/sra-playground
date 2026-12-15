import assert from 'node:assert/strict';
import test from 'node:test';
import { forecastCorrection } from '../src/sic/inner-voice-correction.ts';
import { placementCorrection, stackCorrection } from '../src/sic/correction-readers.ts';
import { observeRepairs, resumeRepairs, type RepairEvidence } from '../src/sic/inner-voice-obligations.ts';

const goal = 'grid';
const first = placementCorrection(
  'view',
  goal,
  [
    [2, 3],
    [2, 4],
  ],
  [
    [2, 4],
    [2, 5],
  ],
  [
    { cell: [2, 4], expected: [2, 5] },
    { cell: [2, 3], expected: null },
    { cell: [2, 3], expected: [2, 4] },
  ],
  3,
)!;
const plan = forecastCorrection(first)!;
const role = '[2,4]',
  missing = '[2,5]';
const event: RepairEvidence = {
  goal,
  before: 'view',
  after: 'moved',
  command: 'push',
  boundary: false,
  change: { prior: [role], present: [missing] },
};
const active = observeRepairs(null, event, plan, 1);
const next = placementCorrection(
  'moved',
  goal,
  [
    [2, 3],
    [2, 5],
  ],
  [
    [2, 4],
    [2, 5],
  ],
  [
    { cell: [2, 3], expected: null },
    { cell: [2, 3], expected: [2, 4] },
  ],
  2,
  true,
)!;
const end: RepairEvidence = {
  goal,
  before: 'selected',
  after: 'done',
  command: 'finish',
  boundary: true,
  change: { prior: [missing], present: [role, missing], frame: 0 },
};

test('only an observed change creates a requirement attributed to the plan', () => {
  assert.deepEqual(active.opened, [
    { role, before: 'view', created: 'moved', command: 'push', remaining: 2 },
  ]);
  assert.deepEqual(resumeRepairs(null, next)?.uses, []);
  for (const change of [
    null,
    'selection',
    { prior: [], present: [missing] },
    { prior: [role], present: [role] },
    { prior: [role, role], present: [] },
  ] as const) {
    assert.equal(
      observeRepairs(null, { ...event, change: structuredClone(change) as RepairEvidence['change'] }, plan, 1)
        .next,
      null,
    );
  }
  assert.equal(observeRepairs(null, event, undefined, 1).next, null);
  assert.equal(observeRepairs(null, event, { ...plan, source: 'other' }, 1).next, null);
  assert.equal(observeRepairs(null, { ...event, boundary: true }, plan, 1).next, null);
});

test('the replacement must still fit the original deadline, independently of the budget of the new plan', () => {
  const ledger = structuredClone(active.next);
  const decision = resumeRepairs(ledger, next)!;
  assert.deepEqual(decision.evidence, ['view', 'moved']);
  assert.equal(decision.uses[0]!.at, 2);
  assert.equal(resumeRepairs(ledger, { ...next, remaining: 1 }), null);
  assert.equal(resumeRepairs(ledger, { ...next, remaining: 3, changes: [null, ...next.changes] }), null);
  assert.equal(resumeRepairs(ledger, { ...next, changes: [null, { member: 'absent', at: role }] }), null);
  assert.equal(resumeRepairs(ledger, { ...next, changes: [null, { member: '[2,3]', at: missing }] }), null);
  assert.deepEqual(resumeRepairs(ledger, { ...next, source: 'new-scene' })?.uses, []);
  assert.deepEqual(resumeRepairs(ledger, { ...next, goal: 'other' })?.uses, []);
  assert.deepEqual(ledger, active.next);
});

test('selection costs one tick. A completion requires its own visible frame and the right relation', () => {
  const selected = observeRepairs(
    active.next,
    { ...event, before: 'moved', after: 'selected', command: 'pick', change: 'selection' },
    undefined,
    1,
  );
  assert.equal(selected.restored.length, 0);
  assert.equal(selected.next?.open[0]!.remaining, 1);
  const delivered = observeRepairs(selected.next, end, undefined, 2);
  assert.equal(delivered.restored[0]?.role, role);
  assert.equal(delivered.next, null);
  assert.equal(observeRepairs(delivered.next, end, undefined, 2).restored.length, 0);
  for (const change of [
    null,
    { prior: [missing], present: [role] },
    { prior: [missing], present: [role, role], frame: 2 },
  ]) {
    assert.equal(observeRepairs(selected.next, { ...end, change }, undefined, 2).unknown.length, 1);
  }
  const wrong = observeRepairs(
    selected.next,
    { ...end, change: { prior: [missing], present: ['foreign', missing], frame: 0 } },
    undefined,
    2,
  );
  assert.equal(wrong.missed[0]?.role, role);
  assert.deepEqual(wrong.restored, []);
});

test('one move may simultaneously settle one role and interrupt another', () => {
  const second = placementCorrection(
    'moved',
    goal,
    [
      [1, 5],
      [2, 5],
    ],
    [
      [2, 4],
      [2, 5],
    ],
    [
      { cell: [2, 5], expected: [2, 4] },
      { cell: [1, 5], expected: [2, 5] },
    ],
    2,
  )!;
  const report = observeRepairs(
    active.next,
    { ...event, before: 'moved', after: 'other', change: { prior: [missing], present: [role] } },
    forecastCorrection(second)!,
    1,
  );
  assert.equal(report.restored[0]?.role, role);
  assert.deepEqual(
    report.next?.open.map((d) => d.role),
    [missing],
  );
});

test('an empty receiving support still owes the measured upper member', () => {
  const transfer = (extent: number, source_support_index: number, destination_support_index: number) => ({
    extent,
    source_support_index,
    destination_support_index,
  });
  const steps = [transfer(3, 1, 2), transfer(12, 0, 1), transfer(3, 2, 1)];
  const start = stackCorrection('pre', [[12], [3], []], 1, steps, 6)!;
  const open = observeRepairs(
    null,
    { ...event, goal: start.goal, change: { prior: ['3'], present: [] } },
    forecastCorrection(start)!,
    2,
  );
  const empty = stackCorrection('moved', [[12], [], [3]], 1, steps.slice(1), 4, true)!;
  const decision = resumeRepairs(open.next, empty)!;
  assert.equal(decision.uses[0]?.role, '3');
  assert.equal(decision.uses[0]?.at, 4);
  assert.equal(resumeRepairs(open.next, { ...empty, changes: empty.changes.slice(0, 2) }), null);
});
