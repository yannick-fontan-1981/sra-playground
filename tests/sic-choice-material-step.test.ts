import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { materialStepChoice } from '../src/sic/choice-material-step.ts';
import { pointAccessStep } from '../src/sic/point-reach.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const source = 'fixture:epoch:2:revision:9:frame:abcd';
const old = 'fixture:epoch:2:revision:7:frame:ffee';
const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC',
  '#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const read = (raw: ChoiceRationale) => {
  const c = captureChoiceRationale(raw, { level: 2, sequence: 8, observationRef: source, stepIndex: 0 });
  assert.ok(c?.expected);
  return [resolutionSentence(c.clause, palette, c)!, resolutionSentence(c.expected, palette, c)!] as const;
};
const first = { color: 10, side: 1, point: [14, 55] } as const;
const second = { ...first, point: [16, 57] } as const;
const step = { first, second, point: [15, 56] } as const;
const gap = Math.hypot(2, 2);
const demand = { color: 11, side: 4, point: [31.5, 4.5] };
const recipe = { input: 10, inputSide: 1, output: 6, outputSide: 2, evidence: source };
const selection = { criterion: 'rank_then_gap', selectedRank: 0, demandRank: 3, gap, reach: 11, selectedIndex: 0,
  midpointAvailable: true, midpointInBounds: true, midpointTried: false, compared: [{ gap, earlierUnavailable: false }] };
const f: Parameters<typeof materialStepChoice>[0] = { variant: 'single', intent: 'merge', criterion: 'rank_then_gap',
  before: [first, second], requested: 1, available: 0, affected: 2, totalPieces: 2, reserved: 0, excluded: 0, completeIn: null,
  projected: { color: 6, side: 2 }, gap, reach: 11, beforeClearance: null, projectedClearance: null, selectedCost: null,
  alternateCost: null, matchingDemand: false, compatibleInputs: true, recipeKnown: true, recipeInduced: false, selection, recipe, demand };

test('the witnessed merge prepares an intermediate square unless the request matches its color and width', () => {
  const selected = materialStepChoice(f, [source], step), [why, check] = read(selected);
  assert.equal(selected.facts.gap, gap);
  assert.match(why, /yellow square with a width of 4 pixels.*Action 8 combined cyan squares with a width of 1 pixel into a magenta square with a width of 2 pixels/);
  assert.match(why, /less than 3 pixels.*limit of 11 pixels.*\(16, 57\).*intermediate material/);
  assert.match(check, /cyan squares at pixel \(15, 56\) and pixel \(17, 58\) form a magenta square with a width of 2 pixels/);
  for (const color of [6, 11]) for (const side of [2, 4]) {
    const [why] = read(materialStepChoice({ ...f, demand: { ...demand, color, side } }, [source], step));
    assert.match(why, color === 6 && side === 2 ? /produce the required square/ : /produce intermediate material/);
  }
  const [earlier] = read(materialStepChoice({ ...f, recipe: { ...recipe, evidence: old } }, [source, old], step));
  assert.match(earlier, /An earlier merge combined/);
  assert.doesNotMatch(earlier, /Action 8/);
});

test('no measured-pair certificate with a missing witness, a different midpoint, or a shorter eligible pair', () => {
  for (const other of [{ ...f, recipe: { ...recipe, evidence: old } }, { ...f, recipe: { ...recipe, input: 6 } },
    { ...f, selection: { ...selection, midpointTried: true } }, { ...f, selection: { ...selection, selectedIndex: 1 } },
    { ...f, selection: { ...selection, compared: [{ gap }, { gap: 2 }] } },
    { ...f, selection: { ...selection, reach: 2 }, reach: 2 }, { ...f, projected: { color: 6, side: 3 } }]) {
    assert.notEqual(materialStepChoice(other, [source], step).criterion, 'merge.measured_pair');
  }
  assert.notEqual(materialStepChoice(f, [source], { ...step, point: [14, 56] }).criterion, 'merge.measured_pair');
});

test('a pair at the exact limit can be tested and the bound must never be rounded down', () => {
  const b = { ...second, point: [17, 59] } as const;
  const choice = materialStepChoice({ ...f, before: [first, b], gap: 5, reach: 5,
    selection: { ...selection, gap: 5, reach: 5, compared: [{ gap: 5 }] } }, [source], { first, second: b, point: [16, 57] });
  assert.match(read(choice)[0], /equals 5 pixels.*limit of 5 pixels/);
});

test('only an acquired landing and a measured bar change authorize a range and cost claim', () => {
  const layout = { color: 15, field: [0, 10, 63, 62], goal: [44, 11, 52, 19], inset: [47, 14, 49, 16], reserve: [0, 63, 63, 63], side: 3, reserveColor: 0 } as const;
  const base = { epoch: 2, layout, blocked: [], evidence: [], radius: 0, unitCost: null };
  const [why, check] = read(pointAccessStep([4, 59], [10, 53], 64, base, [source]));
  assert.match(why, /purple square at pixel \(5, 60\).*top mark.*receiving frame at pixel \(49, 16\).*range and the cost/);
  assert.match(check, /reaches pixel \(11, 54\).*white bar at pixel \(1, 64\)/);
  assert.doesNotMatch(why + check, /by 2 pixels/);
  const measured = { ...base, evidence: [source], radius: Math.hypot(6,6), unitCost: 2,
    measurement: { ref: source, from: [4, 59] as const, to: [10, 53] as const, reserve: 64 } };
  const next = read(pointAccessStep([10, 53], [16, 47], 62, measured, [source]));
  assert.match(next[0], /Action 8 moved.*shortened the bar by 2 pixels.*farthest step/);
  assert.match(next[1], /reaches pixel \(17, 48\).*shortens by 2 pixels/);
  for (const bad of [{ ...measured, measurement: undefined }, { ...measured, unitCost: 3 },
    { ...measured, measurement: { ...measured.measurement, ref: old } }]) {
    assert.equal(pointAccessStep([10, 53], [16, 47], 62, bad, [source]).expected, undefined);
  }
});
