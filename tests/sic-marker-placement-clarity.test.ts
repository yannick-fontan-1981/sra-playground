import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { markerPlacementChoice, markerStopChoice, type MarkerStopDisplay } from '../src/sic/choice-marker-placement-rationale.ts';
import type { MarkerChoiceFacts } from '../src/sic/choice-structure-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicVerifyMarkerPlacement } from '../src/sic/marker-coverage.ts';
import { temporaryShapePurpose } from '../src/sic/marker-stop-shape-purpose.ts';
import { planStopPlacement, type StopScene } from '../src/sic/marker-stop-placement.ts';
import type { StopMemory } from '../src/sic/marker-stop-planning.ts';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { markerBoardFocus, markerReturnComparison } from '../src/sic/marker-proof-focus.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-marker-placement-f.json.gz', import.meta.url))).toString());
const sample = (sequence: number) => fixture.samples.find((row: { sequence: number }) => row.sequence === sequence);
// Deliberately recolorable fixture palette: every noun must follow the supplied
// observation palette, never a hard-coded game color name.
const palette = Array<string>(16).fill('#777777');
palette[6] = '#e03bca'; palette[10] = '#43d9eb'; palette[11] = '#ffe14a';
palette[12] = '#ffa033'; palette[14] = '#50b848'; palette[15] = '#ffffff';
function render(sequence: number) {
  const row = sample(sequence), f = row.facts;
  const display: MarkerStopDisplay | null = f.before ? { command: 'ACTION' + row.command.id,
    before: f.before, expected: f.expected, final: f.final, nextContactPiece: null } : null;
  const choice = display ? markerStopChoice(f, display, row.knownCitedEvidence)
    : markerPlacementChoice(f, { highlightInk: 15, pieceInk: null }, row.knownCitedEvidence);
  const captured = captureChoiceRationale(choice, { observationRef: row.decisionRef, sequence: sequence - 1, level: row.level, stepIndex: 0 });
  assert.ok(captured); assert.ok(captured.expected);
  return { row, choice, why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
}

test('F A1 locates the observed highlight without inventing its first displacement', () => {
  const { why, check, choice } = render(1);
  assert.match(why, /white highlighted pixel at pixel \(37, 46\)/);
  assert.match(why, /may mark the controlled piece/);
  assert.match(why, /Up ranks first among 5 unmeasured commands/);
  assert.match(check, /white highlighted pixel at pixel \(37, 46\)/);
  assert.match(check, /positions of the adjacent pieces/);
  assert.doesNotMatch(check, /3 pixels|reach|should/);
  assert.match(renderSentence(choice.clause, palette.map(ink => ink === '#ffffff' ? '#ef4141' : ink)), /red highlighted pixel/);
});

test('F A4 gives the selected piece position and keeps Right a calibration test', () => {
  const { why, check } = render(4);
  assert.match(why, /selected piece at pixel \(34, 46\)/);
  assert.match(why, /Right ranks first among 2 unmeasured commands/);
  assert.match(check, /after Right/);
  assert.doesNotMatch(check, /reach|3 pixels|final|should/);
});

test('F A407 separates the current landing, next contact and joint assignment cost', () => {
  const { why, check } = render(407);
  assert.match(why, /Left should move the orange outline at pixel \(52, 49\) to pixel \(49, 49\)/);
  assert.match(why, /contact over 4 moves to change the shape/);
  assert.match(why, /contact over 24 moves to change the color of the selected piece to magenta/);
  assert.match(why, /remaining route requires 75 moves/);
  assert.match(why, /assignment of all pieces requires 154 modeled moves/);
  assert.match(why, /lowest cost of the competing assignments is 157 modeled moves/);
  assert.match(why, /search compared 4 initial commands/);
  assert.doesNotMatch(why, /among 4.*routes|ranks first with the length/);
  assert.match(check, /center of the selected outline is at pixel \(49, 49\)/);
  assert.match(check, /color of the selected outline is orange/);
  assert.match(check, /other pieces stay in place/);
  assert.doesNotMatch(check, /magenta|75 moves|24 moves|4 moves/);
});

test('F A489 reports cyan now, the shape contact in six moves and yellow later', () => {
  const { why, check } = render(489);
  assert.match(why, /from green to cyan/);
  assert.match(why, /contact over 6 moves to change the shape/);
  assert.match(why, /contact over 20 moves to change the color of the selected piece to yellow/);
  assert.match(why, /remaining route requires 73 moves/);
  assert.match(check, /center of the selected outline is at pixel \(55, 25\)/);
  assert.match(check, /color of the selected outline is cyan/);
  assert.doesNotMatch(check, /yellow|cover|20 moves|6 moves/);
});

test('F A561 checks all four final marker addresses while preserving the other piece', () => {
  const { why, check } = render(561);
  assert.match(why, /remaining route requires 1 move/);
  assert.match(why, /remaining route begins with Left/);
  for (const point of ['10, 40', '16, 40', '10, 58', '16, 58']) assert.ok(check.includes('pixel (' + point + ')'));
  assert.match(check, /width of 7 pixels/);
  assert.match(check, /height of 19 pixels/);
  assert.match(check, /other pieces stay in place/);
});

test('selection of a completed recipient continues the cycle instead of assigning a false unfinished fit', () => {
  const original = sample(561), f = original.facts;
  const before: StopScene = f.expected, expected: StopScene = { ...before, active: 1 };
  const choice = markerStopChoice({ ...f, selecting: true, beforeCovered: true, incomingCovered: true },
    { command: 'ACTION5', before, expected, final: expected.pieces[0]!, nextContactPiece: null }, original.knownCitedEvidence);
  const why = renderSentence(choice.clause, palette), check = renderSentence(choice.expected!, palette);
  assert.match(why, /Space should transfer the highlight to the magenta outline/);
  assert.match(why, /continues the cycle of the selection/);
  assert.doesNotMatch(why, /prepare.*magenta/);
  assert.match(check, /magenta outline.*receives the highlight/);
  assert.match(check, /shapes stay in place/);
});

test('a cross shape return keeps the independently projected horizontal and vertical lines', () => {
  const row = sample(561), f = row.facts;
  const before: StopScene = { active: 0, pieces: [{ color: 11, shape: { kind: 'cross', horizontal: [3, 6, 11], vertical: [3, 6, 9] },
    markers: [[4, 6], [12, 6], [6, 3], [6, 9]] }] };
  const final = { ...before.pieces[0]!, shape: { kind: 'cross', horizontal: [4, 6, 12], vertical: [3, 6, 9] } as const };
  const choice = markerStopChoice({ ...f, effect: 'shape', knownEffect: false },
    { command: 'ACTION4', before, expected: { active: 0, pieces: [final] }, final, nextContactPiece: null }, row.knownCitedEvidence);
  const why = renderSentence(choice.clause, palette), check = renderSentence(choice.expected!, palette);
  assert.match(why, /untested contact may change/);
  assert.match(check, /horizontal line extends from pixel \(5, 7\) to pixel \(13, 7\)/);
  assert.match(check, /vertical line extends from pixel \(7, 4\) to pixel \(7, 10\)/);
});

test('native marker placement retains the same one-step contact plan and emits a captured Check', async () => {
  const layout: StopMemory['layout'] = { stop: [7, 7, 9, 9], stopColor: 6, cursorColor: 15, markerPixels: [], width: 16, height: 16 };
  const motion: StopMemory['motion'] = [['ACTION1', [0, -1]], ['ACTION2', [0, 1]], ['ACTION3', [-1, 0]], ['ACTION4', [1, 0]]];
  const scene: StopScene = { active: 0, pieces: [{ color: 11, shape: { kind: 'frame', box: [2, 6, 6, 10] },
    markers: [[3, 5], [6, 5], [3, 10], [6, 10]] }] };
  const rows = Array.from({ length: 16 }, () => Array<number>(16).fill(0));
  for (let x = 2; x <= 6; x++) rows[6]![x] = rows[10]![x] = 11;
  for (let y = 6; y <= 10; y++) rows[y]![2] = rows[y]![6] = 11;
  for (let y = 7; y <= 9; y++) for (let x = 7; x <= 9; x++) rows[y]![x] = 6;
  rows[8]![4] = 15;
  const ref = 'marker-test:epoch:1:revision:9:frame:abcdef';
  const route = planStopPlacement(layout, scene, motion, [])!;
  assert.deepEqual(route.map(step => step.action), ['ACTION4']);
  const stopMemory: StopMemory = { epoch: 1, layout, scene, motion, selector: 'ACTION5', route, refs: [ref], confirmed: [], rejected: [] };
  const family = createSicVerifyMarkerPlacement();
  await family.attachPrograms!(new NativeKnowledgeStore('marker-test', ref));
  family.restore({ stopMemory });
  const observation = { observation_ref: ref, level_epoch: 1, levels_completed: 0, palette } as NativeObservation;
  const proposal = await family.propose(observation, rows, [...motion.map(([action_ref]) => ({ action_ref, data: {} })), { action_ref: 'ACTION5', data: {} }], 16);
  assert.ok(proposal);
  assert.deepEqual((proposal.steps as { resolutionExplanation: { boardFocus: { box: number[] }[] } }[])[0]!.resolutionExplanation.boardFocus.map(f => f.box), [[0, 0, 15, 15]]);
  assert.deepEqual(proposal.actions, [{ action_ref: 'ACTION4', data: {} }]);
  const step = (proposal.steps as { resolutionExplanation: { choice: unknown } }[])[0]!;
  const captured = captureChoiceRationale(step.resolutionExplanation.choice, { observationRef: ref, sequence: 8, level: 1, stepIndex: 0 });
  assert.ok(captured); assert.ok(captured.expected);
  assert.match(captured.criterion, /^marker_stop\./);
  assert.match(renderSentence(captured.expected, palette), /width of 4 pixels/);
  assert.match(renderSentence(captured.expected, palette), /height of 6 pixels/);
  assert.deepEqual(JSON.parse(JSON.stringify(family.state())), family.state());
  assert.doesNotThrow(() => retainNativeJson(family.state()));
});

test('choice facts preserve source evidence and reject future proof references', () => {
  const row = sample(1), f = row.facts as MarkerChoiceFacts;
  const choice = markerPlacementChoice(f, { highlightInk: 15, pieceInk: null }, row.knownCitedEvidence);
  assert.deepEqual(choice.evidence, row.knownCitedEvidence);
  assert.deepEqual(choice.facts.cursor, f.cursor);
  const bad = { ...choice, evidence: [row.decisionRef.replace(':revision:1:', ':revision:99:')] };
  assert.equal(captureChoiceRationale(bad, { observationRef: row.decisionRef, sequence: 0, level: 1, stepIndex: 0 }), undefined);
});

const native = JSON.parse(readFileSync(new URL('./fixtures/sic-marker-clarity-d693.json', import.meta.url), 'utf8'));
const nativeSample = (sequence: number) => native.samples.find((row: { sequence: number }) => row.sequence === sequence);
function nativeChoice(sequence: number, changes: Record<string, unknown> = {}) {
  const row = nativeSample(sequence), f = structuredClone(row.facts), d = { ...f.display, ...changes };
  const choice = f.mode ? markerPlacementChoice(f, d, row.evidence) : markerStopChoice(f, d, row.evidence);
  const captured = captureChoiceRationale(choice, { observationRef: row.decisionRef, sequence: sequence - 1, level: row.level, stepIndex: 0 });
  assert.ok(captured); assert.ok(captured.expected);
  assert.deepEqual(captured.evidence, row.evidence);
  return { row, choice, why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
}

test('native A5 tries the only unmeasured selector after four movement controls, before any selected route', () => {
  const { why, check } = nativeChoice(5);
  assert.match(why, /earlier tests measured movement with Up, Down, Left, and Right/);
  assert.match(why, /Space is an unmeasured command/);
  assert.doesNotMatch(why, /selected route/);
  assert.match(check, /Identify the piece with the highlight after Space/);
});

test('native A6 explains the equal acquisition scores and their measured-order tie break', () => {
  const { why } = nativeChoice(6);
  assert.match(why, /earlier measurements support the predicted movement with Up/);
  assert.match(why, /scores of Up, Down, Left, and Right tie/);
  assert.match(why, /Up ranks first among Up, Down, Left, and Right with the order of measurement/);
  assert.doesNotMatch(why, /risk of the contact and the overlap/);
});

test('native A7 uses a second axis to separate the piece from overlapping pixels', () => {
  const from = nativeSample(6).facts.cursor, at = nativeSample(7).facts.cursor;
  const { why, check } = nativeChoice(7, { acquisitionOffsets: [[0, 0], [at[0] - from[0], at[1] - from[1]]] });
  assert.match(why, /compares horizontal movement with the earlier measurement of vertical movement/);
  assert.match(why, /Left ranks first among Left and Right/);
  assert.match(check, /adjacent pixels move with the highlight/);
  assert.doesNotMatch(check, /following pixels of the highlight/);
});

test('native A140 singles out the riskier Up before resolving the Down-Left-Right tie', () => {
  const { why } = nativeChoice(140);
  assert.match(why, /risk of the contact with Down is less than the risk of the contact with Up/);
  assert.match(why, /Down ranks first among Down, Left, and Right/);
});

test('native A8 and A20 distinguish incomplete measurement from a completed assigned fit', () => {
  const acquiring = nativeChoice(8), placed = nativeChoice(20);
  assert.match(acquiring.why, /measurements of the pieces are not complete/);
  assert.match(acquiring.why, /Use Space to identify a different piece/);
  assert.match(placed.why, /covers 4 .*assigned marks/);
  assert.match(placed.why, /Use Space to select a different piece/);
  assert.doesNotMatch(acquiring.why, /covers 4|selected route/);
});

test('native A25 names both closer commands and preserves the observed-board limit', () => {
  const { why, check, choice } = nativeChoice(25, { unobservedSupportPixels: 1 });
  // Count 1 is a branch-boundary counterexample, not an invented native count:
  // legacy A25 attests nonzero clipping; the live producer supplies the exact count.
  assert.match(why, /Up and Left reduce the distance to the assigned placement/);
  assert.match(why, /Up ranks first among Up and Left with the order of measurement/);
  assert.match(check, /projected outline extends beyond the visible board/);
  assert.match(check, /Compare the visible outline/);
  assert.equal((choice.facts.display as { unobservedSupportPixels: number }).unobservedSupportPixels, 1);
});

test('native A143 restores model-scoped shortest-route selection without ranking unknown complete alternatives', () => {
  const { why } = nativeChoice(143);
  assert.match(why, /selected route requires 21 commands/);
  assert.match(why, /selected route is the shortest route within the model/);
  assert.doesNotMatch(why, /four complete routes|among 4.*routes/);
});

test('native A263 labels the future piece center instead of inventing a point of contact', () => {
  const { why } = nativeChoice(263, { visibleBox: [0, 0, 63, 63] });
  assert.match(why, /contact over 4 moves/);
  assert.match(why, /next contact can leave the center of the selected piece at pixel \(21, 42\)/);
  assert.doesNotMatch(why, /contact at pixel \(21, 42\)/);
});

test('native A266 links the intermediate resize to the different final dimensions', () => {
  const { why, check } = nativeChoice(266, { visibleBox: [0, 0, 63, 63] });
  assert.match(why, /width of the selected outline from 19 pixels to 16 pixels/);
  assert.match(why, /final placement requires a width of 10 pixels/);
  assert.match(why, /height of the selected outline from 19 pixels to 22 pixels/);
  assert.match(why, /final placement requires a height of 28 pixels/);
  assert.match(check, /width of 16 pixels/);
  assert.doesNotMatch(check, /width of 10 pixels|height of 28 pixels/);
});

test('native A288 explains the shifted vertical line even when the bounding-box center is unchanged', () => {
  const { why, check } = nativeChoice(288, { visibleBox: [0, 0, 63, 63] });
  assert.match(why, /projected endpoints of the vertical line/);
  assert.match(why, /from pixel \(49, 19\) and pixel \(49, 43\) to pixel \(46, 19\) and pixel \(46, 43\)/);
  assert.match(check, /vertical line extends from pixel \(46, 19\) to pixel \(46, 43\)/);
});

test('native A387 keeps its negative model coordinate but checks only the visible segment', () => {
  const { choice, check } = nativeChoice(387, { visibleBox: [0, 0, 63, 63] });
  const facts = choice.facts as { display: MarkerStopDisplay };
  assert.deepEqual(facts.display.expected.pieces[0] ?? {}, nativeSample(387).facts.display.expected.pieces[0]);
  assert.match(JSON.stringify(facts.display.expected), /-3/);
  assert.match(check, /projected outline extends beyond the visible board/);
  assert.match(check, /horizontal line of the visible outline extends from pixel \(1, 37\) to pixel \(34, 37\)/);
  assert.doesNotMatch(check, /pixel \(-/);
});

test('native A419 to A420 explains the cyan-green revision using the returned scene', () => {
  const a = nativeSample(419), b = nativeSample(420), active = b.facts.before.active;
  const revision = { expected: a.facts.expected.pieces[active].color, actual: b.facts.before.pieces[active].color, ref: b.decisionRef };
  assert.deepEqual([revision.expected, revision.actual], [10, 14]);
  assert.equal(a.check.matched, false);
  assert.ok(b.evidence.includes(revision.ref));
  const { why, choice } = nativeChoice(420, { materialRevision: revision, visibleBox: [0, 0, 63, 63] });
  assert.match(why, /returned color was green/);
  assert.match(why, /expected color was cyan/);
  assert.match(why, /search used the returned color to revise the route/);
  assert.deepEqual((choice.facts.display as MarkerStopDisplay).materialRevision, revision);
  const unrelated = nativeChoice(489, { materialRevision: { ...revision, actual: 12 } });
  assert.doesNotMatch(unrelated.why, /returned color was/);
});

test('marker proof focus stays inside ragged public rows and preserves distant targets', () => {
  const rows = [[0, 0, 0], [0, 1]];
  assert.deepEqual(markerBoardFocus(rows).map(focus => focus.box), [[0, 0, 1, 1]]);
  const first = Array.from({ length: 64 }, () => Array<number>(64).fill(0));
  const second = first.map(row => [...row]); second[63]![63] = 11;
  const comparison = markerReturnComparison(first, second, [first, second]);
  assert.ok(comparison);
  assert.deepEqual(comparison.bounds, [0, 0, 63, 63]);
  assert.equal(comparison.frameIndex, 1);
  assert.deepEqual(markerReturnComparison(first, second, [])?.comparison, 'settled_board');
  assert.deepEqual(markerBoardFocus([]), []);
});

test('all actual native counterexamples retain JSON-safe facts and source evidence', () => {
  for (const row of native.samples) {
    const { choice } = nativeChoice(row.sequence, row.facts.mode ? {} : { visibleBox: [0, 0, 63, 63] });
    assert.doesNotThrow(() => retainNativeJson(choice.facts));
    assert.deepEqual(choice.evidence, row.evidence);
    assert.ok(choice.expected);
  }
});

test('material routes describe actual progress, arrival and a detour without inventing a greedy ranking', () => {
  const sample = nativeSample(143), original = structuredClone(sample.facts);
  const f = { ...original, command: 'ACTION2', from: [33, 21], next: [33, 24],
    placement: { pose: [15, 30], markers: 3, ink: 12 }, routeCommands: 9 };
  delete f.contact; delete f.source; delete f.reducingCommands;
  const describe = (from: number[], next: number[]) => renderSentence(
    markerPlacementChoice({ ...f, from, next }, { highlightInk: 0, pieceInk: 12 }, sample.evidence).clause, palette);
  const closer = describe([33, 21], [33, 24]);
  assert.match(closer, /Down reduces the distance/);
  const companion = (x: number) => renderSentence(markerPlacementChoice(
    { ...f, from: [33, 21], next: [33, 24] },
    { highlightInk: 0, pieceInk: 12, otherProjections: [
      { before: [8, 9], projected: [8, 9] }, { before: [22, 12], projected: [x, 12] },
    ] }, sample.evidence).clause, palette);
  assert.match(companion(22), /The other pieces can stay in place\./);
  assert.doesNotMatch(companion(25), /other pieces can stay/);
  assert.doesNotMatch(closer, /other pieces can stay/);
  assert.match(closer, /shortest route within the model/);
  assert.doesNotMatch(closer, /ranks first|order of measurement/);
  assert.match(describe([15, 27], [15, 30]), /should reach the assigned placement/);
  assert.doesNotMatch(describe([15, 33], [15, 36]), /reduces the distance|should reach the assigned placement/);
});

test('acquisition explains an actual opposite exclusion without inferring it from absent candidates', () => {
  const sample = nativeSample(7), f = structuredClone(sample.facts);
  f.acquisitionCandidates = f.acquisitionCandidates.filter((x: { input: string }) => x.input !== 'ACTION4');
  const render = (reason?: 'occupied' | 'already_tested') => renderSentence(markerPlacementChoice(f, {
    ...f.display, ...(reason ? { excludedProbes: [{ input: 'ACTION4', point: [11, 12], reason }] } : {}),
  }, sample.evidence).clause, palette);
  assert.doesNotMatch(render(), /excluded Right|occupies pixel/);
  assert.match(render('occupied'), /search excluded Right because a measured piece occupies pixel \(12, 13\)/);
  assert.match(render('already_tested'), /search excluded Right because the earlier test used Right/);
  assert.doesNotMatch(render('already_tested'), /occupies pixel/);
  // If the opposite survives, the actual tie takes priority over a stale exclusion.
  f.acquisitionCandidates = structuredClone(sample.facts.acquisitionCandidates);
  assert.doesNotMatch(render('occupied'), /excluded Right/);
});

// Two material-contact routes in the measured scene. Replan from the public
// geometry and the current assignment, never use an action after the decision.
function detourScene(box: readonly [number, number, number, number], color: number, targetColor: number) {
  const scene: StopScene = { active: 0, pieces: [{ color, targetColor, shape: { kind: 'frame', box },
    markers: targetColor === 6 ? [[21, 54], [6, 54], [21, 45], [6, 45]] : [[9, 39], [15, 39], [9, 57], [15, 57]] }] };
  const regions: [number, number, number][] = [[28, 1, 8], [5, 5, 11], [28, 8, 9], [5, 20, 6], [28, 21, 12],
    [4, 28, 8], [11, 28, 14], [18, 28, 12], [25, 28, 9], [32, 28, 14], [39, 28, 8], [50, 28, 10], [57, 28, 14]];
  const materials: NonNullable<StopMemory['layout']['materials']>[number][] = regions.map(([x, y, ink]) =>
    ({ color: ink, box: [x, y, x + 4, y + 4] as const, interior: [x + 1, y + 1, x + 3, y + 3] as const }));
  materials.push({ color: 10, box: [0, 28, 1, 32], interior: [0, 29, 0, 31] });
  const layout: StopMemory['layout'] = { width: 64, height: 64, materials, stopColor: 1, cursorColor: 0, markerPixels: [],
    stop: [58, 1, 62, 5], obstacles: [{ box: [58, 1, 62, 5], color: 1, mask: [] }, { box: [34, 55, 38, 59], color: 1, mask: [] }] };
  const motion: StopMemory['motion'] = [['ACTION1', [0, -3]], ['ACTION2', [0, 3]], ['ACTION3', [-3, 0]], ['ACTION4', [3, 0]]];
  const route = planStopPlacement(layout, scene, motion, [])!;
  const proof = temporaryShapePurpose(layout, scene, route, 0);
  assert.ok(proof);
  const expected = route[0]!.expected, final = route.at(-1)!.expected.pieces[0]!;
  const choice = markerStopChoice({ selecting: false, beforeCovered: false, incomingCovered: false,
    beforeMarkers: 4, effect: 'shape', knownEffect: true, color, nextColor: color, finalColor: targetColor,
    markers: 4, remainingMoves: route.length, finalCovered: true, retained: true, routeStarts: [], before: scene, expected, final },
  { command: route[0]!.action, before: scene, expected, final, nextContactPiece: null, temporaryFit: proof }, ['frame:before']);
  return { layout, scene, route, proof, why: renderSentence(choice.clause, palette) };
}

test('A411 and A494 link a temporary expansion to the target source actually touched by the selected path', () => {
  const { layout, scene, route, proof, why } = detourScene([33, 45, 48, 54], 12, 6);
  assert.equal(proof.kind, 'acquire');
  assert.equal(proof.moves, 20);
  assert.match(why, /temporary width of 22 pixels to touch the .* source at pixel \(10, 21\)/);
  assert.match(why, /later contact can restore the final dimensions/);
  assert.match(detourScene([48, 6, 60, 18], 10, 11).why, /source at pixel \(10, 10\)/);
  const target = layout.materials!.find(s => s.color === 6)!;
  assert.equal(temporaryShapePurpose({ ...layout, materials: [...layout.materials!, target] }, scene, route, 0), null);
  assert.equal(temporaryShapePurpose(layout, scene, route.slice(0, 18), 0), null);
});

test('A448 and A533 cross the actual gap and keep different colors; loss of a crossing or color cannot support the claim', () => {
  const { layout, scene, route, proof, why } = detourScene([42, 3, 57, 12], 6, 6);
  assert.equal(proof.kind, 'preserve');
  assert.match(why, /temporary width of 4 pixels to move .*between .*pixel \(42, 31\) and .*pixel \(53, 31\)/);
  assert.match(why, /can keep its magenta color/);
  assert.match(detourScene([51, 3, 57, 21], 11, 11).why, /can keep its yellow color/);
  const interrupted = structuredClone(route);
  interrupted[proof.moves - 1]!.expected.pieces[0]!.color = 8;
  assert.equal(temporaryShapePurpose(layout, scene, interrupted, 0), null);
  assert.equal(temporaryShapePurpose({ ...layout, materials: layout.materials!.filter(s => s.box[0] < 50) }, scene, route, 0), null);
});
