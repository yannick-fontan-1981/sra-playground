import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { slotChoiceRationale, type SlotChoiceFacts } from '../src/sic/choice-family-rationales.ts';
import { slotStepChoice } from '../src/sic/choice-slot-step.ts';
import { recordSlotRevision, slotRevisionForChoice } from '../src/sic/slot-permutation.ts';
import { spatialPriority } from '../src/sic/spatial-priority.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC',
  '#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const observationRef = 'fixture:epoch:2:revision:19:frame:ee', measured = 'fixture:epoch:2:revision:13:frame:dd';
const refs = [observationRef, measured];
const read = (choice: ChoiceRationale) => {
  const captured = captureChoiceRationale(choice, { observationRef, level: 2, sequence: 18, stepIndex: 0 });
  assert.ok(captured?.expected);
  return { why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
};

// Pre-command facts from F actions 1, 2, 12, 19 and 189. References are synthetic.
const trial = { phase: 'measure', control: [4, 32], alternatives: 0, target: [12, 19], targetInk: 11, projected: false,
  selection: { novelAlignment: false, axis: null, covered: [], unmeasured: 2, order: 'left_then_top',
    alternatives: [{ point: [58, 32], newAlignment: false }] } } as const;
const finish = { phase: 'route', control: [31, 57], alternatives: 1, projected: true,
  routeLength: 1, targetCount: 3, matchesBefore: 0, matchesAfter: 3,
  movement: { from: [3, 12], to: [24, 51], ink: 11, target: [24, 51], clicks: 1 } } as const;
type Projection = NonNullable<Parameters<typeof slotStepChoice>[3]>;
const proof: Projection = { modelRef: measured, source: { point: [3, 12], ink: 11 },
  focus: { point: [24, 51], before: 9, predicted: 11 },
  marks: [9, 1, 2].map((before, i) => ({ point: [24 + i * 6, 51], wanted: 11, before, predicted: 11 })),
  milestone: { point: [24, 51], wanted: 11, clicks: 1 } };

test('an untested control measures an effect before any route can use it', () => {
  const { why, check } = read(slotStepChoice(trial, [observationRef]));
  assert.match(why, /mark at pixel \(13, 20\) needs yellow/);
  assert.match(why, /control at pixel \(5, 33\).*2 untested controls.*leftmost/);
  assert.match(why, /Test this control to measure/);
  assert.doesNotMatch(why, /projected|measured|uppermost/);
  assert.match(check, /position of each color after the click at pixel \(5, 33\) with its earlier position/);
});

test('resolve a real tie, prefer a novel axis, and reject an inconsistent order', () => {
  const tie = { ...trial, selection: { ...trial.selection, alternatives: [{ point: [4, 44], newAlignment: false }] } } as const;
  assert.match(read(slotStepChoice(tie, refs)).why, /uppermost/);
  const aligned = { ...trial, selection: { ...trial.selection, axis: 1, novelAlignment: true } };
  assert.match(read(slotStepChoice(aligned, refs)).why, /untested row/);
  for (const f of [{ ...trial, control: [59, 32] }, { ...trial, selection: undefined },
    { ...aligned, selection: { ...aligned.selection, covered: [1] } }] as SlotChoiceFacts[]) {
    assert.deepEqual(slotStepChoice(f, refs), slotChoiceRationale(f, refs));
  }
});

test('a spatial trial reports the visible marks and refuses an invented distance advantage', () => {
  const selection = { ...trial.selection, order: 'target_distance', focus: { origins: [[12,19],[18,19]], size: 2 },
    alternatives: [{ point: [1,32], newAlignment: false }] } as const;
  const facts = { ...trial, selection };
  const { why, check } = read(slotStepChoice(facts, refs));
  assert.match(why, /closest control to the average position of 2 visible marks/);
  assert.doesNotMatch(why, /leftmost|uppermost/);
  assert.match(check, /position of each color/);
  for (const bad of [
    { ...selection, focus: undefined }, { ...selection, focus: { ...selection.focus, size: 0 } },
    { ...selection, focus: { ...selection.focus, origins: [[18,19]] } },
    { ...selection, alternatives: [{ point: [17,32], newAlignment: false }] },
    { ...selection, alternatives: [{ point: [1,32], newAlignment: true }] },
  ] as SlotChoiceFacts['selection'][]) {
    const invalid = { ...facts, selection: bad };
    assert.deepEqual(slotStepChoice(invalid, refs), slotChoiceRationale(invalid, refs));
    assert.doesNotMatch(renderSentence(slotStepChoice(invalid, refs).clause), /closest|leftmost/);
  }
  const tie = { ...selection, alternatives: [{ point: [27,32], newAlignment: false }] } as const;
  assert.match(read(slotStepChoice({ ...facts, selection: tie }, refs)).why, /leftmost column.*tie/);
});

test('distance to marks respects translation, reflection and exact half-pixel ties', () => {
  for (const size of [1, 2, 3, 4]) for (let x = 1; x <= 20; x++) for (let y = 1; y <= 20; y++) {
    const compare = spatialPriority({ origins: [[1,5],[8,9]], size });
    const expected = Math.sign(compare([x,y], [7,7]));
    const moved = spatialPriority({ origins: [[6,7],[13,11]], size });
    const mirror = spatialPriority({ origins: [[31-size-1,5],[31-size-8,9]], size });
    assert.equal(Math.sign(moved([x+5,y+2], [12,9])), expected);
    assert.equal(Math.sign(mirror([30-x,y], [23,7])), expected);
  }
  const compare = spatialPriority({ origins: [[3,4]], size: 2 });
  assert.equal(compare([3,4],[4,5]), 0);
  assert.ok(compare([0,4],[6,5]) > 0);
});

test('the ambiguous control keeps both colors open at the discriminating slot', () => {
  const f = { phase: 'distinguish', control: [48, 26], alternatives: 2, projected: false,
    distinguishing: { position: [17, 26], colors: [1, 2] } } as const;
  const { why, check } = read(slotStepChoice(f, refs, measured));
  assert.match(why, /2 arrangements fit the earlier return from the control at pixel \(49, 27\).*2 different colors.*pixel \(18, 27\).*pixel \(49, 27\)/);
  assert.match(check, /light gray or it contains gray/);
  assert.deepEqual(slotStepChoice(f, refs), slotChoiceRationale(f, refs));
  assert.equal(slotStepChoice({ ...f, distinguishing: { position: [17, 26], colors: [1, 1] } }, refs, measured).expected, undefined);
});

test('the next slot and the eventual mark have separate locations and time horizons', () => {
  const f: SlotChoiceFacts = { phase: 'route', control: [4, 32], alternatives: 1, projected: false,
    routeLength: 4, targetCount: 1, matchesBefore: 0, matchesAfter: 0,
    movement: { from: [36, 19], to: [30, 19], ink: 11, target: [12, 19], clicks: 4 } };
  const p: Projection = { modelRef: measured, source: { point: [36, 19], ink: 11 },
    focus: { point: [30, 19], before: 15, predicted: 11 }, marks: [{ point: [12, 19], before: 2, wanted: 11, predicted: 10 }],
    milestone: { point: [12, 19], wanted: 11, clicks: 4 } };
  const { why, check } = read(slotStepChoice(f, refs, measured, p));
  assert.match(why, /from pixel \(37, 20\) to pixel \(31, 20\).*mark at pixel \(13, 20\) in 4 clicks/);
  assert.match(check, /\(31, 20\) contains yellow.*\(13, 20\) remains unmatched/);
});

test('omitting the shift would spoil a different mark from the next match', () => {
  const { why, check } = read(slotStepChoice({ control: [48, 26], alternatives: 1, phase: 'route',
    routeLength: 7, targetCount: 2, matchesBefore: 0, matchesAfter: 0, necessary: { target: [35, 26], wanted: 11, without: 9 } },
  refs, measured, { modelRef: measured, source: { point: [23, 26], ink: 11 }, focus: { point: [26, 26], before: 9, predicted: 11 },
    marks: [{ point: [35, 26], wanted: 11, before: 2, predicted: 10 }, { point: [35, 35], wanted: 11, before: 10, predicted: 10 }],
    milestone: { point: [35, 35], wanted: 11, clicks: 6 } }));
  assert.match(why, /\(36, 27\) would contain blue if SIC excluded this click.*\(36, 36\) in 6 clicks/);
  assert.match(check, /\(27, 27\) contains yellow.*0 matches among 2 marked slots/);
});

test('the last click predicts all three measured positions without claiming a win', () => {
  const { why, check } = read(slotStepChoice(finish, refs, measured, proof));
  assert.match(why, /measured controls can match all 3 marks in 1 click.*may move yellow from pixel \(4, 13\) to the mark at pixel \(25, 52\)/);
  assert.match(check, /all 3 marked slots contain yellow at pixel \(25, 52\), pixel \(31, 52\), and pixel \(37, 52\)/);
  assert.doesNotMatch(why + check, /completed|observed/);
});

test('a missing witness, incompatible source, or one wrong projected color removes the specialized wording', () => {
  const altered = structuredClone(proof);
  altered.marks[1]!.predicted = 1;
  for (const p of [undefined, altered, { ...proof, source: { ...proof.source, ink: 1 } },
    { ...proof, focus: { ...proof.focus, predicted: 8 } }, { ...proof, modelRef: 'unlinked' }]) {
    assert.deepEqual(slotStepChoice(finish, refs, measured, p), slotChoiceRationale(finish, refs));
  }
  assert.deepEqual(slotStepChoice(finish, [observationRef], measured, proof), slotChoiceRationale(finish, [observationRef]));
});

test('only a witnessed rejection of a unique operator explains the next trial', () => {
  const control = [49, 24] as const;
  const leg = { control, values: [1, 11], prediction: [11, 1] };
  const positions = [[18, 18] as const, [24, 18] as const];
  const prior = { key: control, evidence: measured, tried: [], permutations: [[1, 0]] };
  const local = { layout: 'same', count: 1, models: { '[49,24]': prior } };
  const model = { ...prior, permutations: [], evidence: observationRef };
  const revision = recordSlotRevision(local, leg, positions, [1, 11], model);
  assert.ok(revision);
  assert.deepEqual(revision.point, [18, 18]);
  const state = { ...local, revision, models: { '[49,24]': model } };
  const context = slotRevisionForChoice(state, observationRef, null);
  assert.ok(context);
  const explain = (r = context, evidence = refs) => read(slotStepChoice(trial, evidence, undefined, undefined, r)).why;
  assert.match(explain(), /control at pixel \(50, 25\) predicted yellow at pixel \(19, 19\), but the slot showed light gray.*found no route.*Test this control/);
  assert.deepEqual(leg.prediction, [11, 1]);
  for (const changed of [prior, { ...model, evidence: '' }, { ...model, key: trial.control }]) {
    assert.equal(recordSlotRevision(local, leg, positions, [1, 11], changed), undefined);
  }
  assert.equal(recordSlotRevision(local, leg, positions, [11, 1], model), undefined);
  assert.equal(recordSlotRevision(local, leg, positions, [1], model), undefined);
  assert.equal(recordSlotRevision(local, { ...leg, prediction: [11, 11] }, positions, [1, 11], model), undefined);
  assert.equal(slotRevisionForChoice({ ...state, layout: 'different' }, observationRef, null), undefined);
  assert.equal(slotRevisionForChoice({ ...state, models: local.models }, observationRef, null), undefined);
  assert.equal(slotRevisionForChoice(state, measured, null), undefined);
  for (const r of [{ ...context, remaining: 1 }, { ...context, predicted: 1 }, { ...context, control: trial.control },
    { ...context, returnRef: '' }, { ...context, path: [control] }]) assert.doesNotMatch(explain(r), /refuted/);
  assert.doesNotMatch(explain(context, [measured]), /refuted/);
});

test('a new path must actually use the fresh measurement and exclude the rejected operator', () => {
  const revision = { layout: 'board', control: [49, 24] as const, point: [18, 18] as const,
    predicted: 11, observed: 1, remaining: 0, returnRef: measured, measurements: [] };
  const model = { key: revision.control, evidence: measured, tried: [], permutations: [] };
  const local = { layout: 'board', count: 1, revision, models: { '[49,24]': model } };
  const fresh = { key: finish.control, evidence: observationRef, tried: [], permutations: [[1, 0]] };
  const next = recordSlotRevision(local, { control: finish.control, values: [1, 11], prediction: null },
    [[18, 18], [24, 18]], [11, 1], fresh);
  const state = { ...local, revision: next, models: { ...local.models, '[31,57]': fresh } };
  const r = slotRevisionForChoice(state, observationRef, [finish.control]);
  assert.ok(r);
  assert.match(read(slotStepChoice(trial, refs, undefined, undefined, { ...r, path: [] })).why,
    /measured the effect.*\(32, 58\).*found no route.*\(50, 25\)/);
  const latest = { ...proof, modelRef: observationRef };
  assert.match(read(slotStepChoice({ ...finish, projected: false }, refs, observationRef, latest, r)).why, /new route uses the measured control at pixel \(32, 58\)/);
  for (const context of [{ ...r, path: [revision.control] }, { ...r, path: [] },
    { ...r, measurements: [{ control: trial.control, returnRef: observationRef }] }]) {
    assert.doesNotMatch(read(slotStepChoice({ ...finish, projected: false }, refs, observationRef, latest, context)).why, /new route/);
  }
});
