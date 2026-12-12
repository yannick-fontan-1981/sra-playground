import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { coupledChoiceRationale } from '../src/sic/choice-route-rationales.ts';
import { coupledClarityRationale, coupledPairClaritySites, coupledPressureClaritySites,
  coupledAuxiliaryClaritySites, type CoupledClarityFacts } from '../src/sic/choice-coupled-clarity.ts';
import type { CoupledPair } from '../src/logos-engine/v6-coupled-pair-observation.ts';
import type { PressureState } from '../src/sic/pressure-coupled-route.ts';
import type { MovableStop } from '../src/sic/pressure-movable-stop.ts';
import type { AuxiliaryRoute } from '../src/sic/auxiliary-coupled-route.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(readFileSync(new URL('./fixtures/sic-coupled-clarity-f.json', import.meta.url), 'utf8'));
const sample = (sequence: number) => corpus.samples.find((row: { sequence: number }) => row.sequence === sequence);
function pressureFixture(sequence: number) {
  const row = sample(sequence), f = row.facts;
  // The historical sampled receipt retained no opened/closed list. Empty lists
  // deliberately keep this isolated reconstruction hypothetical, never learned.
  const local: PressureState = { epoch: row.level, field: f.field, positions: f.previous, controls: f.samples,
    evidence: [row.decisionRef], tested: [], opened: [], closed: [], stopped: false };
  const first = f.route[0];
  const stop: MovableStop | undefined = first?.pose ? { ink: 0, focus: null,
    pose: { cell: first.pose.cell, positions: f.previous, selected: false }, remaining: f.route } : undefined;
  return { row, f, local, stop, facts: { ...f, sites: coupledPressureClaritySites(local, f.route, 0, stop) } as CoupledClarityFacts };
}
function pairFixture(sequence: number) {
  const row = sample(sequence), f = row.facts;
  const pair = { boxes: f.previous, size: 5, value: 8 } as CoupledPair;
  return { row, f, facts: { ...f, sites: coupledPairClaritySites(pair, f.previous, f.projected, f.route, 0) } as CoupledClarityFacts };
}
function text(facts: CoupledClarityFacts, row: { sequence: number; level: number; decisionRef: string }) {
  const choice = coupledClarityRationale(facts, [row.decisionRef]);
  assert.ok(choice);
  const captured = captureChoiceRationale(choice, { observationRef: row.decisionRef, sequence: row.sequence,
    level: row.level, stepIndex: 0 });
  assert.ok(captured); assert.ok(captured.expected);
  assert.doesNotThrow(() => retainNativeJson(captured.facts));
  assert.doesNotThrow(() => retainNativeJson(facts.sites));
  return { why: renderSentence(captured.clause), check: renderSentence(captured.expected), choice: captured };
}

test('the isolated first probe identifies both visible pieces and tests two displacements without assuming motion', () => {
  const { row, facts } = pairFixture(1), out = text(facts, row);
  assert.match(out.why, /^Both pieces at pixel \(20, 50\) and pixel \(40, 50\) share the same appearance/);
  assert.deepEqual((out.choice.facts.sites as CoupledClarityFacts['sites']).pieces, [[19,49],[39,49]]);
  assert.match(out.why, /remaining test order is Up, Down, Left, and Right/);
  assert.match(out.why, /Test Up to measure the movement of each piece/);
  assert.match(out.why, /SIC needs these measurements to predict a meeting/);
  assert.match(out.check, /^Check whether both pieces at pixel \(20, 50\) and pixel \(40, 50\) move\./);
  assert.match(out.check, /Measure the displacement of each piece\. Compare their directions\./);
  assert.doesNotMatch(out.check, /moved|will move|same direction|opposite directions/);
  assert.doesNotMatch(out.why, /moves to|will move/);
});

test('the unchanged immediate spacing is linked to the already selected later hold and approach', () => {
  const { row, facts } = pairFixture(5), out = text(facts, row);
  assert.match(out.why, /spacing.*remains unchanged/);
  assert.match(out.why, /reduce.*current spacing after 12 commands/);
  assert.match(out.why, /second piece at pixel \(40, 45\).*in place.*after 2 commands/);
  assert.match(out.why, /meeting at pixel \(30, 10\).*15 remaining commands/);
  assert.match(out.check, /pixel \(20, 45\)/);
  assert.match(out.check, /pixel \(40, 45\)/);
  assert.doesNotMatch(out.why, /20 cells|pieces.*closer on this move/);
});

test('the plate-release receipt identifies both affected strips and preserves its exact future reopening dependency', () => {
  const { row, facts } = pressureFixture(125), out = text(facts, row);
  assert.match(out.why, /release of the plate at row 13, column 4 may close the passages at row 6, column 11 and row 10, column 11/);
  assert.match(out.why, /does not cross.*before the next opening/);
  assert.match(out.why, /meeting at row 2, column 8.*39 remaining commands/);
  assert.match(out.check, /row 13, column 5/);
  assert.match(out.check, /row 9, column 11/);
  assert.match(out.check, /passages at row 6, column 11 and row 10, column 11 close/);
  assert.doesNotMatch(out.why, /retained suffix|plate holds the piece|can close/);
});

test('an obstacle holds the final member even when the same member also occupies a pressure plate', () => {
  const { row, f, facts } = pressureFixture(210), out = text(facts, row);
  const old = coupledChoiceRationale(f, [row.decisionRef]);
  assert.ok(old); assert.match(renderSentence(old.clause), /plate may hold the piece/);
  assert.match(out.why, /obstacle at row 12, column 5 blocks the projected move of the second piece at row 11, column 5/);
  assert.match(out.why, /first piece at row 10, column 5 can move to row 11, column 5 with Down/);
  assert.match(out.check, /shared shape at row 11, column 5/);
  assert.match(out.check, /obstacle at row 12, column 5 remains at row 12, column 5/);
  assert.doesNotMatch(out.why, /plate may hold the piece|plate holds the piece/);
  const changed = structuredClone(facts);
  delete changed.sites.obstacle!.heldMember;
  assert.doesNotMatch(text(changed, row).why, /obstacle.*blocks the projected move/,
    'Plate occupancy alone cannot prove a collision with the movable obstacle');
});

test('an unmeasured pressure direction checks possible passage changes without inventing a destination', () => {
  const { row, facts } = pressureFixture(164), out = text(facts, row);
  assert.equal(facts.sites.projected, null);
  assert.match(out.check, /occupancy of the marked plate changes the matching passage/);
  assert.doesNotMatch(out.check, /reaches|forms a shared shape/);
});

test('learned and unknown plate effects stay distinct in the isolated candidate', () => {
  const { row, f, facts, local } = pressureFixture(125);
  const learned = { ...local, closed: [0] };
  const updated = { ...facts, sites: coupledPressureClaritySites(learned, f.route, 0) };
  assert.match(text(facts, row).why, /may close/);
  assert.match(text(updated, row).why, /can close/);
  assert.deepEqual(local.closed, [], 'Explanation construction does not mutate the retained mechanism');
});

function auxiliaryFixture(): AuxiliaryRoute {
  const position = { members: [6, 8] as const, auxiliaries: [7], selected: null };
  return { epoch: 1, field: { top: 0, left: 0, pitch: 4, height: 5, width: 5, floor: Array(25).fill(true),
    floorColor: 5, pairColor: 8, auxiliaryColor: 9, controls: [] }, position,
    steps: [{ position: { ...position, selected: 0 }, click: [9, 5, 10, 6], auxiliary: 0, parking: 12 },
      { position: { ...position, selected: 0, auxiliaries: [12] }, direction: 1, auxiliary: 0, parking: 12 },
      { position: { ...position, auxiliaries: [12] }, click: [4, 4, 7, 7] },
      { position: { members: [7, 7], auxiliaries: [12], selected: null }, direction: 3 }],
    focusPaint: null, evidence: [], frame: 'frame', singleAuxiliary: false };
}
test('obstacle selection preserves uncertainty and its later use of the vacated tile', () => {
  const local = auxiliaryFixture(), step = local.steps[0]!, row = sample(1);
  const facts: CoupledClarityFacts = { kind: 'auxiliary', input: 'ACTION6', previous: local.position,
    projected: step.position, route: local.steps, remaining: local.steps.length, select: 'obstacle', knownSelection: false,
    sites: coupledAuxiliaryClaritySites(local) };
  const out = text(facts, row);
  assert.match(out.why, /test the independent control/);
  assert.match(out.why, /position.*row 3, column 3/);
  assert.match(out.why, /vacated tile at row 2, column 3.*after 4 commands/);
  assert.match(out.check, /selection color/);
  assert.match(out.check, /first piece.*remains/);
  assert.match(out.check, /second piece.*remains/);
});

test('a retained clearance after returning control to the pair is not a fictitious obstacle position', () => {
  const local = auxiliaryFixture();
  local.position = { members: [6, 8], auxiliaries: [12], selected: null };
  local.steps = [local.steps.at(-1)!];
  local.clearances = [{ cell: 7, evidence: sample(1).decisionRef }];
  const sites = coupledAuxiliaryClaritySites(local);
  assert.equal(sites.obstacle, undefined);
  assert.deepEqual(sites.clearedUse?.cell, [2, 1]);
  assert.equal(sites.clearedUse?.evidence, sample(1).decisionRef);
  assert.doesNotThrow(() => retainNativeJson(sites));
});

test('a pair probe distinguishes a motionless return from a single moving member', () => {
  const { row, facts } = pairFixture(1);
  const probe = { ...facts, input: 'ACTION2', untested: ['ACTION2', 'ACTION3'],
    sites: { ...facts.sites, matchingAppearance: true },
    samples: [{ input: 'ACTION1', first: [0, 0], second: [0, 0] }] };
  assert.match(text(probe, row).why, /Both pieces stayed in place after Up.*Down and Left.*ranks Down first.*each piece/);
  probe.samples[0]!.second[1] = 1;
  assert.doesNotMatch(text(probe, row).why, /stayed in place/);
});

test('ranking a pair probe requires matching footprints, their separation and evidence of a shortened order', () => {
  const { row, facts } = pairFixture(1);
  const probe: CoupledClarityFacts = { ...facts, previous: [[5,2,7,4],[12,10,14,12]], gapBefore: 15,
    sites: { ...facts.sites, pieces: [[2,5],[10,12]] } };
  const measured = text(probe, row);
  assert.match(measured.why, /test order ranks Up first.*whether the pieces can meet/);
  assert.match(measured.check, /distance and the direction for each piece/);
  for (const missing of [{ previous: [] }, { gapBefore: 14 }, { untested: ['ACTION1','ACTION4'] }]) {
    assert.match(text({ ...probe, ...missing }, row).why, /whether both pieces move together/);
  }
  const sampled = { ...probe, input: 'ACTION2', untested: ['ACTION2','ACTION4'],
    samples: [{ input: 'ACTION1', first: [0,0], second: [0,0] }] };
  assert.match(text(sampled, row).why, /Both pieces stayed in place after Up.*test order ranks Down first/);
});
