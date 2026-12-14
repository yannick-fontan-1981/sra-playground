import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sealPrediction,
  attachPrediction,
  matchesReturn,
  qualifyPrediction,
  localObjection,
  publicHistory,
  type Probe,
  type Ticket,
  type Reading,
} from '../src/sic/inner-voice-experiment.ts';
const stamp = {
  session: 'session',
  episodeNonce: 'start',
  revision: 1,
  observationRef: 'frame-1',
  frameDigest: 'pixels',
};
const probe: Probe = {
  stamp,
  sealedAt: 1,
  hypothesisSince: 1,
  command: 'act',
  available: ['act', 'wait'],
  hypothesis: 'linked',
  expected: 'changed',
  deadline: 3,
  guard: 'stable',
  binding: 'subject',
};
const ticket: Ticket = { id: 'ticket', stamp, order: 2, planDigest: 'plan', index: 0, command: 'act' };
const reading: Reading = {
  ticket,
  execution: 'executed',
  actualIndex: 0,
  actualCommand: 'act',
  measuredAt: 3,
  outcome: 'unchanged',
  guard: true,
  readable: true,
  binding: 'verified',
};
const none: Reading = {
  ticket,
  execution: 'not-executed',
  guard: true,
  binding: 'verified',
  measuredAt: 3,
  readable: false,
};
const bound = (patch: Partial<Probe> = {}) =>
  attachPrediction(sealPrediction({ ...probe, ...patch })!, ticket)!;
test('T02: only the predicted effect is contradicted at the sealed deadline', () => {
  const signature = 'same';
  const next = qualifyPrediction(bound(), reading);
  assert.equal(next.verdict, 'contradicted');
  assert.deepEqual(next.objection?.all, ['linked', 'subject', 'stable']);
  assert.ok(!next.objection?.all.includes(signature));
  assert.equal(qualifyPrediction(bound(), { ...reading, outcome: 'changed' }).verdict, 'confirmed');
  assert.equal(qualifyPrediction(bound(), { ...reading, measuredAt: 2 }).verdict, 'unknown');
});
test('T29: binding checks the complete stamp, ticket and actual command', () => {
  const b = bound();
  assert.ok(matchesReturn(ticket, reading));
  assert.equal(sealPrediction({ ...probe, available: ['wait'] }), undefined);
  assert.equal(attachPrediction(b.sealed, { ...ticket, command: 'wait' }), undefined);
  assert.equal(attachPrediction(b.sealed, { ...ticket, order: probe.sealedAt }), undefined);
  for (const changes of [
    { session: 'alien' },
    { episodeNonce: 'other' },
    { frameDigest: 'old' },
    { revision: 0 },
    { observationRef: 'foreign' },
  ]) {
    const other = { ...ticket, stamp: { ...stamp, ...changes } };
    assert.equal(attachPrediction(b.sealed, other), undefined);
    assert.equal(matchesReturn(ticket, { ...reading, ticket: other }), false);
    assert.equal(
      qualifyPrediction(b, { ...reading, ticket: other }).verdict,
      'identity-or-execution-mismatch',
    );
  }
  for (const changes of [
    { id: 'unknown' },
    { order: 10 },
    { planDigest: 'stale' },
    { index: 1 },
    { command: 'wait' },
  ])
    assert.equal(matchesReturn(ticket, { ...reading, ticket: { ...ticket, ...changes } }), false);
  for (const changes of [
    { actualIndex: 1 },
    { actualCommand: 'wait' },
    { execution: 'not-executed' },
  ] as const) {
    assert.equal(matchesReturn(ticket, { ...reading, ...changes }), false);
    assert.equal(qualifyPrediction(b, { ...reading, ...changes }).verdict, 'identity-or-execution-mismatch');
  }
});
test('T30: no negative evidence from early, missing or interrupted observations', () => {
  assert.equal(qualifyPrediction(bound(), none).verdict, 'not-tested');
  assert.equal(qualifyPrediction(bound(), { ...none, guard: false }).verdict, 'suspended');
  assert.equal(qualifyPrediction(bound({ deadline: undefined }), reading).verdict, 'unknown');
  assert.equal(qualifyPrediction(bound({ continuous: true }), reading).verdict, 'unknown');
  for (const patch of [
    { outcome: undefined },
    { readable: false },
    { execution: 'interrupted' },
    { measuredAt: 1 },
    { measuredAt: 4 },
  ] as const)
    assert.equal(qualifyPrediction(bound(), { ...reading, ...patch }).verdict, 'unknown');
});
test('T31: a later explanation does not earn a prediction credit', () => {
  assert.equal(
    qualifyPrediction(bound({ hypothesisSince: 4 }), { ...reading, outcome: 'changed' }).verdict,
    'retrospective',
  );
});
test('T32: ambiguous binding challenges the conjunction without deleting a role', () => {
  const v = qualifyPrediction(bound(), { ...reading, binding: 'ambiguous' });
  assert.equal(v.verdict, 'unknown');
  assert.deepEqual(v.objection?.all, ['linked', 'subject', 'stable']);
  assert.equal(localObjection(v.objection!, 'stable').applicable, false);
});
test('T33: histories distinguish phases under an identical image without a hidden model label', () => {
  const histories = new Map<string, string>();
  const early = publicHistory('initial', 'wait', 'image');
  const late = publicHistory(early, 'wait', 'image');
  histories.set(early, 'wait');
  histories.set(late, 'act');
  assert.equal(histories.size, 2);
  assert.equal(histories.get(publicHistory('initial', 'wait', 'image')), 'wait');
  assert.equal(histories.get(publicHistory(early, 'wait', 'image')), 'act');
});
test('T34: changed public guard retains the dated objection without veto', () => {
  const o = qualifyPrediction(bound(), reading).objection!;
  assert.equal(localObjection(o, 'stable').applicable, true);
  const changed = localObjection(o, 'moving');
  assert.equal(changed.applicable, false);
  assert.equal(changed.objection.at, 3);
});
