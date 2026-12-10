import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { createSicPeriodicProfileAlignment } from '../src/sic/periodic-profile-alignment.ts';
import { capturePeriodicProfileReturn, composePeriodicProfileReturn, periodicProfileExplanation, readPeriodicProfileReturn,
  samePeriodicProfileLayout, type PeriodicProfileLayout } from '../src/sic/periodic-profile-explanation.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-periodic-profile-choice-f.json.gz', import.meta.url))).toString());
const sample = (sequence: number) => fixture.samples.find((s: any) => s.sequence === sequence);
// Landmark boxes and colors are synthetic. These three gauge columns are the
// unique columns satisfying both F41 and F44 recorded before/after sum vectors.
const layout: PeriodicProfileLayout = { selectors: [[2, 2, 5, 4], [9, 2, 12, 4], [16, 2, 19, 4]],
  buttons: [[43, 0, 51, 6], [54, 0, 62, 6]], colors: [7, 8, 9], top: 8, bottom: 48,
  gauges: [11, 33, 54].map((x, i) => ({ x, base: 61, height: [7, 2, 3][i]!, box: [x - 4, 61 - [7, 2, 3][i]!, x + 4, 61] })) };
const observation = (sequence: number) => ({ observation_ref: sample(sequence).decisionRef, level_epoch: 6, levels_completed: 5, state: 'NOT_FINISHED' }) as NativeObservation;
const rotate = (profile: number[], amount: number) => profile.map((_, x) => profile[((x - amount) % profile.length + profile.length) % profile.length]!);
const current = (f: any) => ({ profiles: f.profiles, selected: f.previousSelected, totals: f.totals });
const control = (sequence: number) => ({ action_ref: sample(sequence).facts.input, data: sequence === 44 ? { x: 47, y: 3 } : {} });
const result = (sequence: number) => {
  const s = sample(sequence), f = s.facts, before = observation(sequence);
  return capturePeriodicProfileReturn({ before, after: { ...before, observation_ref: before.observation_ref.replace(`revision:${sequence}`, `revision:${sequence + 1}`),
    ...(sequence === 44 ? { state: 'WIN', levels_completed: 6 } : {}) }, layout, previous: current(f),
    returned: { profiles: f.profiles.map((profile: number[], i: number) => rotate(profile, f.shifts[i])), selected: f.selected, totals: f.predicted },
    expectedShifts: f.shifts, expectedSelected: f.selected, frameIndex: sequence === 44 ? 2 : null,
    reverseWasKnown: f.reverseConfirmed, reverseTestedHere: f.left, routeNeedsReverse: f.conditionalReverse });
};
const text = (f: ReturnType<typeof result>) => {
  const clause = composePeriodicProfileReturn(f); assert.ok(isReasoningClause(clause)); return renderSentence(clause);
};

test('F41 preserves the temporary gap increase, complete conditional continuation and a separate Check', () => {
  const s = sample(41), facts = { ...s.facts, layout, control: control(41) }, copy = structuredClone(facts);
  const choice = periodicProfileExplanation(facts, s.locations.knownCitedEvidence);
  assert.deepEqual(facts, copy);
  assert.ok(captureChoiceRationale(choice, { observationRef: s.decisionRef, sequence: 40, level: 6, stepIndex: 0 }));
  const why = renderSentence(choice.clause), check = renderSentence(choice.expected!);
  assert.match(why, /gap from 10 pixels to 12 pixels/);
  assert.match(why, /shortest route of 4 commands/);
  assert.match(why, /remaining sequence uses Right, Click at pixel \(48, 4\), and Click at pixel \(48, 4\)/);
  assert.match(why, /if the leftmost button.*reverses the measured shifts/);
  assert.match(check, /3 of 7 pixels/); assert.match(check, /1 of 2 pixels/); assert.match(check, /10 of 3 pixels/);
});

test('F41 observed values verify only the current shift while the later reverse remains unconfirmed', () => {
  const f = result(41);
  assert.ok(readPeriodicProfileReturn(f, f.beforeRef, f.afterRef));
  assert.deepEqual(f.actualShifts, [1, 0, 0]);
  assert.equal(f.predictionMatched, true);
  assert.equal(f.reverseTestedHere, false); assert.equal(f.remainingReverseUnconfirmed, true);
  const observed = text(f);
  assert.match(observed, /rightward shift of 1 column/);
  assert.match(observed, /3 of 7 pixels/); assert.match(observed, /1 of 2 pixels/); assert.match(observed, /10 of 3 pixels/);
  assert.match(observed, /supports the prediction of the current step/);
  assert.match(observed, /reverse shift.*remains unconfirmed/);
  assert.doesNotMatch(observed, /all targets|completion of level/);
});

test('F44 terminal readings are retained independently of official progress', () => {
  const f = result(44);
  assert.ok(readPeriodicProfileReturn(f, f.beforeRef, f.afterRef));
  assert.deepEqual(f.actualShifts, [-1, -2, -3]);
  assert.deepEqual(f.returned!.totals, [7, 2, 3]);
  assert.equal(f.completedLevel, 6); assert.equal(f.frameIndex, 2);
  const observed = text(f);
  assert.match(observed, /^Frame 3 shows the following return\./);
  for (const n of [1, 2, 3]) assert.match(observed, new RegExp(`leftward shift of ${n} column`));
  assert.match(observed, /all 7 pixels/); assert.match(observed, /both pixels/); assert.match(observed, /all 3 pixels/);
  assert.match(observed, /game recorded the completion of level 6/);
});

test('a terminal record with no usable frame cannot turn the projected gauges into observed heights', () => {
  const s = sample(44), f = s.facts, family = createSicPeriodicProfileAlignment(), before = observation(44);
  const after = { ...before, observation_ref: before.observation_ref.replace('revision:44', 'revision:45'), levels_completed: 6, state: 'WIN' };
  const proposal = { local: { epoch: 6, layout, gain: f.gain, refs: [], stopped: false, leftReverseRef: before.observation_ref },
    current: current(f), step: { action: control(44), strategy: f.strategy, selected: f.selected, shifts: f.shifts, box: layout.buttons[0], routeLength: 1 }, needId: 'test' };
  for (const frames of [[], [[[0]]]]) {
    const record = family.record!(before, after, control(44), [], [], proposal as any, 0, frames) as any;
    const proof = readPeriodicProfileReturn(record.resolutionObservation, before.observation_ref, after.observation_ref);
    assert.ok(proof); assert.equal(proof.returned, null); assert.equal(proof.actualShifts, null);
    assert.match(text(proof), /does not confirm the height of the gauges/);
    assert.doesNotMatch(text(proof), /gauge at pixel.*shows|leftward shift/);
  }
});

test('the reader rejects forged totals, incompatible shifts and malformed samples', () => {
  const f = result(41), read = (value: unknown) => readPeriodicProfileReturn(value, f.beforeRef, f.afterRef);
  assert.equal(read({ ...f, afterRef: 'future' }), undefined);
  assert.equal(read({ ...f, returned: { ...f.returned, totals: [7, 2, 3] } }), undefined);
  assert.equal(read({ ...f, actualShifts: [-1, 0, 0] }), undefined);
  assert.equal(read({ ...f, returned: { ...f.returned, profiles: [null] } }), undefined);
  assert.equal(read({ ...f, returned: null, actualShifts: null, predictionMatched: true }), undefined);
  assert.equal(read({ ...f, reverseTestedHere: true }), undefined);
});

test('layout compatibility survives property reordering and rejects changed physical landmarks', () => {
  const reordered = JSON.parse(JSON.stringify(layout, Object.keys(layout).sort()));
  // Reorder the nested gauge records independently without dropping fields.
  reordered.gauges = layout.gauges.map(({ x, base, height, box }) => ({ box, height, base, x }));
  assert.notEqual(JSON.stringify(layout), JSON.stringify(reordered));
  assert.equal(samePeriodicProfileLayout(layout, reordered), true);
  for (const change of [
    (f: PeriodicProfileLayout) => { f.colors[0] = 15; },
    (f: PeriodicProfileLayout) => { f.gauges[0]!.height++; },
    (f: PeriodicProfileLayout) => { f.gauges[0]!.box[0]++; },
    (f: PeriodicProfileLayout) => { f.top++; },
    (f: PeriodicProfileLayout) => { f.selectors[0]![0]++; },
  ]) {
    const different = structuredClone(reordered); change(different);
    assert.equal(samePeriodicProfileLayout(layout, different), false);
  }
});

test('all 21 native records from 024 retain measured readings after canonical state serialization', async () => {
  const records = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-periodic-profile-02450a0b-records.json.gz', import.meta.url))).toString());
  assert.equal(records.sourceSha, '02450a0b3317f906996c48ea1f7df912b9d814ac');
  assert.equal(records.samples.length, 21);
  for (const row of records.samples) {
    const family = createSicPeriodicProfileAlignment();
    const recorded = await family.record!(row.before, row.after, row.proposal.step.action, row.first, row.second, row.proposal, 0, row.frames) as any;
    const returned = readPeriodicProfileReturn(recorded.resolutionObservation, row.before.observation_ref, row.after.observation_ref);
    assert.ok(returned?.returned, `A${row.action}: measured sample must survive native record`);
    assert.equal(returned.predictionMatched, true, `A${row.action}: public shifts must support the current step`);
    if (returned.completedLevel !== null) {
      assert.ok(returned.frameIndex !== null);
      assert.ok(text(returned).startsWith(`Frame ${returned.frameIndex + 1} shows the following return.`));
    }
    if (row.action === 41) {
      assert.deepEqual(returned.returned.totals, [3, 1, 10]);
      assert.deepEqual(returned.actualShifts, [1, 0, 0]);
      assert.equal(returned.remainingReverseUnconfirmed, true);
    }
    if (row.action === 24) {
      assert.deepEqual(returned.returned.totals, [0, 5]);
      assert.match(text(returned), /selection stayed unchanged/);
      assert.match(text(returned), /supports the shared shift/);
      assert.doesNotMatch(text(returned), /supports the prediction/);
      const changed = structuredClone(row.second);
      const [left, top] = row.proposal.local.layout.gauges[0].box;
      changed[top][left] = changed[0][0];
      const invalid = await createSicPeriodicProfileAlignment().record!(row.before, row.after, row.proposal.step.action,
        row.first, changed, row.proposal, 0, []) as any;
      assert.equal(invalid.resolutionObservation.returned, null, 'an empty gauge still needs its unchanged target geometry');
    }
    if (row.action === 25) {
      assert.match(text(returned), /heights of the gauges stayed unchanged/);
    }
    if (row.action === 43) {
      assert.deepEqual(returned.actualShifts, [-1, -2, -3]);
      assert.equal(returned.reverseTestedHere, true);
      assert.equal(returned.remainingReverseUnconfirmed, false);
    }
    if (row.action === 44) {
      assert.deepEqual(returned.returned.totals, [7, 2, 3]);
      assert.equal(returned.completedLevel, 6);
      assert.ok(returned.frameIndex !== null);
    }
  }
});


test('native A43 keeps every predicted gauge reading conditional on the untested reverse button', () => {
  const row = JSON.parse(readFileSync(new URL('./fixtures/sic-periodic-profile-599f4c67-inverse.json', import.meta.url), 'utf8'));
  assert.equal(row.sourceSha, '599f4c6785c1e1cefb8dbe58b7fac452e008109e');
  const frozen = structuredClone(row.facts);
  const choice = periodicProfileExplanation(row.facts, row.evidence.cited);
  assert.deepEqual(row.facts, frozen);
  assert.ok(captureChoiceRationale(choice, { observationRef: row.evidence.beforeRef, sequence: 42, level: 6, stepIndex: 0 }));
  assert.ok(isReasoningClause(choice.expected));
  const expected = choice.expected!;
  assert.equal(expected.kind, 'sentences');
  if (expected.kind !== 'sentences') assert.fail('a separate prediction is required');
  const conditional = expected.clauses[0]!;
  assert.equal(conditional.kind, 'link');
  if (conditional.kind !== 'link') assert.fail('the complete readings must be inside the conditional');
  assert.equal(conditional.relation, 'if');
  const rendered = renderSentence(expected);
  assert.match(rendered, /3 of 7 pixels.*and.*3 of 2 pixels.*and.*8 of 3 pixels if the leftmost button/);
  assert.match(rendered, /Check whether the leftmost button.*reverses the measured shifts/);
  assert.doesNotMatch(rendered, /already|confirmed/);
});
