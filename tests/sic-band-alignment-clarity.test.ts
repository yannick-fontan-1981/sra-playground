import assert from 'node:assert/strict';
import test from 'node:test';
import { bandAlignmentChoice, composeBandAlignmentReturn, measureBandAlignmentReturn, readBandAlignmentReturn,
  simpleBandCenters, passageBandCenters, type BandAlignmentIntent } from '../src/sic/band-alignment-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import type { PassageLayout } from '../src/sic/band-passage.ts';

const beforeRef = 'band-test:epoch:1:revision:0:frame:0123456789abcdef';
const afterRef = 'band-test:epoch:1:revision:1:frame:fedcba9876543210';
const model = { axis: 0, side: 1, end: 0, fill: 2, step: 2, probes: [[2, 3], [8, 9]], targets: { 0: 10, 1: 6 }, markers: [
  { band: 0, color: 3, reference: [10, 0, 10, 0], mobile: [4, 1, 4, 1] },
  { band: 1, color: 4, reference: [6, 6, 6, 6], mobile: [12, 7, 12, 7] },
] };
const start = [4, 12];
const intent: BandAlignmentIntent = { kind: 'transfer', area: 'band', axis: 0, control: [14, 5], centers: simpleBandCenters(model),
  connected: [0, 1], before: start, projected: [6, 10], targets: [{ band: 0, amount: 10 }, { band: 1, amount: 6 }],
  routeLength: 3, markerCount: 2, known: true };
function board(quantities = start) {
  const rows = Array.from({ length: 12 }, () => Array<number>(16).fill(0));
  for (const [band, probes] of model.probes.entries()) for (const y of probes) for (let x = 0; x < quantities[band]!; x++) rows[y]![x] = 2;
  rows[0]![10] = 3; rows[6]![6] = 4; rows[1]![quantities[0]!] = 3; rows[7]![quantities[1]!] = 4;
  return rows;
}
const measure = (quantities: number[]) => measureBandAlignmentReturn(intent, { model, start }, board(), board(quantities), beforeRef, afterRef)!;
const prose = (quantities: number[]) => renderSentence(composeBandAlignmentReturn(measure(quantities)));

test('the choice identifies the immediate transfer and the distinct reference bands before the return', () => {
  const choice = bandAlignmentChoice(intent, [beforeRef]);
  assert.ok(captureChoiceRationale(choice, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 }));
  assert.ok(isReasoningClause(choice.expected));
  const text = renderSentence(choice.clause);
  assert.match(text, /from the band at pixel \(1, 9\) to the band at pixel \(1, 3\) over 2 pixels/);
  assert.match(text, /reference of the band at pixel \(1, 3\) requires 10 filled pixels/);
  assert.match(text, /shortest route over 3 transfers/);
  assert.match(text, /material should transfer/);
  assert.match(renderSentence(choice.expected!), /Check whether the material transfers from the band at pixel \(1, 9\) to the band at pixel \(1, 3\) over 2 pixels/);
  assert.doesNotMatch(renderSentence(choice.expected!), /should transfer/);
  const probe = bandAlignmentChoice({ ...intent, kind: 'probe', known: false, projected: null, routeLength: 0 }, [beforeRef]);
  assert.match(renderSentence(probe.clause), /measure the direction of the transfer/);
  assert.match(renderSentence(probe.expected!), /Compare the filled length/);
  assert.doesNotMatch(renderSentence(probe.clause), /should transfer/);
});

test('matched, unchanged, reversed and unequal quantities answer different questions', () => {
  const result = measure([6, 10]);
  assert.ok(readBandAlignmentReturn(result, beforeRef, afterRef));
  assert.match(prose([6, 10]), /filled length of the band at pixel \(1, 3\) changed from 4 pixels to 6 pixels/);
  assert.match(prose([6, 10]), /SIC can continue the planned route/);
  assert.match(prose([4, 12]), /filled lengths stayed unchanged/);
  assert.match(prose([4, 12]), /SIC must verify the route/);
  assert.match(prose([2, 14]), /from the band at pixel \(1, 3\) to the band at pixel \(1, 9\)/);
  assert.doesNotMatch(prose([2, 14]), /can continue/);
  assert.match(prose([6, 12]), /did not show the equal transfer/);
  assert.doesNotMatch(prose([6, 12]), /Material transferred/);
});

test('a missing marker or clipped measurement cannot authorize the planned route', () => {
  const missing = board([6, 10]); missing[7]![10] = 0;
  const returned = measureBandAlignmentReturn(intent, { model, start }, board(), missing, beforeRef, afterRef)!;
  assert.match(renderSentence(composeBandAlignmentReturn(returned)), /did not support the prediction/);
  assert.doesNotMatch(renderSentence(composeBandAlignmentReturn(returned)), /can continue/);
  const clipped = measureBandAlignmentReturn(intent, { model, start }, board(), missing.slice(0, 8), beforeRef, afterRef)!;
  assert.equal(clipped.after, null);
  assert.match(renderSentence(composeBandAlignmentReturn(clipped)), /remains unconfirmed/);
  const ragged = board(); ragged[2] = [];
  assert.equal(measureBandAlignmentReturn(intent, { model, start }, ragged, board(), beforeRef, afterRef), undefined);
  assert.equal(readBandAlignmentReturn(returned, beforeRef, 'foreign'), undefined);
  assert.equal(readBandAlignmentReturn({ ...returned, after: { ...returned.after, quantities: [NaN, 1] } }, beforeRef, afterRef), undefined);
});

test('completion requires matching markers together, not just target amounts or the official counter', () => {
  const last = { ...intent, before: [8, 8], projected: [10, 6], routeLength: 1 };
  const returned = measureBandAlignmentReturn(last, { model, start }, board([8, 8]), board([10, 6]), beforeRef, afterRef, { level: 7, animationFrame: 3 })!;
  assert.ok(readBandAlignmentReturn(returned, beforeRef, afterRef));
  assert.match(renderSentence(composeBandAlignmentReturn(returned)), /Both marks aligned/);
  const missing = board([10, 6]); missing[6]![6] = 0;
  const wrong = measureBandAlignmentReturn(last, { model, start }, board([8, 8]), missing, beforeRef, afterRef, { level: 7, animationFrame: 3 })!;
  assert.doesNotMatch(renderSentence(composeBandAlignmentReturn(wrong)), /Both marks aligned/);
  assert.match(renderSentence(composeBandAlignmentReturn(wrong)), /complete alignment remains unconfirmed/);
  const onlyScore = measureBandAlignmentReturn(last, { model, start }, board([8, 8]), null, beforeRef, afterRef, { level: 7 })!;
  assert.match(renderSentence(composeBandAlignmentReturn(onlyScore)), /SIC completed level 7/);
  assert.doesNotMatch(renderSentence(composeBandAlignmentReturn(onlyScore)), /marks aligned/);
});

test('a passage return names the marker destination while preserving the fill quantities', () => {
  const layout: PassageLayout = { view: { axis: 1, reverse: false, breadth: 14, depth: 14 }, bands: [[0, 3], [6, 9]], unit: 1, fill: 2,
    controls: [{ kind: 'door', box: [4, 4, 5, 5], edge: 0, amount: 4 }],
    markers: [{ cap: 4, thickness: 1, width: 2, accent: 3, pixels: [[0, 0]], height: 1, target: [11, 9, 12, 9], targets: { bands: [1], amount: 4 } }] };
  const rows = (carried: number) => {
    const raster = Array.from({ length: 14 }, () => Array<number>(14).fill(0));
    for (const [l, r] of layout.bands) for (let x = l; x <= r; x++) for (let y = 10; y < 14; y++) raster[y]![x] = 2;
    const x = carried ? 7 : 1; raster[9]![x] = 4; raster[9]![x + 1] = 4; raster[8]![x] = 3;
    raster[9]![11] = 4; raster[9]![12] = 4; return raster;
  };
  const door: BandAlignmentIntent = { ...intent, kind: 'door', area: 'compartment', axis: 1, control: [4, 4], centers: passageBandCenters(layout),
    before: [4, 4], projected: [4, 4], targets: [{ band: 0, amount: 4 }, { band: 1, amount: 4 }], markerCount: 1, carried: [0], projectedCarried: [1] };
  const result = measureBandAlignmentReturn(door, { layout }, rows(0), rows(1), beforeRef, afterRef)!;
  assert.ok(readBandAlignmentReturn(result, beforeRef, afterRef));
  assert.match(renderSentence(composeBandAlignmentReturn(result)), /filled lengths stayed unchanged/);
  assert.match(renderSentence(composeBandAlignmentReturn(result)), /mark moved from the compartment at pixel \(2, 7\) to the compartment at pixel \(8, 7\)/);
  const refused = measureBandAlignmentReturn(door, { layout }, rows(0), rows(0), beforeRef, afterRef)!;
  assert.doesNotMatch(renderSentence(composeBandAlignmentReturn(refused)), /can continue|mark moved/);
});
