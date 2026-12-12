import assert from 'node:assert/strict';
import test from 'node:test';
import { linkedCueFinding } from '../src/sic/linked-cue-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const blank = () => Array.from({ length: 10 }, () => Array(12).fill(0));
function paint(frame: number[][], x: number, y: number, side: number) {
  for (let j = y; j < y + side; j++) for (let i = x; i < x + side; i++) frame[j]![i] = i < x + side / 2 ? 2 : 3;
}
function fixture() {
  const witness = { side: 2, frontInk: 2, backInk: 3 };
  const from = { box: [5, 5, 6, 6], heading: 'ACTION3' };
  const to = { box: [3, 5, 4, 6], heading: 'ACTION3' };
  const facts = { variant: 'linked', kind: 'recover', oldSize: 2,
    landmarks: { piece: from.box, projected: to.box, heading: from.heading, nextHeading: to.heading,
      recovery: to.box, gauge: [11, 0, 11, 9] } };
  const data = { schema: 'sic.linked-cue-return.v1', input: 'ACTION3', beforeObservationRef: 'before', observationRef: 'after',
    from: witness, to: witness, before: from, after: to, fill: 8, reason: 'contact_restored_reserve' };
  const receipt = { command: 3, fromLevel: 1, toLevel: 1,
    nativeCheck: { matched: true, observationRef: 'after', observationFacts: data } };
  const choice = { facts, criterion: 'reproduce-cue.pattern-evidence-and-route-prerequisites.v2',
    capturedAt: { observationRef: 'before' } };
  const before = blank(), after = blank();
  paint(before, 5, 5, 2); paint(after, 3, 5, 2);
  before[9]![11] = after[9]![11] = after[8]![11] = 8;
  const read = (frames: number[][][] = []) => {
    const result = linkedCueFinding(receipt as never, choice as never, { before, after, frames });
    return result && renderSentence(result);
  };
  return { read, receipt, data, facts, before, after };
}

test('The receiving site needs both contact and a measured increase', () => {
  const { read, facts, after } = fixture();
  assert.match(read()!, /reached the supply.*increased from 1 pixel to 2 pixels/);
  facts.landmarks.recovery = [1, 1, 2, 2];
  assert.equal(read(), undefined);
  facts.landmarks.recovery = [3, 5, 4, 6];
  after[8]![11] = 0;
  assert.equal(read(), undefined);
});

test('The example and returned body must both support a change of size', () => {
  const { read, data, facts, after, receipt } = fixture();
  Object.assign(facts, { kind: 'apply', work: 'resize', nextSize: 4, remainingMarks: 1, requiredMarks: 2 });
  Object.assign(facts.landmarks, { cell: [1, 1] });
  Object.assign(receipt, { command: 6, clickPosition: [1, 1] });
  Object.assign(data, { reason: 'recipe_changed_footprint_at_same_site', input: 'ACTION6',
    to: { ...data.from, side: 4 }, after: { box: [3, 3, 6, 6], heading: 'ACTION3' },
    pattern: { points: [[1, 1], [2, 1]], ink: 9 } });
  paint(after, 3, 3, 4);
  const image = blank();
  image[1]![1] = 9;
  assert.equal(read([image]), undefined);
  image[1]![2] = 9;
  assert.match(read([image])!, /width and the height.*from 2 pixels to 4 pixels/);
  after[6]![6] = 0;
  assert.equal(read([image]), undefined);
});

test('A trajectory without an open passage or an opening without the trajectory cannot establish the joint effect', () => {
  const { read, data, facts, before, after, receipt } = fixture();
  const route = { target: [0, 5, 1, 6], barrier: [8, 2, 8, 2], floor: 0, core: [1, 5, 1, 5] };
  Object.assign(facts, { kind: 'apply', work: 'launch', remainingMarks: 1, requiredMarks: 2 });
  Object.assign(facts.landmarks, { cell: [1, 1], inset: route.target, barrier: route.barrier });
  Object.assign(receipt, { command: 6, clickPosition: [1, 1] });
  Object.assign(receipt.nativeCheck, { matched: null });
  Object.assign(data, { reason: 'visible_effect_reached_inset_and_removed_its_barrier', input: 'ACTION6',
    after: data.before, opening: { route, supply: null }, pattern: { points: [[1, 1], [2, 1]], ink: 9 } });
  before[5]![1] = before[2]![8] = 7;
  const start = structuredClone(before);
  start[1]![1] = start[1]![2] = 9;
  start[5]![4] = 6;
  const approach = structuredClone(start);
  approach[5]![2] = 6;
  paint(after, 5, 5, 2);
  assert.match(read([start, approach, after])!, /Frame 3 showed the open passage/);
  assert.equal(read([start, after]), undefined);
  after[2]![8] = 7;
  assert.equal(read([start, approach, after]), undefined);
});

test('Copying another square must preserve the earlier selection in both boards', () => {
  const { read, data, facts, before, after, receipt } = fixture();
  Object.assign(facts, { kind: 'copy', work: 'resize', remainingMarks: 2, requiredMarks: 3 });
  Object.assign(facts.landmarks, { cell: [1, 1] });
  Object.assign(receipt, { command: 6, clickPosition: [1, 1] });
  Object.assign(data, { reason: 'visible_recipe_cell_changed', input: 'ACTION6', after: data.before,
    cell: { point: [1, 1], initial: 0 }, previous: [[2, 1]] });
  paint(after, 5, 5, 2);
  before[1]![2] = after[1]![2] = after[1]![1] = 9;
  assert.match(read()!, /earlier square at pixel \(3, 2\) kept the same color/);
  after[1]![2] = 0;
  assert.equal(read(), undefined);
  after[1]![2] = 9;
  before[1]![2] = 0;
  assert.equal(read(), undefined);
});
