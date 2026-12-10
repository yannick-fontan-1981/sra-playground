import assert from 'node:assert/strict';
import test from 'node:test';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { crossingStepChoice, type CrossingScene } from '../src/sic/choice-crossing-step.ts';
import type { CrossingChoiceFacts } from '../src/sic/choice-delivery-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC',
  '#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#895D3B','#4FCC30','#A356D6'];
const ref = 'room:epoch:3:revision:7:frame:aa', proof = 'room:epoch:1:revision:4:frame:bb';
const read = (c: ChoiceRationale) => {
  splitNativeState(c, 'choice');
  const result = captureChoiceRationale(c, { observationRef: ref, sequence: 6, level: 3, stepIndex: 0 });
  assert.ok(result?.expected);
  return [renderSentence(result.clause, palette), renderSentence(result.expected, palette)] as const;
};
const opening: CrossingChoiceFacts = { command: 'ACTION6', axis: 0, lane: 0, cell: [0, 0], color: 14, desired: 14,
  selecting: true, measured: false, progress: 0, length: 3, order: ['ACTION1','ACTION2','ACTION3','ACTION4'],
  tried: [], preferred: [], contrary: [], experiment: { cell: [0, 0], other: [2, 0], peerReady: false, peerColor: 10 } };
const first: CrossingScene = { point: [15, 20], side: -1, ink: 14, peerColor: 10, reference: [[14, 14, 14], [10, 10, 10]] };

test('the first click chooses the nearer contrasting crossing, without claiming any advance', () => {
  const [why, expected] = read(crossingStepChoice(opening, [ref], first));
  assert.match(why, /green row and the cyan column would meet at row 1, column 1/);
  assert.match(why, /row 1, column 3 is farther.*pixel \(16, 21\) to select this row first/);
  assert.doesNotMatch(why, /advanced|reached|preserved/);
  assert.match(expected, /next direction advances the green row to row 1, column 1/);
  assert.equal(crossingStepChoice(opening, [ref], { ...first, ink: 10 }).expected, undefined);
  assert.equal(crossingStepChoice(opening, [], first).expected, undefined);
  assert.equal(crossingStepChoice({ ...opening, lane: 1 }, [ref], first).expected, undefined);
  assert.equal(crossingStepChoice({ ...opening, experiment: { ...opening.experiment!, peerReady: true } }, [ref], first).expected, undefined);
});

test('after a failed direction the next command must still reach the crossing before the color can be checked', () => {
  const trial: CrossingChoiceFacts = { ...opening, axis: 1, length: 2, color: 10, command: 'ACTION3', selecting: false,
    experiment: { cell: [0, 0], peerColor: 14, peerReady: true }, interaction: { peerColor: 14, expected: 14, command: 'ACTION1', known: false },
    order: ['ACTION2', 'ACTION3', 'ACTION4'], tried: ['ACTION2'] };
  const scene = { ...first, point: [20, 15] as const, ink: 10, peerColor: 14 };
  const [select, expected] = read(crossingStepChoice({ ...trial, selecting: true, tried: [], command: 'ACTION6' }, [ref], scene));
  assert.match(select, /green row reached.*cyan control at pixel \(21, 16\) to select this column/);
  assert.match(expected, /next direction/);
  const [why, check] = read(crossingStepChoice(trial, [ref], scene));
  assert.match(why, /Down did not advance the column.*ranks Left first.*reference requires green from the row/);
  assert.doesNotMatch(why, /preserved/);
  assert.match(check, /whether the column reaches.*whether the center shows green if the column reaches/);
  assert.equal(crossingStepChoice({ ...trial, tried: [] }, [ref], scene).expected, undefined);
});

const end: CrossingChoiceFacts = { ...opening, axis: 1, lane: 3, cell: [3, 3], length: 4, progress: 3,
  selecting: false, command: 'ACTION4', measured: true, experiment: undefined,
  interaction: { peerColor: 10, expected: 14, command: 'ACTION2', known: true, owner: 1 },
  pair: { commands: ['ACTION2','ACTION4'], owner: 1, proof }, preferred: ['ACTION4'] };
const grid: CrossingScene = { ...first, point: [38,15], reference: [[12,10,12,12],[6,6,12,14],[14,14,12,14],[6,10,10,14]], otherMatches: 15 };

test('priority belongs to the previously measured axis, not to a fixed ink', () => {
  const [why, expected] = read(crossingStepChoice(end, [ref, proof], grid));
  assert.match(why, /Down brought the cyan row to row 4, column 4.*Right preserved the color of the column after Down.*Use Right to complete the green column/);
  assert.doesNotMatch(why, /preserved green|preserved the green|completed/);
  assert.match(expected, /center shows green.*whether all 16 centers match the reference in the same frame/);
  const [, partial] = read(crossingStepChoice(end, [ref, proof], { ...grid, otherMatches: 14 }));
  assert.doesNotMatch(partial, /all 16/);
  const [other, confirm] = read(crossingStepChoice({ ...end, desired: 10, interaction: { ...end.interaction!, owner: 0, expected: 10 },
    pair: { ...end.pair!, owner: 0 } }, [ref, proof], { ...grid, reference: [...grid.reference.slice(0,3), [6,10,10,10]] }));
  assert.match(other, /color of the row after Down.*reference requires cyan from the row/);
  assert.match(confirm, /center shows cyan/);
});

test('no specialized crossing prediction without a prior reference, consistent pair and exact cell', () => {
  assert.equal(crossingStepChoice(end, [ref], grid).expected, undefined);
  for (const patch of [{ pair: { ...end.pair!, owner: 0 as const } }, { pair: { ...end.pair!, commands: ['ACTION4','ACTION2'] } },
    { progress: 2 }, { lane: 0 }, { interaction: { ...end.interaction!, peerColor: 12 } }]) {
    assert.equal(crossingStepChoice({ ...end, ...patch }, [ref, proof], grid).expected, undefined);
  }
  assert.equal(crossingStepChoice(end, [ref, proof], { ...grid, side: 1 }).expected, undefined);
  assert.equal(crossingStepChoice(end, [ref, proof], { ...grid, reference: [] }).expected, undefined);
});

test('swatch selection identifies the reference cells without treating the click as a stroke', () => {
  const swatch = { supplied: [[3,1],[3,3]] as const, selected: 14, original: 14, changes: 6 };
  const choose = { ...end, command: 'ACTION6', cell: [3,0] as const, progress: 0, selecting: true, measured: false,
    desired: 12, interaction: undefined, swatch };
  const scene = { ...grid, peerColor: 12 };
  const [why, expected] = read(crossingStepChoice(choose, [ref, proof], scene));
  assert.match(why, /green at row 2, column 4 and row 4, column 4.*pixel \(39, 16\)/);
  assert.match(expected, /shows green before the next move/);
  assert.equal(crossingStepChoice({ ...choose, swatch: { ...swatch, supplied: [[3,0]] } }, [ref, proof], scene).expected, undefined);
});

test('matching colors do not settle the level or finish the selected line', () => {
  const { experiment: _experiment, ...plain } = opening;
  const choice = { ...plain, axis: 1 as const, lane: 1, length: 2, progress: 1,
    cell: [1, 1] as const, color: 10, desired: 10 };
  const scene = { ...first, ink: 10, point: [7, 14] as const, pending: {
    proof: ref, state: 'NOT_FINISHED', completed: 2, centers: first.reference } };
  const [why, check] = read(crossingStepChoice(choice, [ref, proof], scene));
  assert.match(why, /^All 6 centers match the reference colors, but the level remains open\. The unfinished column has 1 remaining square\. The next square is at row 2, column 2\./);
  assert.match(check, /next direction advances the cyan column/);
  assert.doesNotMatch(check, /match|completed|open/);
  assert.equal(crossingStepChoice({ ...choice, progress: 2 }, [ref], scene).expected, undefined);
  assert.equal(crossingStepChoice(choice, [], scene).expected, undefined);
  for (const change of [
    { reference: [[12, 14, 14], [10, 10, 10]] },
    { pending: undefined }, { pending: { ...scene.pending, proof } },
    { pending: { ...scene.pending, state: 'WIN' } },
    { pending: { ...scene.pending, centers: [[14, 14, null], [10, 10, 10]] } },
  ]) {
    const [plainWhy, plainCheck] = read(crossingStepChoice(choice, [ref, proof], { ...scene, ...change }));
    assert.doesNotMatch(plainWhy, /centers|level remains/);
    assert.equal(plainCheck, check);
  }
});

test('a reversed row with a swatch can still need a pass over matching centers', () => {
  const { experiment: _experiment, ...plain } = opening;
  const chosen = { ...plain, progress: 1, cell: [1, 0] as const,
    swatch: { selected: 14, original: 10, changes: 1, supplied: [] },
    pair: { commands: ['ACTION1','ACTION3'] as const, owner: 1 as const, proof } };
  const scene = { ...first, side: 1 as const, peerColor: 14,
    pending: { proof: ref, state: 'NOT_FINISHED', completed: 2, centers: first.reference } };
  const [why, check] = read(crossingStepChoice(chosen, [ref, proof], scene));
  assert.match(why, /level remains open.*unfinished row has 2 remaining squares.*row 1, column 2.*columns should supply/);
  assert.match(check, /control of the row shows green before the next move/);
});
