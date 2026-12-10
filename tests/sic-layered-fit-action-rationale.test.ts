import assert from 'node:assert/strict';
import test from 'node:test';
import { layeredFitActionChoice, type LayeredFitActionFacts } from '../src/sic/choice-layered-fit-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const evidence = ['layered-test:epoch:6:revision:84:frame:abc', 'layered-test:epoch:6:revision:76:frame:def'];
const palette = Array<string>(16).fill('#11161C');
palette[8] = '#F06B65'; palette[14] = '#77CB93';
const pane: LayeredFitActionFacts['currentPane'] = { color: 8, box: [13, 0, 36, 17], points: [[24, 8], [13, 0], [36, 17]] };
const selection: LayeredFitActionFacts = {
  stage: 'select', shared: false, clipped: true, measuredStep: null, paneIndex: 0, panes: 2,
  independent: false, compatibleModels: 1, routeLength: 0, minimumCost: null, targetCount: 56, occluded: 0,
  outline: pane.points, fitBasis: null,
  scene: { panes: [pane, { color: 14 }], canvas: [27, 18, 36, 27], reference: [50, 50, 59, 59] },
  selected: { pane, marker: null, remaining: [] }, command: { action_ref: 'ACTION6', data: { x: 24, y: 8 } },
  currentPane: pane, marker: null, sharedStep: null, completesOverlap: false,
};
const read = (facts: LayeredFitActionFacts) => {
  const choice = layeredFitActionChoice(facts, evidence);
  assert.ok(choice?.expected);
  assert.ok(captureChoiceRationale(choice, { observationRef: evidence[0]!, sequence: 83, level: 6, stepIndex: 0 }));
  return { why: renderSentence(choice.clause, palette), check: renderSentence(choice.expected, palette), facts: choice.facts };
};

test('selection names the actual layer and click while preserving independent-control uncertainty', () => {
  const result = read(selection);
  assert.match(result.why, /red layer.*reference pattern/);
  assert.match(result.why, /Click at pixel \(25, 9\) can test the independent selection of the red layer/);
  assert.match(result.check, /selection mark appears on the red layer/);
  assert.match(result.check, /other layers stay in place/);
  assert.doesNotMatch(result.check, /matches the reference/);
  assert.deepEqual(result.facts.command, selection.command);
});

test('a clipped measurement names its input and tracked mark without promising a recovered outline', () => {
  const result = read({ ...selection, stage: 'measure', command: { action_ref: 'ACTION2', data: {} },
    marker: [25, 8], selected: { pane, marker: [25, 8], remaining: [] } });
  assert.match(result.why, /Use Down to measure the displacement of the red layer/);
  assert.match(result.why, /selection mark at pixel \(26, 9\)/);
  assert.match(result.why, /may reveal the clipped outline/);
  assert.match(result.check, /visible outline of the red layer/);
  assert.doesNotMatch(result.why, /outline matches/);
});

const rotation: LayeredFitActionFacts = {
  ...selection, stage: 'fit', paneIndex: 2, panes: 3, measuredStep: 5, independent: true,
  routeLength: 1, minimumCost: 1, targetCount: 16, occluded: 10, marker: [22, 12],
  scene: { panes: [{ color: 14 }, { color: 9 }, pane], canvas: [27, 18, 36, 27], reference: [50, 50, 59, 59] },
  selected: { pane, marker: [22, 12], remaining: ['ACTION5'] }, command: { action_ref: 'ACTION5', data: {} },
  fitBasis: { cost: 1, models: [{ route: ['ACTION5'] }], evidence: [evidence[1]] }, completesOverlap: true,
};

test('final Space keeps the overlap goal while unobserved outline positions remain uncertain', () => {
  const result = read(rotation);
  assert.match(result.why, /Use Space to continue the measured route for the red layer/);
  assert.match(result.why, /projected transform is a clockwise rotation of the red layer/);
  assert.match(result.check, /red layer rotates by a quarter turn/);
  assert.match(result.why, /projected outline of the red layer may match 16 required pixels/);
  assert.match(result.why, /final layer.*match the combined colors to the reference/);
  assert.match(result.why, /10 occluded positions remain unconfirmed/);
  assert.match(result.check, /combined colors at the canvas match the reference/);
  assert.doesNotMatch(result.check, /occluded.*match/);
  assert.match(result.check, /2 fitted layers stay in place/);
  assert.doesNotMatch(result.why, /agrees the/);
});

const sharedPane = { color: 8, box: [16, 1, 31, 18] as const, points: [[16, 1], [31, 18]] as const };
const step = { kind: 'place' as const, index: 0, command: { action_ref: 'ACTION4', data: {} } };
const originalPlan = ['ACTION1', 'ACTION1', 'ACTION3', 'ACTION3', 'ACTION5', 'ACTION4', 'ACTION4', 'ACTION4']
  .map((action_ref, index) => ({ kind: 'place' as const, index: index < 5 ? 1 : 0, command: { action_ref, data: {} } }));
const shared: LayeredFitActionFacts = {
  ...rotation, shared: true, clipped: false, outline: sharedPane.points, currentPane: sharedPane, occluded: 0,
  marker: [24, 10], targetCount: 29, minimumCost: 9, command: step.command, sharedStep: step,
  selected: { layer: 8, active: 0, marker: [24, 10], panes: [sharedPane, { box: [15, 19, 29, 32], points: [[15, 19]] }], plan: [step] },
  fitBasis: { cost: 9, plan: originalPlan, evidence: [evidence[1]] },
};

test('shared-color last Right distinguishes original cost including selection from the remaining transform', () => {
  const result = read(shared);
  assert.match(result.why, /Use Right.*selected red piece/);
  assert.match(result.why, /combination of both red pieces matches 29 required pixels/);
  assert.match(result.why, /initial plan.*required 9 commands/);
  assert.match(result.why, /initial cost included 1 selection/);
  assert.match(result.why, /1 transform remains in the current route/);
  assert.match(result.check, /from pixel \(25, 11\) to pixel \(30, 11\)/);
  assert.doesNotMatch(result.why, /9 transforms remain/);
});

test('a mismatched next command, layer, route suffix, cost or evidence cannot receive this explanation', () => {
  assert.equal(layeredFitActionChoice({ ...rotation, command: { action_ref: 'ACTION4', data: {} } }, evidence), undefined);
  assert.equal(layeredFitActionChoice({ ...selection, currentPane: { ...pane, color: 14 } }, evidence), undefined);
  assert.equal(layeredFitActionChoice({ ...shared, minimumCost: 1 }, evidence), undefined);
  assert.equal(layeredFitActionChoice({ ...rotation, routeLength: 2 }, evidence), undefined);
  assert.equal(layeredFitActionChoice({ ...rotation, fitBasis: { cost: 1, models: [{ route: ['ACTION3'] }] } }, evidence), undefined);
  assert.equal(layeredFitActionChoice(selection, []), undefined);
  assert.equal(layeredFitActionChoice({ ...rotation, fitBasis: { cost: 1, models: [{ route: ['ACTION5'] }], evidence: ['foreign'] } }, evidence), undefined);
});

test('one and several compatible models use grammatical support without modifying the shared composer', () => {
  assert.match(read(rotation).why, /1 compatible model supports the projected fit/);
  assert.match(read({ ...rotation, compatibleModels: 2 }).why, /2 compatible models support the projected fit/);
});

test('an intermediate transform compares the colors without promising the final full match', () => {
  const result = read({ ...rotation, routeLength: 2, minimumCost: 2,
    selected: { pane, marker: rotation.marker, remaining: ['ACTION5', 'ACTION5'] },
    fitBasis: { cost: 2, models: [{ route: ['ACTION5', 'ACTION5'] }], evidence: [evidence[1]] } });
  assert.match(result.check, /Compare the combined colors at the canvas with the reference/);
  assert.doesNotMatch(result.check, /combined colors at the canvas match the reference|occluded.*match/);
  assert.match(result.why, /10 occluded positions remain unconfirmed/);
});


test('selecting one of two same-color pieces names the click target before selection', () => {
  const command = { action_ref: 'ACTION6', data: { x: 16, y: 1 } };
  const facts: LayeredFitActionFacts = { ...shared, stage: 'select', command,
    sharedStep: { kind: 'select', index: 0, command } };
  const result = read(facts);
  assert.match(result.why, /both red pieces.*reference pattern/);
  assert.match(result.why, /independent selection of the red piece at pixel \(17, 2\)/);
  assert.match(result.check, /selection mark appears on the red piece at pixel \(17, 2\)/);
  assert.doesNotMatch(result.why, /selected red piece/);
  assert.doesNotMatch(result.check, /selected red piece/);
  assert.equal(layeredFitActionChoice({ ...facts, command: { action_ref: 'ACTION6', data: { x: 17, y: 2 } } }, evidence), undefined);
});

test('shared color alone does not make an unclipped outline clipped', () => {
  const command = { action_ref: 'ACTION2', data: {} };
  const result = read({ ...shared, stage: 'measure', command,
    sharedStep: { kind: 'reveal', index: 0, command } });
  assert.match(result.why, /measure the displacement of the selected red piece/);
  assert.doesNotMatch(result.why, /clipped outline/);
  assert.match(result.check, /visible outline of the selected red piece/);
});
