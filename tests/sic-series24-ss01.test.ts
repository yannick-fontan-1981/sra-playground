import assert from 'node:assert/strict';
import test from 'node:test';
import { contactLeg } from '../src/sic/contact-leg.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';
import { coupledClarityRationale, type CoupledClarityFacts } from '../src/sic/choice-coupled-clarity.ts';
import { captureChoiceRationale, type CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import type { NativeResolution } from '../src/sic/native-resolution.ts';
import { measuredFinding } from '../src/sic/measured-finding.ts';
import { preparedPhysicalReturn } from '../src/sic/prepared-physical-return.ts';
import { action, check, renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'session:epoch:2:revision:8:frame:cdef';
const afterRef = 'session:epoch:2:revision:9:frame:fedc';
const at = { sequence: 6, level: 2, stepIndex: 0, observationRef: ref };
const receipt = { sessionId: 'session', sequence: 7, command: 4, fromLevel: 2, toLevel: 2, frameCount: 1,
  changes: { totalPixels: 0, regionCount: 0, samples: [] }, translation: null, stationary: null };

test('A separate translation leaves both members of the comparison stationary', () => {
  const facts: CoupledClarityFacts = { kind: 'probe', input: 'ACTION4', route: null, remaining: 1,
    untested: ['ACTION4','ACTION1'], previous: [[1,1,2,2], [1,5,2,6]],
    sites: { pieces: [[1,1],[5,1]], unit: 'pixel', matchingAppearance: true, projected: null,
      meeting: null, occupied: [], crossings: [], changes: [] } };
  const choice = captureChoiceRationale(coupledClarityRationale(facts, [ref]), at)!;
  assert.match(renderSentence(choice.clause), /Right and Up.*whether both pieces move together/);
  assert.equal(renderSentence(choice.expected!).match(/pixel/g)?.length, 2);
  const before = Array.from({ length: 10 }, () => Array<number>(12).fill(2));
  for (const y of [1,2]) for (const x of [1,2,5,6]) before[y]![x] = 7;
  before[6]![1] = before[6]![2] = before[7]![2] = 5;
  const after = structuredClone(before);
  after[6]![1] = after[6]![2] = after[7]![2] = 2;
  after[6]![4] = after[6]![5] = after[7]![5] = 5;
  const family = 'sic_verify_coupled_route';
  const r = { ...receipt, nativeCheck: { family, reason: 'compare_both_piece_returns', observationRef: afterRef },
    translation: { from: [1,6,2,7], to: [4,6,5,7], sprite: [[5,5],[2,5]], targetBefore: [[2,2],[2,2]] } };
  const read = () => measuredFinding(r as unknown as DirectionalReturn,
    { family, resolutionEvidence: { choice } } as NativeResolution, false, { before, after, frames: [after] });
  assert.match(renderSentence(read()!), /piece at pixel \(2, 2\).*piece at pixel \(6, 2\) stayed in place.*separate pattern moved from pixel \(2, 7\) to pixel \(5, 7\)/);
  after[7]![5] = 2;
  assert.equal(read(), undefined);
  after[7]![5] = 5;
  after[1]![1] = 2;
  assert.equal(read(), undefined);
});

test('An unchanged frame leaves contact unresolved and does not explain the cause', () => {
  const before = Array.from({ length: 8 }, () => Array<number>(8).fill(6)), after = structuredClone(before);
  const choice = { criterion: 'prepared.test_terminal_contact', capturedAt: at, expected: check(action('reach')),
    evidence: [ref], facts: { offset: 0, terminal: { op: 'ACTION4', before: ref, to: [9,8], pitch: [4,4] } } };
  const r = { ...receipt, nativeCheck: { family: 'sic_test_prepared_effects', reason: 'measure_prepared_return',
    observationRef: afterRef }, publicResponse: { available: [], unavailable: [], commandsUnchanged: true } };
  const read = () => preparedPhysicalReturn(r as unknown as DirectionalReturn, choice as CapturedChoiceRationale,
    false, { before, after, frames: [after] });
  const text = renderSentence(read()!);
  assert.match(text, /available commands stayed unchanged after Right.*did not advance.*does not confirm.*pixel \(5.5, 5\)/);
  assert.doesNotMatch(text, /blocked|failed|collision/);
  r.publicResponse.commandsUnchanged = false;
  assert.equal(read(), undefined);
  r.publicResponse.commandsUnchanged = true;
  after[4]![4] = 0;
  assert.equal(read(), undefined);
});

test('Switch control to adjust the object while the first piece waits for a later transfer', () => {
  const fixed = { peerFrom: 23, peerTo: 23 };
  const steps = [
    { op: 'ACTION6:7,1', from: 23, to: 2, peerFrom: 2, peerTo: 23, select: true },
    { ...fixed, op: 'ACTION2', from: 2, to: 8 },
    { ...fixed, op: 'ACTION4', from: 8, to: 9, placed: 10, role: 'pivot' },
    { ...fixed, op: 'ACTION4', from: 9, to: 10, placed: 11, role: 'pivot' },
    { ...fixed, op: 'ACTION2', from: 10, to: 16 },
    { ...fixed, op: 'ACTION5', from: 16, to: 16, peerTo: 1 },
  ];
  const contact = { width: 6, priorContact: ref, origin: [1,1], pitch: [6,6], actor: 'shape',
    transform: 'ACTION5', project: { site: 1, purpose: 'reach_goal', steps },
    relay: { transfer: 'ACTION5', pivotRole: 'pivot', plan: { steps, design: { landing: 23, remote: 1, first: 9, second: 11 } } } };
  const read = (i: number) => contactLeg(contact as unknown as FrontierContact, i, undefined, check(action('move')));
  assert.match(renderSentence(read(0)!.why), /Keep the piece at row 4, column 6 in place so that Space can transfer it to row 1, column 2.*Select the piece at row 1, column 3/);
  assert.match(renderSentence(read(3)!.why), /Use the vacated cell to reach row 3, column 5.*Space may transfer the piece at row 4, column 6/);
  steps[5]!.peerTo = 2;
  assert.doesNotMatch(renderSentence(read(0)!.why), /Space/);
  assert.equal(read(3), undefined);
});
