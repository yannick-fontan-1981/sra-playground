import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { markerPlacementChoice, markerStopChoice, type MarkerStopDisplay } from '../src/sic/choice-marker-placement-rationale.ts';
import type { MarkerChoiceFacts } from '../src/sic/choice-structure-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicVerifyMarkerPlacement } from '../src/sic/marker-coverage.ts';
import { planStopPlacement, type StopScene } from '../src/sic/marker-stop-placement.ts';
import type { StopMemory } from '../src/sic/marker-stop-planning.ts';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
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
