import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';
import type { SupplyChoice, SupplyLayout } from '../src/sic/supply-distribution.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { fieldIsolationChoice, fieldSupplyChoice, supplyChoiceFacts, measureIsolationReturn, measureSupplyReturn,
  measureSupplyCompletionReturn, readFieldIsolationReturn, composeFieldIsolationReturn, fieldSupplyReturnFocus } from '../src/sic/field-isolation-clarity.ts';
import { createSicFieldIsolation } from '../src/sic/field-isolation.ts';
import { chooseSupplyCommand } from '../src/sic/supply-distribution.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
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
  assert.match(renderSentence(release.clause), /at most 9 empty pixels to test the release/);
  assert.match(renderSentence(release.clause), /has 9 empty pixels, so SIC uses Click.*to test the release/);
  assert.match(renderSentence(release.clause), /width of a row/);
  assert.match(renderSentence(release.expected!), /reduces the visible material of the compartment/);
  assert.match(renderSentence(release.expected!), /prepared receiver receives material/);
  assert.match(renderSentence(charging.clause), /18 empty pixels, but SIC needs at most 9 empty pixels to test the release/);
  assert.match(renderSentence(charging.clause), /to increase the fill of the compartment/);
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

test('repeat, reversal and restoration locate all three fields once and preserve the comparison order', () => {
  const fields = [
    { id: 'left', bbox: [5, 4, 7, 6] as NativeBox },
    { id: 'right', bbox: [14, 4, 16, 6] as NativeBox },
    { id: 'reserve', bbox: [8, 17, 12, 18] as NativeBox },
  ];
  const inverse = { point: [2, 12] as NativePoint, bbox: [1, 11, 3, 13] as NativeBox };
  for (const phase of ['repeat', 'reverse', 'restore'] as const) {
    const choice = fieldIsolationChoice({ ...local, phase, fields, inverse }, phase === 'repeat' ? target : inverse, [beforeRef]);
    assert.ok(captureChoiceRationale(choice, capturedAt));
    const why = renderSentence(choice.clause), check = renderSentence(choice.expected!);
    for (const text of [why, check]) for (const site of ['pixel (7, 6)', 'pixel (16, 6)', 'pixel (11, 18)']) {
      assert.equal(text.split(site).length, 2, text);
    }
    if (phase === 'repeat') {
      assert.match(check, /directions of the changes.*earlier directions.*appearance of each field.*its earlier appearance/);
      assert.match(why, /changes repeat.*depend on the current appearance of each field/);
    } else if (phase === 'reverse') {
      assert.match(why, /size.*matches.*size.*their patterns differ/);
      assert.match(check, /match their recorded appearances after the first click/);
    } else {
      assert.match(check, /match their initial appearances/);
      assert.match(why, /restore their initial appearances\. SIC needs a control to keep a field unchanged during the next trial\./);
      assert.doesNotMatch(why, /align|pixel \(51, 34\)/);
    }
  }
});

test('restoration names only the acquired aligned field and never offers an unproved isolation trial', () => {
  const fields = [5, 12, 18].map((x, index) => ({ id: 'field-' + index,
    bbox: [x, 7, x + 2, 10] as NativeBox, axis: 1, side: 0, fill_palette: 2, alternative_fill_palette: 0 }));
  const initial = rows(), once = rows();
  for (const field of fields) for (let x = field.bbox[0]; x <= field.bbox[2]; x++) once[10]![x] = 2;
  const history = [fieldStates(initial, fields), fieldStates(once, fields)];
  const restored = measureIsolationReturn({ ...local, phase: 'restore', fields, history }, target,
    once, initial, fields, beforeRef, afterRef, 'field_comparison_supported', 'isolate', undefined,
    { gate: target, other: 'field-1' })!;
  assert.ok(readFieldIsolationReturn(restored, beforeRef, afterRef));
  const text = renderSentence(composeFieldIsolationReturn(restored));
  assert.match(text, /Each field matched its initial appearance/);
  assert.match(text, /aligns with the field at pixel \(14, 9\).*to preserve the field at pixel \(14, 9\)/);
  assert.doesNotMatch(text, /other field|preserve the field at pixel \((7|20), 9\)/);
  for (const evidence of [
    { ...restored, alignedControl: undefined },
    { ...restored, alignedControl: { point: target.point, field: target.bbox } },
    { ...restored, outcome: 'field_prediction_refuted' },
    { ...restored, completion: { level: 1, animationFrame: 1 } },
    { ...restored, fields: restored.fields.map((field, i) => i === 0 ? { ...field, reference: undefined } : field) },
  ]) assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(evidence)), /SIC can test/);
});

test('an effect-only winning witness keeps the exact winning condition open', () => {
  const result = measureIsolationReturn({ ...local, phase: 'serve' }, target, rows(), rows(), [], beforeRef, afterRef,
    'isolated_field_preserved', undefined, { level: 1, animationFrame: 2, effectOnly: true });
  assert.ok(result);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /SIC completed level 1/);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /exact condition of the completion remains unconfirmed/);
});


function paintGate(board: number[][], point: NativePoint, opened: boolean) {
  const [x, y] = point;
  for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 2; xx++) board[yy]![xx] = 0;
  const offsets = [[-2, -1], [-2, 0], [-2, 1], [-1, 0], [2, -1], [2, 0], [2, 1], [1, 0]];
  for (const [dx, dy] of offsets) board[y + (opened ? dy! : dx!)]![x + (opened ? dx! : -dy!)] = 4;
}
const gateAt = (x: number, y: number) => ({ bbox: [x - 2, y - 1, x + 2, y + 1] as NativeBox,
  point: [x, y] as NativePoint, orientation: 'horizontal' });
function supplyFixture(buffered = true) {
  const board = rows(), stock = { box: [1, 1, 8, 1] as NativeBox, palette: 2 };
  const receiver1 = { box: [14, 3, 16, 5] as NativeBox, empty: 0, gate: gateAt(19, 9) };
  const receiver2 = { box: [18, 3, 20, 5] as NativeBox, empty: 0, gate: gateAt(19, 13) };
  const relay = { box: [5, 6, 13, 7] as NativeBox, empty: 0, gate: gateAt(3, 12) };
  const layout: SupplyLayout = buffered
    ? { buffered: true, stock, relay, pump: target, receivers: [receiver1, receiver2], openOrientation: 'horizontal', lossOutlets: [] }
    : { buffered: false, stock, relay, pump: target, receivers: [receiver1, receiver2], openOrientation: 'horizontal' };
  for (let x = 1; x <= 8; x++) board[1]![x] = 2;
  paintGate(board, receiver1.gate.point, true); paintGate(board, receiver2.gate.point, true);
  if (!buffered) paintGate(board, relay.gate.point, true);
  return { board, layout, stock, relay, receiver1, receiver2 };
}
function setStorage(board: number[][], empty: number) {
  let filled = 18 - empty;
  for (let y = 7; y >= 6; y--) for (let x = 5; x <= 13; x++) board[y]![x] = filled-- > 0 ? 2 : 0;
}
function setStock(board: number[][], remaining: number) {
  for (let x = 1; x <= 8; x++) board[1]![x] = x <= remaining ? 2 : 0;
}

test('serve repeats only after a changed active field and a preserved isolated field, including reservoir-only progress', () => {
  const fields = [
    { id: 'active', bbox: [10, 10, 13, 15] as NativeBox, axis: 1, side: 0, fill_palette: 2, alternative_fill_palette: 0 },
    { id: 'isolated', bbox: [17, 10, 20, 15] as NativeBox, axis: 1, side: 0, fill_palette: 2, alternative_fill_palette: 0 },
    { id: 'reserve', bbox: [2, 20, 7, 21] as NativeBox, axis: 0, side: 1, fill_palette: 2, alternative_fill_palette: 0 },
  ];
  const first = rows(), second = rows();
  for (let y = 20; y <= 21; y++) for (let x = 2; x <= 7; x++) { first[y]![x] = 2; if (x < 6) second[y]![x] = 2; }
  const serve = { ...local, phase: 'serve' as const, fields, other: 'isolated', gate: target, history: [fieldStates(first, fields)] };
  const actual = measureIsolationReturn(serve, target, first, second, fields, beforeRef, afterRef, 'field_comparison_supported', 'serve')!;
  assert.ok(readFieldIsolationReturn(actual, beforeRef, afterRef));
  assert.equal(actual.fields.filter(field => field.changed).length, 1);
  assert.match(renderSentence(composeFieldIsolationReturn(actual)), /SIC can repeat Click/);
  const next = fieldIsolationChoice({ ...serve, previousServe: actual }, target, [afterRef]);
  assert.ok(captureChoiceRationale(next, { ...capturedAt, observationRef: afterRef, sequence: 1 }));
  assert.match(renderSentence(next.clause), /earlier return preserved the field/);
  assert.match(renderSentence(next.expected!), /changes or the field/);
  assert.doesNotMatch(renderSentence(fieldIsolationChoice({ ...serve, previousServe: { ...actual, afterRef: 'foreign' } }, target, [afterRef]).clause),
    /earlier return preserved/);
  const unchanged = measureIsolationReturn(serve, target, first, first, fields, beforeRef, afterRef, 'field_comparison_supported', 'serve')!;
  assert.match(renderSentence(composeFieldIsolationReturn(unchanged)), /SIC must stop the test/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(unchanged)), /can repeat/);
  second[15]![17] = 2;
  const broken = measureIsolationReturn(serve, target, first, second, fields, beforeRef, afterRef, 'field_prediction_refuted')!;
  assert.match(renderSentence(composeFieldIsolationReturn(broken)), /SIC must stop the test/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(broken)), /can repeat/);
  const rotation = measureIsolationReturn({ ...serve, phase: 'isolate' }, target, first, first, fields, beforeRef, afterRef, 'field_comparison_supported', 'serve')!;
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(rotation)), /can repeat|preserved the field/);
});

test('priming a relay is separate from receiving material, and only the remaining prepared receiver is named', () => {
  const { board, layout, receiver1, receiver2, relay } = supplyFixture(false), second = structuredClone(board);
  setStock(second, 4); setStorage(second, 9);
  const choice: SupplyChoice = { kind: 'deliver', target };
  const result = measureSupplyReturn(choice, layout, board, second, beforeRef, afterRef, 'observed_stock_delivered_to_a_basin')!;
  assert.equal(result.controlsReady, true);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /fill of the relay.*increased/);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /Material moved from the source.*into the relay/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(result)), /into the receiver/);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /did not receive material/);
  assert.match(renderSentence(composeFieldIsolationReturn(result)), /SIC can use Click.*to fill the relay/);
  const waiting = fieldSupplyChoice(supplyChoiceFacts(board, layout, choice), [beforeRef])!;
  assert.match(renderSentence(waiting.expected!), /fills the relay.*or the receiver/);
  for (let y = 3; y <= 5; y++) for (let x = 14; x <= 16; x++) second[y]![x] = 2;
  setStorage(second, 0); paintGate(second, receiver1.gate.point, false);
  const pending = fieldSupplyChoice(supplyChoiceFacts(second, layout, choice), [afterRef])!;
  assert.match(renderSentence(pending.clause), /receiver at pixel \(20, 5\)/);
  assert.doesNotMatch(renderSentence(pending.clause), /receiver at pixel \(16, 5\)/);
  const established = fieldSupplyChoice(supplyChoiceFacts(board, layout, { kind: 'open_relay', target: relay.gate },
    { relayBasis: { extent: [9, 2], calibrationRef: beforeRef } }), [afterRef, beforeRef])!;
  assert.match(renderSentence(established.clause), /size of the relay.*matches the size of the measured relay/);
  assert.doesNotMatch(renderSentence(established.clause), /control.*transferred/);
  assert.ok(fieldSupplyReturnFocus(result, target.bbox).some(item => JSON.stringify(item.box) === JSON.stringify(receiver2.gate.bbox)));
});

test('release Check names origin loss and an inclusive alternative between prepared receivers', () => {
  const { board, layout } = supplyFixture();
  setStorage(board, 9);
  const choice = fieldSupplyChoice(supplyChoiceFacts(board, layout, { kind: 'test_release', target }), [beforeRef])!;
  const expected = renderSentence(choice.expected!);
  assert.match(expected, /reduces the visible material of the compartment/);
  assert.match(expected, /receiver at pixel \(16, 5\) receives material or the receiver at pixel \(20, 5\) receives material/);
  const changed = structuredClone(board); setStock(changed, 4); changed[5]![14] = 2;
  const received = measureSupplyReturn({ kind: 'deliver', target }, layout, board, changed, beforeRef, afterRef, 'observed_stock_delivered_to_a_basin')!;
  const text = renderSentence(composeFieldIsolationReturn(received));
  assert.match(text, /into the receiver at pixel \(16, 5\)/);
  assert.doesNotMatch(text, /into the receiver at pixel \(20, 5\)/);
});

test('fewer empty pixels mean increased storage fill, with the exact threshold controlling the next question', () => {
  const { board, layout } = supplyFixture(), second = structuredClone(board);
  setStock(second, 2); setStorage(second, 9);
  const choice: SupplyChoice = { kind: 'charge_storage', target };
  const actual = measureSupplyReturn(choice, layout, board, second, beforeRef, afterRef, 'storage_charge_observed_without_outlet_transfer')!;
  assert.ok(readFieldIsolationReturn(actual, beforeRef, afterRef));
  assert.equal(actual.releaseLimit, 9); assert.equal(actual.controlsReady, true);
  const text = renderSentence(composeFieldIsolationReturn(actual));
  assert.match(text, /from 18 empty pixels to 9 empty pixels/);
  assert.match(text, /fill of the compartment.*increased/);
  assert.match(text, /compartment meets the limit of 9 empty pixels/);
  assert.match(text, /SIC can use Click.*to test the release/);
  assert.doesNotMatch(text, /Material moved.*into the receiver|6 pixels.*9 pixels/);
  setStorage(second, 10);
  const below = measureSupplyReturn(choice, layout, board, second, beforeRef, afterRef, 'storage_charge_observed_without_outlet_transfer')!;
  assert.match(renderSentence(composeFieldIsolationReturn(below)), /10 empty pixels exceed the limit of 9 empty pixels/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(below)), /to test the release/);
  const clipped = structuredClone(actual); (clipped as any).releaseLimit = -1;
  assert.equal(readFieldIsolationReturn(clipped, beforeRef, afterRef), undefined);
});

test('a release retry cites the immediately preceding unresolved return and survives record/restore', async () => {
  const { board, layout } = supplyFixture(), second = structuredClone(board);
  setStorage(board, 9); setStorage(second, 9); setStock(second, 4);
  const choice: SupplyChoice = { kind: 'test_release', target };
  const calibrationRef = 'clarity:epoch:0:revision:0:frame:0011223344556677';
  const relayBasis = { extent: [9, 2] as const, calibrationRef };
  const producer = createSicFieldIsolation(), prior = { epoch: 1, layout, refs: [beforeRef, calibrationRef], stopped: false, relayBasis };
  producer.restore!({ state: null, supply: { relay: [9, 2], receiver: [3, 3], stock: [8, 1], pump: [3, 3],
    openOrientation: 'horizontal', completed: 0, refs: [calibrationRef, beforeRef], relayBasis }, distribution: prior });
  const before = { observation_ref: beforeRef, level_epoch: 1, levels_completed: 0, state: 'NOT_FINISHED' } as any;
  const after = { ...before, observation_ref: afterRef };
  const proposal = { distribution: prior, choice, needId: 'test' } as any;
  await producer.record!(before, after, { action_ref: 'ACTION6', data: { x: 3, y: 3 } }, board, second, proposal, 0, [second]);
  const saved = producer.state!() as any, previousReturn = saved.distribution.previousReturn;
  assert.equal(previousReturn.afterRef, afterRef);
  assert.equal(saved.distribution.stopped, false);
  const restored = createSicFieldIsolation(); restored.restore!(structuredClone(saved));
  assert.deepEqual(restored.state!(), saved);
  const facts = supplyChoiceFacts(second, layout, choice, { previousReturn: (restored.state!() as any).distribution.previousReturn });
  const retry = fieldSupplyChoice(facts, [afterRef])!;
  assert.ok(captureChoiceRationale(retry, { ...capturedAt, observationRef: afterRef, sequence: 1 }));
  assert.match(renderSentence(retry.clause), /earlier return did not confirm the release/);
  assert.match(renderSentence(retry.clause), /at most 9 empty pixels to test the release/);
  assert.match(renderSentence(retry.clause), /kept 9 empty pixels, so SIC uses Click/);
  assert.doesNotMatch(renderSentence(fieldSupplyChoice({ ...facts, previousReturn: { ...previousReturn, afterRef: 'foreign' } }, [afterRef])!.clause),
    /earlier return did not confirm/);
  assert.doesNotMatch(renderSentence(fieldSupplyChoice(supplyChoiceFacts(second, layout, choice), [afterRef])!.clause),
    /earlier return did not confirm/);
  const measuredAfter = await measureNativeObservation({ frame_rows: second, frame_hash: 'fedcba9876543210',
    level: 1, state: 'NOT_FINISHED', levels_completed: 0, available_action_refs: ['ACTION6'] } as any, 1, 'clarity');
  const proposed = await restored.propose(measuredAfter, second, [], 1);
  assert.ok(proposed);
  const actualChoice = (proposed as any).steps[0].resolutionExplanation.choice;
  assert.ok(captureChoiceRationale(actualChoice, { ...capturedAt, observationRef: afterRef, sequence: 1 }));
  assert.match(renderSentence(actualChoice.clause), /earlier return did not confirm the release/);
  const graph = splitNativeState({ proposal: proposed, family: restored.state!() }, 'valv:retry');
  const hydrated = hydrateNativeState(graph.root, id => graph.fragments.find(fragment => fragment.id === id)) as any;
  assert.deepEqual(hydrated.proposal, proposed);
  assert.equal(hydrated.family.distribution.previousReturn.afterRef, afterRef);
  assert.equal(hydrated.family.distribution.relayBasis.calibrationRef, calibrationRef);
  restored.restore!(hydrated.family);
  const third = structuredClone(second); setStock(third, 2);
  const nextRef = 'clarity:epoch:1:revision:2:frame:8899aabbccddeeff';
  const recorded = await restored.record!(measuredAfter, { ...measuredAfter, revision: 2, observation_ref: nextRef },
    proposed.actions[0]!, second, third, hydrated.proposal, 0, [third]);
  const retained = splitNativeState({ record: recorded, family: restored.state!() }, 'valv:retry:return');
  const retainedAfter = hydrateNativeState(retained.root, id => retained.fragments.find(fragment => fragment.id === id)) as any;
  assert.equal(retainedAfter.family.distribution.previousReturn.afterRef, nextRef);
  assert.deepEqual(retainedAfter.record, recorded);
});

test('inlet appearance and paired branch states are read again from the return, never copied from the choice', () => {
  const { board, layout } = supplyFixture();
  if (layout.stored || !layout.buffered) throw Error('buffered fixture');
  const inlet = { box: [4, 11, 6, 13] as NativeBox, gate: gateAt(6, 16), peers: [gateAt(14, 16)] };
  const buffered: SupplyLayout = { ...layout, inlet };
  paintGate(board, inlet.gate.point, false); paintGate(board, inlet.peers[0]!.point, false);
  const opened = structuredClone(board); paintGate(opened, inlet.gate.point, true);
  const choice: SupplyChoice = { kind: 'open_relay', target: inlet.gate };
  const returned = measureSupplyReturn(choice, buffered, board, opened, beforeRef, afterRef, 'gate_changed_preserving_visible_stock_and_contents')!;
  assert.ok(readFieldIsolationReturn(returned, beforeRef, afterRef));
  assert.deepEqual(returned.peerBranches?.map(peer => [peer.before, peer.after]), [[false, false]]);
  assert.match(renderSentence(composeFieldIsolationReturn(returned)), /control at pixel \(15, 17\) stayed closed/);
  const wrong = structuredClone(opened); paintGate(wrong, inlet.peers[0]!.point, true);
  const violated = measureSupplyReturn(choice, buffered, board, wrong, beforeRef, afterRef, 'supply_return_contradicted')!;
  assert.equal(violated.controlsReady, false);
  assert.match(renderSentence(composeFieldIsolationReturn(violated)), /control at pixel \(15, 17\) opened/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(violated)), /control at pixel \(15, 17\) stayed closed/);
  const charged = structuredClone(opened); setStock(charged, 4); charged[11]![4] = 7;
  const primed = measureSupplyReturn({ kind: 'charge_storage', target }, buffered, opened, charged, beforeRef, afterRef, 'upstream_relay_primed_before_storage')!;
  assert.equal(primed.inlet?.changed, true);
  assert.match(renderSentence(composeFieldIsolationReturn(primed)), /appearance of the incoming relay at pixel \(6, 13\) changed/);
  assert.match(renderSentence(composeFieldIsolationReturn(primed)), /compartment.*kept 18 empty pixels/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(primed)), /Material moved/);
  const follow = fieldSupplyChoice(supplyChoiceFacts(charged, buffered, { kind: 'charge_storage', target },
    { previousReturn: primed }), [afterRef])!;
  assert.match(renderSentence(follow.clause), /earlier return changed the appearance of the relay/i);
  assert.match(renderSentence(follow.clause), /kept 18 empty pixels/);
  assert.doesNotMatch(renderSentence(follow.clause), /transfer.*receiver/);
  const missingChange = structuredClone(opened); setStock(missingChange, 4);
  const unresolved = measureSupplyReturn({ kind: 'charge_storage', target }, buffered, opened, missingChange, beforeRef, afterRef, 'upstream_relay_primed_before_storage')!;
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(unresolved)), /appearance of the incoming relay[^.]* changed/);
  assert.equal(readFieldIsolationReturn({ ...primed, inlet: { ...primed.inlet!, changed: false } }, beforeRef, afterRef), undefined);
  const focus = fieldSupplyReturnFocus(returned, inlet.gate.bbox);
  assert.ok(focus.some(item => JSON.stringify(item.box) === JSON.stringify(inlet.peers[0]!.bbox)));
  assert.ok(focus.some(item => JSON.stringify(item.box) === JSON.stringify(inlet.box)));
});

test('the selected patterned outlet stays identifiable among two branches', () => {
  const { board, layout } = supplyFixture();
  const closed = { box: [0, 21, 4, 23] as NativeBox, gate: gateAt(3, 18) };
  const opened = { box: [11, 21, 15, 23] as NativeBox, gate: gateAt(13, 18) };
  paintGate(board, closed.gate.point, false); paintGate(board, opened.gate.point, true);
  const withLoss: SupplyLayout = { ...layout, lossOutlets: [closed, opened] };
  const choice = chooseSupplyCommand(board, withLoss)!;
  assert.equal(choice.kind, 'close_loss');
  assert.deepEqual(choice.target.point, opened.gate.point);
  const why = renderSentence(fieldSupplyChoice(supplyChoiceFacts(board, withLoss, choice), [beforeRef])!.clause);
  assert.match(why, /patterned outlet at pixel \(14, 23\)/);
  assert.doesNotMatch(why, /patterned outlet at pixel \(3, 23\)/);
});


test('a contradicted supply return stops the producer and cannot authorize another charge or protective closure', async () => {
  const { board, layout, receiver1 } = supplyFixture(), producer = createSicFieldIsolation();
  const prior = { epoch: 1, layout, refs: [beforeRef], stopped: false };
  const before = { observation_ref: beforeRef, level_epoch: 1, levels_completed: 0, state: 'NOT_FINISHED' } as any;
  const after = { ...before, observation_ref: afterRef };
  const returned = await producer.record!(before, after, { action_ref: 'ACTION6', data: { x: 3, y: 3 } }, board, board,
    { distribution: prior, choice: { kind: 'charge_storage', target }, needId: 'test' } as any, 0, [board]);
  const measured = (returned as any).resolutionObservation;
  assert.equal((producer.state!() as any).distribution.stopped, true);
  assert.equal(measured.outcome, 'supply_return_contradicted');
  assert.equal(measured.controlsReady, true);
  const text = renderSentence(composeFieldIsolationReturn(measured));
  assert.match(text, /did not support the prediction/);
  assert.doesNotMatch(text, /SIC can use|SIC can close/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn({ ...measured, outcome: 'unknown_return' })), /SIC can use|SIC can close/);
  const filled = structuredClone(board);
  for (let y = 3; y <= 5; y++) for (let x = 14; x <= 16; x++) filled[y]![x] = 2;
  const failed = measureSupplyReturn({ kind: 'deliver', target }, layout, board, filled, beforeRef, afterRef, 'supply_return_contradicted')!;
  assert.equal(failed.receiverGates?.find(gate => JSON.stringify(gate.box) === JSON.stringify(receiver1.gate.bbox))?.full, true);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(failed)), /SIC can close/);
  const direct = supplyFixture(false), saturated = structuredClone(direct.board);
  setStock(saturated, 4);
  for (let y = 3; y <= 5; y++) for (let x = 14; x <= 16; x++) saturated[y]![x] = 2;
  const accepted = measureSupplyReturn({ kind: 'deliver', target }, direct.layout, direct.board, saturated, beforeRef, afterRef, 'receiver_saturation_observed')!;
  assert.match(renderSentence(composeFieldIsolationReturn(accepted)), /SIC can close the control/);
  assert.ok(fieldSupplyReturnFocus(accepted, target.bbox).some(item => JSON.stringify(item.box) === JSON.stringify(receiver1.gate.bbox)));
});

test('relay calibration retains its actual earlier return across the level boundary and restore', async () => {
  const { board, layout, stock, relay, receiver1, receiver2 } = supplyFixture(false);
  const calibrationBefore = 'clarity:epoch:1:revision:7:frame:0123456789abcdef';
  const calibrationAfter = 'clarity:epoch:1:revision:8:frame:fedcba9876543210';
  const boundary = 'clarity:epoch:2:revision:9:frame:0011223344556677';
  const calibration = { basins: [relay, receiver1, receiver2], stock, relay: relay.box, receivers: [receiver1.box],
    openOrientation: 'horizontal', refs: [calibrationBefore, calibrationAfter] };
  const producer = createSicFieldIsolation();
  const before = { observation_ref: calibrationAfter, level_epoch: 1, levels_completed: 0, state: 'NOT_FINISHED' } as any;
  const after = { ...before, observation_ref: boundary, level_epoch: 2, levels_completed: 1 };
  await producer.record!(before, after, { action_ref: 'ACTION6', data: { x: 3, y: 3 } }, board, board,
    { local: { ...local, phase: 'serve', supplyCalibration: calibration }, target, needId: 'test' } as any, 0, [board]);
  const saved = producer.state!() as any;
  assert.deepEqual(saved.supply.refs, [calibrationBefore, calibrationAfter, boundary]);
  assert.deepEqual(saved.supply.relayBasis, { extent: [9, 2], calibrationRef: calibrationAfter });
  const restored = createSicFieldIsolation(); restored.restore!(structuredClone(saved));
  assert.deepEqual(restored.state!(), saved);
  const facts = supplyChoiceFacts(board, layout, { kind: 'open_relay', target: relay.gate },
    { relayBasis: (restored.state!() as any).supply.relayBasis });
  const why = fieldSupplyChoice(facts, [boundary, calibrationBefore, calibrationAfter])!;
  assert.ok(captureChoiceRationale(why, { ...capturedAt, observationRef: boundary, level: 2, sequence: 9 }));
  assert.match(renderSentence(why.clause), /earlier return supported the role of the relay/);
  const serialized = JSON.stringify(why.clause);
  assert.ok(serialized.includes(calibrationAfter));
  assert.ok(!serialized.includes(boundary));
  const foreign = fieldSupplyChoice({ ...facts, relayBasis: { extent: [9, 2], calibrationRef: boundary } }, [boundary])!;
  assert.doesNotMatch(renderSentence(foreign.clause), /earlier return supported/);
  const missing = fieldSupplyChoice(supplyChoiceFacts(board, layout, { kind: 'open_relay', target: relay.gate }), [boundary])!;
  assert.doesNotMatch(renderSentence(missing.clause), /earlier return supported/);
});


test('uniform capacity is distinct from open gates, and a changed receiver breaks the group', () => {
  const { board, layout, receiver2 } = supplyFixture();
  const choice: SupplyChoice = { kind: 'charge_storage', target };
  const why = (rows: number[][]) => renderSentence(fieldSupplyChoice(supplyChoiceFacts(rows, layout, choice), [beforeRef])!.clause);
  assert.match(why(board), /Both receivers are open at pixel \(16, 5\) and pixel \(20, 5\)/);
  assert.match(why(board), /Each receiver has 9 empty pixels/);
  const closed = structuredClone(board);
  paintGate(closed, receiver2.gate.point, false);
  assert.doesNotMatch(why(closed), /Both receivers are open|Each receiver/);
  const unequal = structuredClone(board); unequal[5]![18] = 2;
  assert.match(why(unequal), /receiver at pixel \(20, 5\) has 8 empty pixels/);
  assert.doesNotMatch(why(unequal), /Each receiver/);

  const opened = measureSupplyReturn({ kind: 'open_receiver', target: receiver2.gate }, layout,
    closed, board, beforeRef, afterRef, 'gate_changed_preserving_visible_stock_and_contents')!;
  const kept = renderSentence(composeFieldIsolationReturn(opened));
  assert.match(kept, /control at pixel \(20, 14\) opened/i);
  assert.match(kept, /receivers at pixel \(16, 5\) and pixel \(20, 5\) stayed unchanged/);
  assert.match(kept, /Each receiver kept 9 empty pixels/);
  assert.doesNotMatch(kept, /receivers are open/);
  const moved = structuredClone(unequal); moved[5]![18] = 0; moved[5]![19] = 2;
  const shuffled = measureSupplyReturn(choice, layout, unequal, moved, beforeRef, afterRef, 'supply_return_contradicted')!;
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(shuffled)), /Each receiver|did not receive material/);
  const changeOnly = structuredClone(board);
  changeOnly[3]![14] = 2; changeOnly[3]![18] = 2;
  const movedButSameCount = structuredClone(changeOnly);
  movedButSameCount[3]![14] = 0; movedButSameCount[4]![14] = 2;
  const rearranged = measureSupplyReturn(choice, layout, changeOnly, movedButSameCount, beforeRef, afterRef,
    'supply_return_contradicted')!;
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(rearranged)), /Each receiver|did not receive material/);
  const damaged = { ...opened, receiverGates: opened.receiverGates!.slice(1) };
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn(damaged)), /Each receiver/);
});

test('the preceding charge explains why the limit now permits a trial only on the matching return', () => {
  const { board, layout } = supplyFixture(), second = structuredClone(board);
  setStock(second, 4); setStorage(second, 9);
  const previous = measureSupplyReturn({ kind: 'charge_storage', target }, layout, board, second,
    beforeRef, afterRef, 'storage_charge_observed_without_outlet_transfer')!;
  const choice: SupplyChoice = { kind: 'test_release', target };
  const facts = supplyChoiceFacts(second, layout, choice, { previousReturn: previous });
  const why = (retained: typeof previous) =>
    renderSentence(fieldSupplyChoice({ ...facts, previousReturn: retained }, [afterRef])!.clause);
  assert.match(why(previous), /earlier return left 9 empty pixels in the compartment.*so SIC uses Click.*test the release/i);
  for (const other of [{ ...previous, afterRef: 'foreign' }, { ...previous, outcome: 'supply_return_contradicted' },
    { ...previous, releaseLimit: 10 }, { ...previous, controlsReady: false },
    { ...previous, completion: { level: 1, animationFrame: 1 } },
    { ...previous, contents: previous.contents.map(part => part.role === 'compartment' ? { ...part, to: 10 } : part) }]) {
    assert.doesNotMatch(why(other), /earlier return/i);
  }
  const unresolved = measureSupplyReturn({ kind: 'charge_storage', target }, layout, board, second,
    beforeRef, afterRef, 'stock_decreased_without_resolved_storage_rise')!;
  assert.doesNotMatch(why(unresolved), /did not confirm the destination/);
});

test('a simultaneous gain requires each receiver and the old-board pair, and stops at completion', () => {
  const { board, layout } = supplyFixture(), second = structuredClone(board);
  setStorage(board, 0); setStorage(second, 9);
  second[5]![14] = 2; second[5]![18] = 2;
  const trial: SupplyChoice = { kind: 'test_release', target };
  const measured = () => measureSupplyReturn(trial, layout, board, second, beforeRef, afterRef,
    'stored_supply_released_to_receivers', { level: 1, beforeAnimationFrame: 2, animationFrame: 3 })!;
  const both = renderSentence(composeFieldIsolationReturn(measured()));
  assert.match(both, /Compare frame 2 with frame 3/);
  assert.match(both, /Each receiver changed from 9 empty pixels to 8 empty pixels/);
  assert.match(both, /into the receivers at pixel \(16, 5\) and pixel \(20, 5\)/);
  assert.doesNotMatch(both, /SIC can|SIC must/);
  assert.doesNotMatch(renderSentence(composeFieldIsolationReturn({ ...measured(), completion: undefined })), /Each receiver changed/);
  second[5]![18] = 0;
  const one = renderSentence(composeFieldIsolationReturn(measured()));
  assert.match(one, /into the receiver at pixel \(16, 5\)/);
  assert.doesNotMatch(one, /Each receiver|into the receivers|into the receiver at pixel \(20, 5\)/);
});
