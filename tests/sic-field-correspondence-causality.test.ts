import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { fieldConstraints, type MeasuredField } from '../src/logos-engine/v6-field-constraints.ts';
import { createSicWindowRelation } from '../src/sic/window-relation.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { fieldChoiceRationale, type FieldChoiceFacts } from '../src/sic/choice-field-rationale.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import type { NativeResolution } from '../src/sic/native-resolution.ts';
import type { NativeRows } from '../src/logos-engine/v6-native-types.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-field-correspondence-public.json.gz', import.meta.url))).toString());
const rowAt = (sequence: number) => fixture.observations.find((row: any) => row.sequence === sequence);
const first = rowAt(1), probe = rowAt(63), reuse = rowAt(64);

async function measured(row: any, rows: NativeRows, after = false) {
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(row.ref)!;
  const state = after ? row.after : row.before;
  return measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows), level: state.level,
    levels_completed: state.levelsCompleted, state: state.state, palette: row.before.palette,
    available_action_refs: row.before.availableActionIds.map((id: number) => 'ACTION' + id) }, Number(parts[3]) + Number(after), parts[1]);
}

async function proposalFor(row: any, mutate?: (rows: number[][]) => void) {
  const rows = structuredClone(row.before.frame); mutate?.(rows);
  const observation = await measured(row, rows);
  const family = createSicWindowRelation();
  await family.attachPrograms!(new NativeKnowledgeStore('field-correspondence-review', observation.observation_ref));
  if (row.memory) family.restore(structuredClone(row.memory));
  const proposal = await family.propose(observation, rows, [], 100);
  return { family, observation, rows, proposal };
}

function captured(choice: ChoiceRationale, row: any, observationRef = row.ref) {
  const certificate = captureChoiceRationale(choice, { observationRef, sequence: row.sequence - 1,
    level: row.before.level, stepIndex: 0 });
  assert.ok(certificate);
  return certificate;
}
function why(choice: ChoiceRationale, row: any, observationRef = row.ref) {
  const certificate = captured(choice, row, observationRef);
  const text = resolutionSentence(certificate.clause, row.before.palette, certificate);
  assert.ok(text); return text;
}

test('the actual first field probe has explicit native JSON when no measured successor exists', async () => {
  const { proposal } = await proposalFor(first);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, first.actions);
  assert.equal(Object.hasOwn(proposal.cell, 'successorPath'), false);
  assert.doesNotThrow(() => splitNativeState(proposal, 'field-unknown-successor'));
  assert.equal(proposal.steps![0]!.resolutionExplanation!.choice!.criterion, 'field.measure_unknown_cell_effect');
});

test('the real grouped probe retains the central anchors and both consumed correspondences before action 63', async () => {
  const { proposal, observation } = await proposalFor(probe);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, probe.actions);
  const choice = proposal.steps![0]!.resolutionExplanation!.choice!;
  const facts = choice.facts as unknown as FieldChoiceFacts;
  assert.equal(choice.criterion, 'field.group_effect_probe');
  assert.deepEqual(facts.correspondences?.map(vote => ({ source: vote.sourceBox, anchor: vote.anchorCell,
    sample: vote.sampleCell, target: vote.targetBox, equal: vote.sameAsReference, actual: vote.actual,
    reference: vote.referenceColor, satisfied: vote.satisfied })), [
    { source: [36, 22, 41, 27], anchor: [1, 1], sample: [2, 2], target: [44, 30, 49, 35], equal: false,
      actual: 11, reference: 14, satisfied: true },
    { source: [44, 46, 49, 51], anchor: [1, 1], sample: [1, 0], target: [44, 38, 49, 43], equal: true,
      actual: 11, reference: 14, satisfied: false },
  ]);
  const text = why(choice, probe, observation.observation_ref);
  assert.match(text, /center of each small pattern as a color reference.*white square directly above the green center/);
  assert.match(text, /gray square.*cell directly above the selected cell to differ from green/);
  assert.match(text, /yellow cell at pixel \(48, 42\) directly above this pattern to match green/);
  assert.match(text, /magenta mark points toward the cell directly above the selected cell/);
  assert.doesNotMatch(text, /(?:earlier test|Action 63).*confirmed the effect/);
  assert.doesNotThrow(() => splitNativeState(proposal, 'field-pattern-votes'));
});

test('changing the observed central reference changes the selected probe and the color requirements', async () => {
  const original = await proposalFor(probe);
  const changed = await proposalFor(probe, rows => {
    for (let y = 48; y < 50; y++) for (let x = 46; x < 48; x++) rows[y]![x] = 11;
  });
  assert.ok(original.proposal && changed.proposal);
  assert.deepEqual(original.proposal.actions, [{ action_ref: 'ACTION6', data: { x: 47, y: 41 } }]);
  assert.deepEqual(changed.proposal.actions, [{ action_ref: 'ACTION6', data: { x: 55, y: 49 } }]);
  const choice = changed.proposal.steps![0]!.resolutionExplanation!.choice!;
  const text = why(choice, probe, changed.observation.observation_ref);
  assert.match(text, /yellow center/);
  assert.match(text, /white square.*cell directly above the selected cell to match yellow/);
  assert.match(text, /yellow cell at pixel \(56, 50\) directly to the right of this pattern to differ from yellow/);
  assert.notEqual(text, why(original.proposal.steps![0]!.resolutionExplanation!.choice!, probe));
});

test('moving the central reference inside the real pattern rejects the incompatible transferred alignment', async () => {
  const changed = await proposalFor(probe, rows => {
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++)
      [rows[46 + y]![46 + x], rows[48 + y]![46 + x]] = [rows[48 + y]![46 + x]!, rows[46 + y]![46 + x]!];
  });
  assert.equal(changed.proposal, null);
});

test('a noncentral rotated source maps its actual sample instead of inventing a central anchor', () => {
  const field: MeasuredField = { size: [4, 4], pitch: [6, 6], groups: [new Map([
    ['10,10', { shape: [2, 2], glyph: [[7, 2], [3, 3]] }], ['10,16', { value: 8 }],
  ])] };
  const rule = { shape: [2, 2], anchor: [0, 0], orientation: 1, roles: { 2: true, 3: false } };
  const table = fieldConstraints(field, rule)!;
  const constraint = table.get('10,16')!;
  assert.deepEqual([...constraint.eq], [7]);
  assert.deepEqual(constraint.correspondences?.[0]?.sampleCell, [1, 0]);
  assert.equal(JSON.stringify(constraint.correspondences?.[0]?.boardOffset), '[0,1]');
  const choice = fieldChoiceRationale({ box: [10, 16, 13, 19], fieldBox: [9, 9, 14, 20], actual: 8, expected: null,
    intermediate: false, sourcePoints: [[10, 10]], allowed: [7], excludesActual: false, samples: [], alternatives: [],
    alignment: { ...rule, cellSize: field.size, pitch: field.pitch, recalled: false }, correspondences: constraint.correspondences,
    evidence: [probe.ref] });
  const text = why(choice, probe);
  assert.match(text, /1 quarter rotation/);
  assert.match(text, /square of each small pattern at row 1, column 1 as a color reference/);
  assert.doesNotMatch(text, /central/);
});

test('only the verified public footprint authorizes the next group repair and retains its exact return', async () => {
  const { proposal, family, observation, rows } = await proposalFor(probe);
  assert.ok(proposal);
  const after = await measured(probe, probe.after.frame, true);
  family.record!(observation, after, proposal.actions[0]!, rows, probe.after.frame, proposal, 0, [probe.after.frame]);
  const next = await family.propose(after, probe.after.frame, [], 100);
  assert.ok(next);
  assert.deepEqual(next.actions, reuse.actions);
  const choice = next.steps![0]!.resolutionExplanation!.choice!;
  assert.equal(choice.criterion, 'field.group_repair');
  assert.equal((choice.facts as unknown as FieldChoiceFacts).binary?.effectEvidence, after.observation_ref);
  assert.ok(choice.evidence.includes(after.observation_ref));
  assert.match(why(choice, reuse, after.observation_ref), /(?:earlier test|Action 63).*confirmed the effect/);
  assert.doesNotThrow(() => splitNativeState(next, 'field-confirmed-footprint'));

  const contradicted = await proposalFor(probe);
  const damaged = structuredClone(probe.after.frame); damaged[7][5] = 8;
  const bad = await measured(probe, damaged, true);
  contradicted.family.record!(contradicted.observation, bad, proposal.actions[0]!, contradicted.rows, damaged,
    contradicted.proposal!, 0, [damaged]);
  assert.equal(await contradicted.family.propose(bad, damaged, [], 100), null);
});

test('the displayed expectation precedes action 63 and the displayed result independently verifies changed and preserved pixels', async () => {
  const { proposal, observation, rows } = await proposalFor(probe);
  assert.ok(proposal);
  const choice = captured(proposal.steps![0]!.resolutionExplanation!.choice!, probe, observation.observation_ref);
  const plan = { resolutionEvidence: { choice, observations: [], alternatives: [] } } as unknown as NativeResolution;
  const after = await measured(probe, probe.after.frame, true);
  const receipt: DirectionalReturn = { sessionId: probe.ref.split(':epoch:')[0], sequence: 63, command: 6, clickPosition: [47, 41],
    fromLevel: 6, toLevel: 6, changes: { totalPixels: 66, regionCount: 2, samples: [] }, translation: null, stationary: null,
    nativeCheck: { family: 'sic_reconcile_observed_fields', matched: true, reason: 'observed_field_footprint_confirmed',
      observationRef: after.observation_ref } };
  const actual = projectResolutionReasoning(receipt, plan, false, { before: rows, after: probe.after.frame })!;
  const expected = resolutionSentence(actual.expected, probe.before.palette, choice)!;
  const result = resolutionSentence(actual.finding, probe.before.palette, choice)!;
  assert.match(expected, /Check whether the yellow cell directly above the selected cell.*change to green/);
  assert.match(expected, /selected yellow cell change to green/);
  assert.match(expected, /rest of the field stays unchanged/);
  assert.match(result, /yellow cell directly above the selected cell.*changed to green/);
  assert.match(result, /selected yellow cell changed to green/);
  assert.match(result, /rest of the field stayed unchanged/);
  const damaged = structuredClone(probe.after.frame); damaged[7][5] = 8;
  const refuted = projectResolutionReasoning(receipt, plan, false, { before: rows, after: damaged })!;
  assert.deepEqual(refuted.why, actual.why);
  assert.deepEqual(refuted.expected, actual.expected);
  const different = resolutionSentence(refuted.finding, probe.before.palette, choice)!;
  assert.match(different, /did not match the predicted footprint/);
  assert.doesNotMatch(different, /field stayed unchanged/);
});
