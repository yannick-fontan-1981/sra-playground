import assert from 'node:assert/strict';
import test from 'node:test';
import { bandAlignmentChoice, composeBandAlignmentReturn, measureBandAlignmentReturn, readBandAlignmentReturn,
  bandAlignmentFollowingUse, bandAlignmentReturnFocus, simpleBandCenters, passageBandCenters, type BandAlignmentIntent } from '../src/sic/band-alignment-clarity.ts';
import { observedTrackedRegions } from '../src/sic/completion-evidence.ts';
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

test('temporary passage quantities and the next withdrawal explain the refill, without claiming final alignment', () => {
  const before = [0, 18, 15, 0, 18], projected = [0, 18, 15, 3, 15];
  const targets = [{ band: 1, amount: 18 }, { band: 2, amount: 18 }];
  const followingUse = bandAlignmentFollowingUse(before, projected, [[0, 18, 18, 0, 15]], targets);
  assert.deepEqual(followingUse, { afterCommands: 1, before: projected, after: [0, 18, 18, 0, 15] });
  assert.equal(bandAlignmentFollowingUse(before, projected, [[0, 15, 18, 3, 15]], targets), undefined);
  const refill: BandAlignmentIntent = { ...intent, area: 'compartment', before, projected, targets,
    centers: [[5, 31], [20, 31], [35, 31], [49, 31], [60, 31]], connected: [3, 4], markerCount: 1,
    routeLength: 13, targetPurpose: 'passage', followingUse, markerInks: [3],
    carried: [1], projectedCarried: [1], passageGoal: { control: [28, 39], before: [1], after: [2] } };
  const choice = bandAlignmentChoice(refill, [beforeRef]);
  assert.ok(captureChoiceRationale(choice, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 }));
  const text = renderSentence(choice.clause);
  assert.match(text, /current transfer supplies the compartment at pixel \(50, 32\)/);
  assert.match(text, /from the compartment at pixel \(50, 32\) to the compartment at pixel \(36, 32\) over 3 pixels/);
  assert.match(text, /passage at pixel \(29, 40\) requires 18 filled pixels in the compartment/);
  assert.match(text, /later transfer should change the filled length of the compartment at pixel \(36, 32\) from 15 pixels to 18 pixels/);
  assert.match(text, /mark should move from the compartment at pixel \(21, 32\) to the compartment at pixel \(36, 32\) when SIC uses the passage/);
  assert.match(text, /shortest route over 13 commands/);
  assert.doesNotMatch(text, /reference of|preserve alignment|13 transfers/);
  assert.match(renderSentence(choice.expected!), /marks follow the changed fill/);
  const leaving = bandAlignmentChoice({ ...intent, before: [10, 6], projected: [8, 8] }, [beforeRef]);
  assert.doesNotMatch(renderSentence(leaving.clause), /preserve/);
});

test('the intake limit is bound to both prior returns and the current marker occupancy', () => {
  const limited: BandAlignmentIntent = { ...intent, carried: [0, 1], markerInks: [3, 4], measuredLimits: [
    { band: 1, occupant: 1, amount: 12, ref: afterRef, support: beforeRef },
  ] };
  const choice = bandAlignmentChoice(limited, [beforeRef, afterRef]);
  assert.ok(captureChoiceRationale(choice, { observationRef: afterRef, sequence: 1, level: 1, stepIndex: 0 }));
  assert.match(renderSentence(choice.clause), /search limits the filled length.*to 12 filled pixels while the mark occupies.*because the first return and the later return left/);
  assert.equal(captureChoiceRationale(bandAlignmentChoice(limited, [afterRef]),
    { observationRef: afterRef, sequence: 1, level: 1, stepIndex: 0 }), undefined);
  assert.doesNotMatch(renderSentence(bandAlignmentChoice({ ...limited, carried: [1, 0] }, [beforeRef, afterRef]).clause), /search limits/);
});

test('a moving mark stays identifiable within its compartment, and every mark and reference is in the actual proof', () => {
  const result = measure([6, 10]), text = renderSentence(composeBandAlignmentReturn(result));
  assert.match(text, /mark of the band.*moved from pixel \(5, 2\) to pixel \(7, 2\)/);
  assert.match(prose([4, 12]), /Both marks stayed in the same positions/);
  const focus = bandAlignmentReturnFocus({ model, start }, board(), board([6, 10]));
  assert.equal(focus.filter(region => region.label.startsWith('Fixed reference')).length, 2);
  assert.equal(focus.filter(region => region.label.startsWith('Marker')).length, 4);
  const proof = observedTrackedRegions([board(), board([6, 10])], board([6, 10]), focus)!;
  assert.equal(proof.frameIndex, 1);
  assert.ok(proof.bounds[1] <= 0 && proof.bounds[3] >= 9);
  const clipped = board([6, 10]).slice(0, 8);
  assert.deepEqual(bandAlignmentReturnFocus({ model, start }, board(), clipped), []);
  assert.equal(readBandAlignmentReturn({ ...result, intent: { ...intent,
    followingUse: { afterCommands: 1, before: [6, 10], after: [8, 8] } } }, beforeRef, afterRef), undefined);
});

test('a progressing target does not hide the temporary sacrifice needed to supply the next transfer', () => {
  const before = [8, 2, 4], projected = [6, 4, 4], targets = [{ band: 0, amount: 6 }, { band: 1, amount: 2 }];
  assert.deepEqual(bandAlignmentFollowingUse(before, projected, [[6, 2, 6]], targets),
    { afterCommands: 1, before: projected, after: [6, 2, 6] });
  assert.equal(bandAlignmentFollowingUse(before, projected, [[6, 2, 6]], [{ band: 0, amount: 6 }]), undefined);
});

test('progress toward the selected final alignment explains a step away from a temporary passage threshold', () => {
  const selected: BandAlignmentIntent = { ...intent, area: 'compartment', before: [0, 6, 28, 8, 10], projected: [0, 6, 26, 10, 10],
    centers: [[5, 31], [20, 31], [35, 31], [49, 31], [60, 31]], connected: [2, 3], routeLength: 15, markerCount: 3,
    targets: [{ band: 1, amount: 6 }, { band: 2, amount: 30 }], targetPurpose: 'passage',
    finalTargets: [{ band: 2, amount: 10 }, { band: 3, amount: 18 }, { band: 1, amount: 18 }],
    carried: [4, 3, 2], projectedCarried: [4, 3, 2], markerInks: [3, 4, 5],
    passageGoal: { control: [22, 42], before: [4, 3, 2], after: [4, 3, 1] } };
  const choice = bandAlignmentChoice(selected, [beforeRef]), text = renderSentence(choice.clause);
  assert.ok(captureChoiceRationale(choice, { observationRef: beforeRef, sequence: 0, level: 7, stepIndex: 34 }));
  assert.match(text, /from 28 pixels to 26 pixels/);
  assert.match(text, /final alignment requires 10 filled pixels in the compartment at pixel \(36, 32\)/);
  assert.match(text, /final alignment requires 18 filled pixels in the compartment at pixel \(50, 32\)/);
  assert.match(text, /passage at pixel \(23, 43\) requires 30 filled pixels in the compartment at pixel \(36, 32\)/);
  assert.doesNotMatch(text, /aligned|preserve alignment|reached/);
  const away = bandAlignmentChoice({ ...selected, projected: [0, 6, 30, 6, 10] }, [beforeRef]);
  assert.doesNotMatch(renderSentence(away.clause), /final alignment requires/);
  const result = measure([6, 10]);
  assert.ok(readBandAlignmentReturn({ ...result, intent: { ...intent, finalTargets: [{ band: 0, amount: 10 }] } }, beforeRef, afterRef));
  for (const finalTargets of [[], [{ band: 2, amount: 10 }], [{ band: 0, amount: NaN }]]) {
    assert.equal(readBandAlignmentReturn({ ...result, intent: { ...intent, finalTargets } }, beforeRef, afterRef), undefined);
  }
});

test('one refused transition does not exclude an arrangement that another transfer can revisit', () => {
  const choice = bandAlignmentChoice({ ...intent, recentRefusal: { band: 0, amount: 4, ref: beforeRef } }, [beforeRef]);
  const captured = captureChoiceRationale(choice, { observationRef: beforeRef, sequence: 1, level: 5, stepIndex: 0 });
  assert.ok(captured);
  const text = renderSentence(choice.clause);
  assert.match(text, /earlier return did not increase the filled length/);
  assert.match(text, /search excludes the refused transfer in the earlier arrangement/);
  assert.doesNotMatch(text, /excludes the refused arrangement/);
});
