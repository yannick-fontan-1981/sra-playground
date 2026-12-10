import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';
import type { SupplyChoice, SupplyLayout } from '../src/sic/supply-distribution.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { fieldIsolationChoice, fieldSupplyChoice, supplyChoiceFacts, measureIsolationReturn, measureSupplyReturn,
  measureSupplyCompletionReturn, readFieldIsolationReturn, composeFieldIsolationReturn } from '../src/sic/field-isolation-clarity.ts';
import { fieldStates } from '../src/logos-engine/v6-field-service-observation.ts';

const beforeRef = 'clarity:epoch:1:revision:0:frame:0123456789abcdef';
const afterRef = 'clarity:epoch:1:revision:1:frame:fedcba9876543210';
const rows = () => Array.from({ length: 24 }, () => Array<number>(24).fill(0));
const target = { bbox: [2, 2, 4, 4] as NativeBox, point: [3, 3] as NativePoint };
const local = { phase: 'discover' as const, forward: target, inverse: null, gate: null, fields: [], history: [], other: null };
const capturedAt = { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 };

test('the field probe explains its public selection before any result and transfers the location', () => {
  const first = fieldIsolationChoice(local, target, [beforeRef]);
  const shifted = { bbox: [12, 8, 14, 10] as NativeBox, point: [13, 9] as NativePoint };
  const other = fieldIsolationChoice({ ...local, forward: shifted }, shifted, [beforeRef]);
  assert.ok(captureChoiceRationale(first, capturedAt));
  assert.ok(captureChoiceRationale(other, capturedAt));
  assert.match(renderSentence(first.clause), /smallest square at pixel \(4, 4\)/);
  assert.match(renderSentence(other.clause), /smallest square at pixel \(14, 10\)/);
  assert.match(renderSentence(first.clause), /unknown effect elsewhere/);
  assert.match(renderSentence(first.expected!), /outside the control at pixel \(4, 4\)/);
  assert.equal(first.facts.phase, 'discover');
});

test('a field return reports the measured span and comparison it enables; changed pixels alter only Observed', () => {
  const first = rows(), second = rows();
  const field = { id: 'field', bbox: [10, 10, 13, 15] as NativeBox, axis: 1, side: 0, fill_palette: 2, alternative_fill_palette: 0 };
  for (let y = 12; y <= 15; y++) for (let x = 10; x <= 13; x++) second[y]![x] = 2;
  const choice = fieldIsolationChoice(local, target, [beforeRef]);
  const frozenChoice = JSON.stringify(choice);
  const observed = measureIsolationReturn(local, target, first, second, [field], beforeRef, afterRef, 'field_comparison_supported', 'repeat');
  assert.ok(observed);
  assert.ok(readFieldIsolationReturn(observed, beforeRef, afterRef));
  assert.deepEqual(observed.fields[0]!.from, [0, 0]);
  assert.deepEqual(observed.fields[0]!.to, [4, 4]);
  assert.match(renderSentence(composeFieldIsolationReturn(observed)), /filled span of the field at pixel \(12, 13\) changed from 0 pixels to 4 pixels/);
  assert.match(renderSentence(composeFieldIsolationReturn(observed)), /can repeat Click.*to compare the changes/);
  const noReturn = measureIsolationReturn(local, target, first, first, [field], beforeRef, afterRef, 'field_prediction_refuted');
  assert.ok(noReturn);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(noReturn)), /to 4 pixels|can repeat/);
  assert.match(renderSentence(composeFieldIsolationReturn(noReturn)), /did not support the prediction/);
  assert.equal(JSON.stringify(choice), frozenChoice);
  second[15]![10] = 7;
  const opaque = measureIsolationReturn(local, target, first, second, [field], beforeRef, afterRef, 'field_comparison_supported');
  assert.ok(opaque);
  assert.equal(opaque.fields[0]!.to, null);
  assert.match(renderSentence(composeFieldIsolationReturn(opaque)), /span.*remains unconfirmed/);
});

test('the release test carries the exact room and row threshold, without asserting a release', () => {
  const facts: ReturnType<typeof supplyChoiceFacts> = {
    kind: 'test_release', target, receivers: [], selectedReceiver: undefined, ready: 3,
    source: { box: [1, 20, 21, 21], material: 21 },
    storage: { box: [2, 2, 10, 10], empty: 9, limit: 9 }, relay: null,
    peerBranches: [], loss: [], stored: false, buffered: true,
  };
  const release = fieldSupplyChoice(facts, [beforeRef]);
  const charging = fieldSupplyChoice({ ...facts, kind: 'charge_storage', storage: { ...facts.storage!, empty: 18 } }, [beforeRef]);
  assert.ok(release); assert.ok(charging);
  assert.ok(captureChoiceRationale(release, capturedAt));
  assert.ok(isReasoningClause(release.expected));
  assert.match(renderSentence(release.clause), /3 open receivers have room/);
  assert.match(renderSentence(release.clause), /9 empty pixels are at most 9 pixels/);
  assert.match(renderSentence(release.clause), /width of a row/);
  assert.match(renderSentence(release.expected!), /^Check whether material moves from the compartment/);
  assert.match(renderSentence(charging.clause), /18 empty pixels exceed 9 pixels/);
  assert.equal((release.facts.storage as any).empty, 9);
  assert.equal((charging.facts.storage as any).empty, 18);
});

test('a release observation requires the measured source loss and receiver gain in the same return', () => {
  const first = rows(), second = rows();
  const source = { box: [1, 1, 4, 1] as NativeBox, empty: 0, palette: 2, gate: { ...target, orientation: 'horizontal' } };
  const receiver = { box: [10, 10, 11, 11] as NativeBox, empty: 0, gate: { bbox: [8, 8, 8, 8] as NativeBox, point: [8, 8] as NativePoint, orientation: 'horizontal' } };
  const layout: SupplyLayout = { stored: true, stores: [source], receivers: [receiver], openOrientation: 'horizontal' };
  const choice: SupplyChoice = { kind: 'release_store', target: source.gate, store: source };
  for (let x = 1; x <= 4; x++) first[1]![x] = 2;
  second[1]![1] = 2; second[1]![2] = 2;
  second[10]![10] = 2; second[10]![11] = 2;
  const actual = measureSupplyReturn(choice, layout, first, second, beforeRef, afterRef, 'stored_supply_released_by_its_gate');
  assert.ok(actual);
  assert.ok(readFieldIsolationReturn(actual, beforeRef, afterRef));
  assert.match(renderSentence(composeFieldIsolationReturn(actual)), /Material moved from the source.*into the receiver/);
  second[10]![10] = 0; second[10]![11] = 0;
  const missingGain = measureSupplyReturn(choice, layout, first, second, beforeRef, afterRef, 'stored_supply_released_by_its_gate');
  assert.ok(missingGain);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(missingGain)), /Material moved/);
  const scoreOnly = { ...actual, contents: [], completion: { level: 1, animationFrame: 1 } };
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(scoreOnly)), /Material moved/);
  assert.equal(readFieldIsolationReturn(actual, beforeRef, 'foreign'), undefined);
  assert.equal(readFieldIsolationReturn({ ...actual, beforeRef: 'foreign' }, beforeRef, afterRef), undefined);
  assert.equal(readFieldIsolationReturn({ ...actual, contents: [{ ...actual.contents[0], to: NaN }] }, beforeRef, afterRef), undefined);
  assert.equal(readFieldIsolationReturn(null, beforeRef, afterRef), undefined);
});

test('a clipped or malformed board cannot turn a missing measurement into an empty or full area', () => {
  const first = rows(), field = { id: 'field', bbox: [10, 10, 13, 15] as NativeBox,
    axis: 1, side: 0, fill_palette: 2, alternative_fill_palette: 0 };
  const clipped = first.slice(0, 12);
  assert.equal(measureIsolationReturn(local, target, first, clipped, [field], beforeRef, afterRef, 'field_comparison_supported'), undefined);
  const ragged = rows(); ragged[11] = [];
  assert.equal(measureIsolationReturn(local, target, first, ragged, [field], beforeRef, afterRef, 'field_comparison_supported'), undefined);
  const nonfinite = rows(); nonfinite[11]![11] = NaN;
  assert.equal(measureIsolationReturn(local, target, first, nonfinite, [field], beforeRef, afterRef, 'field_comparison_supported'), undefined);
  const outside = { ...field, bbox: [20, 10, 25, 15] as NativeBox };
  assert.equal(measureIsolationReturn(local, target, first, first, [outside], beforeRef, afterRef, 'field_comparison_supported'), undefined);
});

test('a buffered release compares the full chamber within the animation, not equal endpoints across the command', () => {
  const first = rows(), full = rows(), released = rows();
  const stock = { box: [1, 1, 4, 1] as NativeBox, palette: 2 };
  const storage = { box: [6, 6, 7, 7] as NativeBox, empty: 0 };
  const receiver = { box: [12, 12, 13, 13] as NativeBox, empty: 0, gate: { ...target, orientation: 'horizontal' } };
  const layout: SupplyLayout = { stored: false, buffered: true, stock, relay: storage, pump: target,
    receivers: [receiver], openOrientation: 'horizontal' };
  const choice: SupplyChoice = { kind: 'test_release', target };
  for (let x = 1; x <= 4; x++) first[1]![x] = 2;
  for (let x = 6; x <= 7; x++) { first[7]![x] = 2; released[7]![x] = 2; }
  for (let y = 6; y <= 7; y++) for (let x = 6; x <= 7; x++) full[y]![x] = 2;
  released[13]![12] = 2; released[13]![13] = 2;
  const direct = measureSupplyReturn(choice, layout, first, released, beforeRef, afterRef, 'stored_supply_released_to_receivers');
  assert.ok(direct);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(direct)), /Material moved from the source/);
  assert.match(renderSentence(composeFieldIsolationReturn(direct)), /release.*remains unconfirmed/);
  const actual = measureSupplyCompletionReturn(choice, layout, first, [full, released], beforeRef, afterRef,
    'stored_supply_released_to_receivers', { level: 3, animationFrame: 2 });
  assert.ok(actual); assert.ok(readFieldIsolationReturn(actual, beforeRef, afterRef));
  assert.equal(actual.completion?.beforeAnimationFrame, 1);
  assert.deepEqual(actual.contents.filter(part => part.role === 'compartment').map(part => [part.from, part.to]), [[0, 2]]);
  assert.match(renderSentence(composeFieldIsolationReturn(actual)), /^Compare frame 1 with frame 2/);
  assert.match(renderSentence(composeFieldIsolationReturn(actual)), /Material moved from the compartment.*into the receiver/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(actual)), /Material moved from the source/);
  const missingPeak = measureSupplyCompletionReturn(choice, layout, first, [released], beforeRef, afterRef,
    'stored_supply_released_to_receivers', { level: 3, animationFrame: 1 });
  assert.ok(missingPeak);
  assert.equal(missingPeak.completion?.beforeAnimationFrame, undefined);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(missingPeak)), /Material moved/);
  assert.equal(readFieldIsolationReturn({ ...actual, completion: { level: 3, animationFrame: 2, beforeAnimationFrame: 2 } }, beforeRef, afterRef), undefined);
  const noGain = structuredClone(released); noGain[13]![12] = 0; noGain[13]![13] = 0;
  const unsupported = measureSupplyCompletionReturn(choice, layout, first, [full, noGain], beforeRef, afterRef,
    'stored_supply_released_to_receivers', { level: 3, animationFrame: 2 });
  assert.ok(unsupported);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(unsupported)), /Material moved/);
});

test('repeat and reversal compare the exact retained direction and appearance, not only the span', () => {
  const field = { id: 'field', bbox: [10, 10, 13, 15] as NativeBox, axis: 1, side: 0, fill_palette: 2, alternative_fill_palette: 0 };
  const initial = rows(), once = rows(), twice = rows();
  for (let x = 10; x <= 13; x++) { once[15]![x] = 2; twice[15]![x] = 2; twice[14]![x] = 2; }
  const history = [fieldStates(initial, [field]), fieldStates(once, [field])];
  const repeated = measureIsolationReturn({ ...local, phase: 'repeat', fields: [field], history }, target,
    once, twice, [field], beforeRef, afterRef, 'field_comparison_supported', 'reverse');
  assert.ok(repeated); assert.equal(repeated.fields[0]!.repeatedDirection, 1);
  assert.match(renderSentence(composeFieldIsolationReturn(repeated)), /repeated the direction of the first change/);
  const reversed = measureIsolationReturn({ ...local, phase: 'reverse', fields: [field], history }, target,
    twice, once, [field], beforeRef, afterRef, 'field_comparison_supported', 'restore');
  assert.ok(reversed);
  assert.match(renderSentence(composeFieldIsolationReturn(reversed)), /matched the recorded appearance.*after the first click/);
  const sameSpanWrongAppearance = structuredClone(once); sameSpanWrongAppearance[10]![10] = 7;
  const falseMatch = measureIsolationReturn({ ...local, phase: 'reverse', fields: [field], history }, target,
    twice, sameSpanWrongAppearance, [field], beforeRef, afterRef, 'field_prediction_refuted');
  assert.ok(falseMatch);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(falseMatch)), /matched the recorded appearance/);
  const restored = measureIsolationReturn({ ...local, phase: 'restore', fields: [field], history }, target,
    once, initial, [field], beforeRef, afterRef, 'field_comparison_supported', 'isolate', undefined,
    { gate: target, other: 'field' });
  assert.ok(restored);
  assert.match(renderSentence(composeFieldIsolationReturn(restored)), /matched the initial appearance/);
  assert.match(renderSentence(composeFieldIsolationReturn(restored)), /control at pixel \(4, 4\) aligns with the field/);
});

test('an effect-only winning witness keeps the exact winning condition open', () => {
  const result = measureIsolationReturn({ ...local, phase: 'serve' }, target, rows(), rows(), [], beforeRef, afterRef,
    'isolated_field_preserved', undefined, { level: 1, animationFrame: 2, effectOnly: true });
  assert.ok(result);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /SIC completed level 1/);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /exact condition of the completion remains unconfirmed/);
});
