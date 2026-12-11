import assert from 'node:assert/strict';
import test from 'node:test';
import { action, check, noun, renderSentence, site } from '../src/sic/reasoning-english.ts';
import { completedLevel } from '../src/sic/resolution-reasoning.ts';
import { completionReading } from '../src/sic/completion-reading.ts';
import { recropDifference } from '../src/sic/resolution-summary.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

const source = 'session:epoch:3:revision:16:frame:abf';
const returned = 'session:epoch:4:revision:17:frame:cde';
const choice: CapturedChoiceRationale = {
  schema: 'sic.choice.v1', criterion: 'prepared.test_terminal_contact',
  capturedAt: { level: 3, sequence: 14, stepIndex: 0, observationRef: source },
  clause: action('test'), facts: { terminal: { op: 'ACTION4' } }, evidence: [source],
  expected: check(action('reach', { object: noun('mark', { location: site(4, 2) }) })),
};
const receipt: DirectionalReturn = {
  sessionId: 'session', sequence: 15, fromLevel: 3, toLevel: 4, command: 4, frameCount: 1,
  translation: null, stationary: null, changes: null,
  nativeCheck: { matched: true, family: 'sic_test_prepared_effects', reason: 'official_boundary',
    observationRef: returned, boardFingerprint: 'cde' },
};

test('a single next-level image leaves the projected contact unconfirmed', () => {
  const boards = { before: [[0, 3]], after: [[1, 1]], frames: [[[1, 1]]] };
  const read = (r: DirectionalReturn) => completionReading(choice, r, completedLevel(r.fromLevel), boards);
  assert.equal(renderSentence(read(receipt)!),
    'SIC completed level 3. The returned frame shows level 4. The projected contact at row 2, column 4 remains unconfirmed.');
  for (const change of [{ sequence: 16 }, { sessionId: 'other' }, { command: 3 }, { toLevel: 3 },
    { nativeCheck: { ...receipt.nativeCheck!, observationRef: source } }, { frameCount: 0 }])
    assert.equal(read({ ...receipt, ...change }), undefined);
});

function field(x: number, exit: boolean) {
  const rows = Array.from({ length: 36 }, () => Array(36).fill(2) as number[]);
  for (let i = 0; i <= 14; i += 2) {
    rows[6]![x - 6 + i] = rows[20]![x - 6 + i] = 8;
    rows[6 + i]![x - 6] = rows[6 + i]![x + 8] = 8;
  }
  for (const i of [1, 3, 4, 7]) rows[12 + Math.floor(i / 3)]![x + i % 3] = 8;
  if (exit) for (let i = 0; i < 9; i++) if (i !== 4) rows[12 + Math.floor(i / 3)]![12 + i % 3] = 5;
  return rows;
}

test('an outlined piece must be visible at the old exit before the scene changes', () => {
  const before = field(9, true), arrival = field(12, false), after = before.map(row => row.map(() => 0));
  const c = { ...choice, criterion: 'carry.reuse_feasible_carry_route',
    facts: { pathReader: { profile: { phase: [0, 0], radius: 2, ink: 8, floor: 2, wall: 1 },
        witness: source, controls: {}, tried: [] },
      marks: {}, before: { actor: '9,12' }, exit: '12,12', index: 0, step: { action: { action_ref: 'ACTION4' },
        after: { actor: '12,12', bodies: [] } }, direction: { ref: source }, grid: { pitch: 3, phase: [0, 0] } } };
  const r = { ...receipt, frameCount: 3, nativeCheck: { ...receipt.nativeCheck!, family: 'sic_public_input_exploration' } };
  const read = (frames: number[][][], candidate: CapturedChoiceRationale = c) =>
    completionReading(candidate, r, completedLevel(3), { before, after: frames.at(-1)!, frames });
  assert.match(renderSentence(read([before, arrival, after])!), /reached the exit at row 5, column 5 in frame 2/);
  assert.equal(read([before, before, after]), undefined);
  assert.equal(read([before, after, arrival]), undefined);
  assert.equal(read([before, arrival, after], { ...c, evidence: [] }), undefined);
  arrival[13]![13] = 2;
  assert.equal(read([before, arrival, after]), undefined);
});

test('a flat preview is replaced only by a measured difference in the same pixel window', () => {
  const before = [[0, 0, 4, 0, 0, 0, 0, 0]], after = [[0, 0, 0, 4, 0, 0, 0, 0]];
  const flat = { before: [[0]], after: [[0]] };
  const r = { ...receipt, toLevel: 3, changes: { totalPixels: 2, regionCount: 2, samples: [] } };
  const finding = action('move', { origin: site(3, 1, 'pixel'), destination: { preposition: 'to', term: site(4, 1, 'pixel') } });
  const details = { goal: action('test'), evidenceRef: source, finding, findingCoversObservation: true as const };
  const image = recropDifference(r, details, flat, before, after)!;
  assert.deepEqual(image.before, [before[0]!.slice(0, 6)]);
  assert.deepEqual(image.after, [after[0]!.slice(0, 6)]);
  assert.equal(recropDifference(r, details, flat, before, before), undefined);
  assert.equal(recropDifference(r, details, { before, after }, before, after), undefined);
  assert.equal(recropDifference({ ...r, toLevel: 4 }, details, flat, before, after), undefined);
  assert.equal(recropDifference(r, { ...details, findingCoversObservation: undefined }, flat, before, after), undefined);
  assert.equal(recropDifference(r, { ...details, finding: action('move', { origin: site(3, 1), location: site(4, 1) }) },
    flat, before, after), undefined);
});
