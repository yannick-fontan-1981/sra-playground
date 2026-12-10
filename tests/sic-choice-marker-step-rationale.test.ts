import assert from 'node:assert/strict';
import test from 'node:test';
import { NativeKnowledgeStore } from '../src/logos-engine/v6-knowledge-store.ts';
import type { NativeObservation, NativeProposal } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { markerStepChoiceRationale, type MarkerStepFacts } from '../src/sic/choice-marker-step-rationale.ts';
import { createSicVerifyMarkedLattice } from '../src/sic/marked-lattice.ts';
import type { MarkerField } from '../src/sic/observed-marker-field.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = (revision: number) => `marks:epoch:1:revision:${revision}:frame:ab`;
const inputs = [1, 2, 3, 4, 5].map(id => ({ action_ref: 'ACTION' + id, data: {} }));
const view = (revision: number): NativeObservation => ({ level_epoch: 1, levels_completed: 0, observation_ref: ref(revision),
  revision, frame_hash: 'ab', coordinate_basis: 'screen', entities: [], state: 'NOT_FINISHED',
  provenance: 'synthetic', unknowns: [], available_action_refs: inputs.map(c => c.action_ref) });
const board = () => Array.from({ length: 18 }, () => Array<number>(20).fill(0));
async function setup() {
  const family = createSicVerifyMarkedLattice();
  await family.attachPrograms!(new NativeKnowledgeStore('marker-step', 'test'));
  return family;
}
function read(plan: NativeProposal, stepIndex = 0, revision = 7) {
  const raw = (plan.steps?.[stepIndex]?.resolutionExplanation as { choice?: ChoiceRationale })?.choice;
  const at = { observationRef: ref(revision), sequence: revision - 1, level: 1, stepIndex };
  const choice = captureChoiceRationale(raw, at);
  assert.ok(choice?.expected);
  return { why: renderSentence(choice.clause), check: renderSentence(choice.expected),
    facts: choice.facts as unknown as MarkerStepFacts, evidence: choice.evidence };
}

test('moving the whole scene preserves the distance but changes the two landmarks and the cursor check', async () => {
  for (const x of [2, 5]) {
    const family = await setup(), first = board();
    const markers = [[x + 6, 5], [x + 6, 11], [x + 12, 5], [x + 12, 11]]
      .map(([u, v]) => [u! - 1, v! - 1, u! + 1, v! + 1]);
    first[2]![x] = 7;
    family.restore({ state: { field: [0, 0, 19, 17], epoch: 1, at: [x, 2], color: 7, pitch: 3, markers,
      count: 0, visited: [], stopped: false, evidence: [] }, transfer: null });
    const plan = await family.propose(view(7), first, inputs, 5);
    assert.ok(plan);
    assert.deepEqual(plan.actions, [inputs[1]]);
    const { why, check } = read(plan);
    assert.ok(why.includes(`row 6, column ${x + 7} is the nearest target among 4 untested marks`));
    assert.ok(why.includes(`Down would move the cursor to row 6, column ${x + 1}`));
    assert.match(why, /from 3 cells to 2 cells.*press can reveal/);
    assert.equal(check, `Check that the cursor moves from row 3, column ${x + 1} to row 6, column ${x + 1}.`);
    const other = structuredClone(first);
    other[0]!.fill(1, 0, 5);
    const wrong = await family.after(plan, 0, view(7), view(8), first, other);
    assert.equal(wrong.matched, false);
    assert.doesNotMatch(wrong.observed!, /moved to/);
    const moved = structuredClone(first);
    moved[2]![x] = 0;
    moved[5]![x] = 7;
    assert.equal((await family.after(plan, 0, view(7), view(8), first, moved)).matched, true);
    assert.equal(read(plan).why, why);
  }
});

function scene(contact: boolean) {
  const rows = board(), x = contact ? 6 : 9, y = contact ? 10 : 1;
  const n = contact ? 3 : 2;
  const field: MarkerField = {
    epoch: 1, at: [x, y], target: contact ? { kind: 'marker', point: [x, y] } : null,
    scene: { ground: [0, 0, 18, 12], actorColor: 8, markerColor: 4, extent: 2, pitch: 3,
      sites: ['9,1', '9,4', '9,7', '9,10', '6,10', '12,10'], control: [14, 1, 15, 2], calibrator: null,
      counter: [1, 4, 7, 10].map(i => [i, 14, i, 14]), preparation: [[1, 16, 1, 16], [4, 16, 4, 16]] },
    tried: [], blocked: [], movements: inputs.slice(0, 4).map(c => c.action_ref),
    modeChanges: 0, count: 0, stopped: false, calibration: null, evidence: [ref(6)],
    initialCounter: Array(4).fill('[[0]]'), counter: Array(4).fill('[[0]]').fill('[[3]]', 0, n),
    initialPreparation: ['[[0]]', '[[0]]'],
  };
  for (const [l] of field.scene.counter.slice(0, n)) rows[14]![l] = 3;
  for (const i of [10, 11]) for (const left of [6, 12]) rows[i]!.fill(4, left, left + 2);
  for (const i of [y, y + 1]) rows[i]!.fill(8, x, x + 2);
  return { rows, field };
}

test('a tied walk uses the chosen leg, the remaining search length and an independent counter guard', async () => {
  const family = await setup(), { rows, field } = scene(false);
  family.restore({ state: null, measured: field, transfer: { completed: 0 } });
  const plan = await family.propose(view(7), rows, inputs, 6);
  assert.ok(plan);
  assert.deepEqual(plan.actions.map(c => c.action_ref), ['ACTION2', 'ACTION2', 'ACTION2', 'ACTION3']);
  const { why, check, facts, evidence } = read(plan, 1, 8);
  assert.match(why, /row 11, column 7 had the shortest route among the reachable candidates/);
  assert.match(why, /rows of the tied marks before the columns.*3 moves remain.*Down.*row 8, column 10/);
  assert.match(why, /press may fill an empty slot when the cursor reaches/);
  assert.match(check, /cursor reaches row 8, column 10 while the counter stays unchanged.*2 of 4 slots remain filled/);
  assert.doesNotMatch(check, /press|preparatory|Space/);
  assert.match(read(plan, 3, 10).why, /1 move remains.*Left.*row 11, column 7/);
  assert.equal(markerStepChoiceRationale({ ...facts, movesCompleted: 3 }, evidence), undefined);
  assert.equal(markerStepChoiceRationale({ ...facts, command: 'ACTION5' }, evidence), undefined);
  const moved = structuredClone(rows);
  for (const i of [1, 2]) moved[i]!.fill(0, 9, 11);
  for (const i of [4, 5]) moved[i]!.fill(8, 9, 11);
  assert.match((await family.after(plan, 0, view(7), view(8), rows, moved)).observed!, /counter stayed the same/);
  moved[14]![7] = 3;
  const wrong = await family.after(plan, 0, view(7), view(8), rows, moved);
  assert.equal(wrong.matched, false);
  assert.doesNotMatch(wrong.observed!, /counter stayed the same/);
  assert.equal(read(plan, 1, 8).check, check);
});

test('only a measured preparation supports another press and only a matching frame supports last-slot completion', async () => {
  const family = await setup(), { rows, field } = scene(true);
  family.restore({ state: null, measured: field, transfer: { completed: 0 } });
  const first = await family.propose(view(7), rows, inputs, 3);
  assert.ok(first);
  assert.doesNotMatch(read(first).why, /repeat|changed/);
  const initial = family.state();
  await family.record(view(7), view(8), first.actions[0]!, rows, rows, first, 0, []);
  assert.equal((family.state().measured as MarkerField).prepared, null);
  family.restore(initial);
  const prepared = structuredClone(rows);
  prepared[16]![1] = 2;
  await family.record(view(7), view(8), first.actions[0]!, rows, prepared, first, 0, [prepared]);
  assert.equal(await family.propose(view(8), rows, inputs, 3), null);
  const repeat = await family.propose(view(8), prepared, inputs, 3);
  assert.ok(repeat);
  assert.deepEqual(repeat.actions, [inputs[4]]);
  const { why, check, facts, evidence } = read(repeat, 0, 8);
  assert.match(why, /Action 7 changed a preparatory indicator while the counter stayed unchanged.*3 of 4 slots are filled/);
  assert.match(why, /on the mark at row 11, column 7 and repeat Space to check whether the last slot fills/);
  assert.match(check, /cursor stays on the mark at row 11, column 7.*last slot fills or a preparatory indicator changes/);
  assert.equal(markerStepChoiceRationale({ ...facts, preparation: { ...facts.preparation!, changed: 0 } }, evidence), undefined);
  assert.equal(markerStepChoiceRationale(facts, [ref(7)]), undefined);
  const after = { ...view(9), levels_completed: 1 };
  const won = structuredClone(prepared);
  won[14]![10] = 3;
  const off = structuredClone(won);
  off[10]![6] = 0;
  const finish = (frames: number[][][]) => family.record(view(8), after, repeat.actions[0]!, prepared, won, repeat, 0, frames);
  assert.equal((await finish([])).resolutionCompletion, undefined);
  assert.equal((await finish([prepared, off])).resolutionCompletion, undefined);
  const proof = await finish([prepared, won]);
  assert.equal(proof.resolutionCompletion?.frameIndex, 1);
  assert.match(String(proof.reviewEvidence), /last counter slot fill while the cursor is on the marker/);
  assert.equal(read(repeat, 0, 8).why, why);
});
