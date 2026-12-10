import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { portPairingChoiceRationale, portPairingLandmarks, type PortPairingChoiceFacts } from '../src/sic/choice-port-pairing.ts';
import { createSicPortPairing } from '../src/sic/port-pairing.ts';
import { captureChoiceRationale, type CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import { placedPorts, type PortModel, type PortPose } from '../src/logos-engine/v6-port-assembly.ts';
import { PointSet } from '../src/logos-engine/v6-point-set.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import type { NativeObservation, NativeRows } from '../src/logos-engine/v6-native-types.ts';

type Family = ReturnType<typeof createSicPortPairing>;
type Proposal = Parameters<Family['record']>[5];
type Fixture = { sequence: number; level: number; sourceSha: string; decisionRef: string; afterRef: string;
  palette: string[]; command: { id: number; data?: { x: number; y: number } }; choice: CapturedChoiceRationale;
  proposal: Proposal; before: NativeRows; after: NativeRows;
  locations: { detail: { sha256: string } } };
const fixtures = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-port-pairing-clarity-f.json.gz', import.meta.url))).toString()) as Fixture[];
const fixture = (sequence: number) => fixtures.find(row => row.sequence === sequence)!;
const modelOf = (row: Fixture): PortModel => ({ ...row.proposal.local.model,
  bodies: row.proposal.local.model.bodies.map(body => ({ ...body, material: PointSet.restore(body.material), ports: PointSet.restore(body.ports) })) });
const raw = (row: Fixture) => row.choice.facts as unknown as PortPairingChoiceFacts;

// These witness additions describe the new metadata under test. F did not
// retain them. Their native command returns are independently checked below.
function facts(row: Fixture): PortPairingChoiceFacts {
  const original = raw(row);
  const enriched: PortPairingChoiceFacts = { ...original,
    ...portPairingLandmarks(modelOf(row), original.poses as readonly PortPose[], original.part, original.goal as readonly PortPose[] | null, original.measuredTurn),
    ...(row.command.data ? { point: [row.command.data.x, row.command.data.y] as const } : {}) };
  if (original.measuredTurn !== undefined) {
    const witness = fixtures.find(before => before.level === row.level && before.sequence < row.sequence
      && raw(before).strategy === 'orient_piece_for_matching' && raw(before).measuredTurn === undefined);
    enriched.rotationProofRef = witness?.afterRef;
  }
  if (original.strategy === 'learn_piece_motion') {
    const last = Object.entries(original.motion).at(-1);
    if (last) enriched.lastMotion = { input: last[0], delta: last[1],
      proofRef: fixtures.find(before => before.level === row.level && before.sequence < row.sequence
        && 'ACTION' + before.command.id === last[0])?.afterRef };
  }
  return enriched;
}
const candidate = (row: Fixture, value = facts(row)) => portPairingChoiceRationale(value, row.choice.evidence);
const why = (row: Fixture, value = facts(row)) => renderSentence(candidate(row, value)!.clause, row.palette);
const expected = (row: Fixture, value = facts(row)) => renderSentence(candidate(row, value)!.expected!, row.palette);
const observation = (row: Fixture, ref: string): NativeObservation => ({ observation_ref: ref,
  frame_hash: ref.split(':frame:')[1]!, level_epoch: row.level, levels_completed: row.level - 1,
  state: 'NOT_FINISHED', revision: Number(ref.split(':revision:')[1]!.split(':')[0]), coordinate_basis: 'screen',
  entities: [], available_action_refs: [], unknowns: [], provenance: 'verified-native-F-fixture' });
const saved = (family: Family) => family.state().state as Proposal['local'];
async function record(row: Fixture, family = createSicPortPairing(), local = row.proposal.local,
  after = row.after, afterRef = row.afterRef) {
  const proposal = structuredClone(row.proposal);
  proposal.local = structuredClone(local);
  await family.record(observation(row, row.decisionRef), observation(row, afterRef),
    proposal.actions[row.choice.capturedAt.stepIndex]!, row.before, after, proposal, row.choice.capturedAt.stepIndex, [after]);
  return family;
}

test('the A39 piece cue is solid even though its bounding origin is empty', () => {
  const row = fixture(39), value = facts(row), model = modelOf(row);
  assert.equal(placedPorts(model, 0, value.poses[0] as PortPose)[0].has([12, 4]), false);
  assert.deepEqual(value.pieceCell, [12, 10]);
  assert.deepEqual(value.piecePixel, [39, 33]);
  assert.equal(row.before[33]![39], 14);
  assert.deepEqual(value.grid, { unit: 3, phase: [2, 2] });
  assert.match(why(row), /solid cell at row 11, column 13 with Click at pixel \(40, 34\)/);
  assert.match(expected(row), /appearance.*changes and all pieces keep their positions/);
});

test('the selected assembly supplies every pairing site and the other-piece dependency', () => {
  const row = fixture(39), value = facts(row);
  assert.deepEqual(value.pairingSites, [[8, 17], [10, 12], [12, 14], [12, 16]]);
  const text = why(row);
  assert.match(text, /row 18, column 9, row 13, column 11, row 15, column 13, and row 17, column 13/);
  assert.match(text, /when the other pieces reach the planned positions/);
  assert.match(text, /origin of the footprint of this piece needs to reach row 13, column 9/);
  const settledOthers = value.goal!.map((pose, i) => i === value.part ? pose : value.poses[i]!) as readonly PortPose[];
  const changed = { ...value, goal: settledOthers,
    ...portPairingLandmarks(modelOf(row), value.poses as readonly PortPose[], value.part, settledOthers) };
  assert.equal(changed.requiresOtherMoves, false);
  assert.doesNotMatch(why(row, changed), /when the other pieces/);
});

test('calibration names the command order, purpose, actual measured response and open comparisons', async () => {
  const first = fixture(1), second = fixture(2);
  assert.match(why(first), /Up, Down, Left, Right, and Space so Up ranks first/);
  assert.match(why(first), /identify the controlled piece.*pairing/);
  assert.match(expected(first), /position of each piece and the orientation of each piece/);
  const state = saved(await record(first));
  assert.equal(state.motionProofRefs?.ACTION1, first.afterRef);
  assert.deepEqual(state.motion.ACTION1, [0, -1]);
  const certified = captureChoiceRationale(candidate(second), second.choice.capturedAt)!;
  assert.match(renderSentence(certified.clause, second.palette), /return of action 1 showed the upward movement of 1 cell with Up/);
  assert.match(expected(second), /row 3, column 4 moves in the downward direction/);
  assert.match(expected(second), /Measure the displacement.*Compare the positions of the other pieces and the orientations/);
  assert.doesNotMatch(expected(second), /other pieces keep/);
});

test('the native retention boundary accepts the real A1 state and its A2 continuation without an invented rotation witness', async () => {
  const first = fixture(1), second = fixture(2), family = await record(first);
  // Do not JSON.stringify this value first: that would hide undefined fields
  // before exercising the same strict boundary used by native persistence.
  const retained = retainNativeJson(family.state());
  assert.equal(Object.hasOwn(saved(family), 'rotationProofRef'), false);
  assert.equal(saved(family).motionProofRefs?.ACTION1, first.afterRef);
  assert.throws(() => retainNativeJson({ ...saved(family), rotationProofRef: undefined }),
    /Native retained state requires explicit JSON values/);
  const restored = createSicPortPairing();
  restored.restore(retained);
  const before = { ...observation(second, second.decisionRef),
    available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5', 'ACTION6'] };
  const next = await restored.propose(before, second.before, undefined as unknown as Parameters<Family['propose']>[2], 20);
  assert.ok(next);
  assert.deepEqual(next.actions, second.proposal.actions);
  assert.doesNotThrow(() => retainNativeJson(next.local));
  assert.equal(Object.hasOwn(next.local, 'rotationProofRef'), false);
  const measured = saved(await record(fixture(5)));
  assert.equal(retainNativeJson(measured).rotationProofRef, fixture(5).afterRef);
});

test('the first rotation remains a test, then the actual return supplies direction and a local Check', async () => {
  const first = fixture(5), second = fixture(6);
  assert.match(why(first), /Space is the remaining command with the unmeasured effect/);
  assert.doesNotMatch(why(first), /clockwise|return of/);
  const state = saved(await record(first));
  assert.deepEqual(state.rotate, { action: 'ACTION5', turn: 1 });
  assert.equal(state.rotationProofRef, first.afterRef);
  const value = { ...facts(second), rotationProofRef: state.rotationProofRef };
  const certified = captureChoiceRationale(candidate(second, value), second.choice.capturedAt)!;
  assert.match(renderSentence(certified.clause, second.palette), /return of action 5 showed.*clockwise direction over a quarter turn with Space/);
  assert.match(renderSentence(certified.clause, second.palette), /requires 2 remaining presses with Space/);
  assert.match(why(fixture(7)), /requires 1 remaining press with Space/);
  assert.match(expected(second, value), /clockwise direction over a quarter turn and the other pieces keep their positions/);
  assert.match(why(second, { ...value, measuredTurn: 3 }), /counterclockwise direction over a quarter turn/);
  assert.match(expected(second, { ...value, measuredTurn: 2 }), /over a half turn/);
});

test('a compatible turn, a no-effect return and a translation do not replace the original rotation witness', async () => {
  const first = fixture(5), second = fixture(6), move = fixture(8);
  const family = await record(first);
  const proof = saved(family).rotationProofRef;
  await record(second, family, { ...second.proposal.local, rotationProofRef: proof });
  assert.equal(saved(family).rotationProofRef, proof);
  // Explicit synthetic no-effect return: the fixture command is retained, but
  // the returned image equals its before image, so it establishes no rotation.
  await record(second, family, { ...second.proposal.local, rotationProofRef: proof }, second.before);
  assert.equal(saved(family).rotationProofRef, proof);
  await record(move, family, { ...move.proposal.local, rotationProofRef: proof });
  assert.equal(saved(family).rotationProofRef, proof);
  assert.notEqual(saved(family).rotationProofRef, move.afterRef);
});

test('old snapshots and foreign or future witness refs never become current-action certainty', () => {
  const row = fixture(6), value = facts(row);
  assert.equal(candidate(row, { ...value, rotationProofRef: undefined }), undefined);
  assert.equal(candidate(fixture(2), { ...facts(fixture(2)), lastMotion: { input: 'ACTION1', delta: [0, -1] } }), undefined);
  const future = row.decisionRef.replace(':revision:6:', ':revision:600:');
  assert.equal(captureChoiceRationale(candidate(row, { ...value, rotationProofRef: future }), row.choice.capturedAt), undefined);
  assert.equal(captureChoiceRationale(candidate(row, { ...value, rotationProofRef: 'foreign:epoch:1:revision:1:frame:aa' }), row.choice.capturedAt), undefined);
  const later = fixture(7), certified = captureChoiceRationale(candidate(later), later.choice.capturedAt)!;
  assert.equal(certified.facts.rotationProofRef, fixture(5).afterRef);
  assert.match(renderSentence(certified.clause, later.palette), /earlier action/);
  assert.doesNotMatch(renderSentence(certified.clause, later.palette), /return of action 6/);
});

test('approaching an overlap, testing it and finishing a separated route remain distinct', () => {
  assert.match(why(fixture(80)), /search did not find a route without overlap of the solid material.*Up approaches the temporary overlap/);
  assert.match(why(fixture(83)), /Right tests the temporary overlap/);
  assert.doesNotMatch(why(fixture(83)), /cannot|impossible|last move/);
  assert.match(why(fixture(93)), /search found a shortest route without overlap of the solid material/);
  assert.match(why(fixture(93)), /This move is the last move of the route/);
  assert.match(expected(fixture(83)), /from row 4, column 5 to row 4, column 6 and the other pieces keep their positions/);
});

test('the white control uses its current cell after reshaping, without attributing the new site to selection', () => {
  const row = fixture(202), value = facts(row);
  assert.deepEqual(value.control, { cell: [7, 10], ink: 0, part: 2, revealedBySelection: true });
  assert.equal(row.before[33]![24], 0);
  assert.equal(placedPorts(modelOf(row), 2, value.poses[2] as PortPose)[0].has([7, 10]), true);
  assert.match(why(row), /Click at pixel \(25, 34\) tests the white cell at row 11, column 8/);
  assert.match(why(row), /Check whether this cell changes the shape.*connections.*different pairing/);
  assert.doesNotMatch(why(row), /selection revealed|borders|separate control|has changed/);
  assert.match(expected(row), /Compare the shape.*connections.*Check whether the other pieces keep their positions/);
  const next = fixture(203), current = facts(next);
  assert.equal(current.control!.revealedBySelection, true);
  assert.deepEqual(current.control!.cell, [9, 10]);
  assert.equal(next.before[33]![30], 0);
  // The new model excludes the white control from solid material. It is no
  // longer the cell inside the original selected shape at [7, 10].
  assert.equal(placedPorts(modelOf(next), 2, current.poses[2] as PortPose)[0].has([9, 10]), false);
  assert.match(why(next), /Click at pixel \(31, 34\) tests the white cell at row 11, column 10/);
  assert.doesNotMatch(why(next), /selection revealed|row 11, column 8|borders/);
});

test('unknown connectors need marker discovery, whereas a known displaced piece needs selection before movement', () => {
  assert.match(why(fixture(201)), /first among 3 unmeasured pieces/);
  assert.match(expected(fixture(201)), /marks of the connections appear.*all pieces keep their positions/);
  assert.match(why(fixture(234)), /Select the piece.*to move this piece toward the projected fit/);
  assert.match(why(fixture(234)), /row 10, column 5 and row 15, column 6/);
  assert.doesNotMatch(why(fixture(234)), /first among.*unmeasured/);
});

test('continuation Checks use the current step pose and never replace the winning physical observation', () => {
  const first = fixture(235), final = fixture(240);
  assert.match(why(first), /This move is among 6 remaining moves/);
  assert.match(why(final), /This move is the last move of the route/);
  assert.match(expected(final), /from row 10, column 4 to row 10, column 5/);
  assert.doesNotMatch(expected(final), /from row 13, column 2/);
  assert.doesNotMatch(why(final), /completed|8 pairs|winning/);
  assert.deepEqual(candidate(final)!.facts.expected, raw(final).expected);
});

test('all native fixture candidates carry admissible independent Checks without changing their original commands', () => {
  for (const row of fixtures) {
    assert.match(row.locations.detail.sha256, /^[a-f0-9]{64}$/);
    const before = JSON.stringify(row.proposal.actions), chosen = candidate(row)!;
    assert.ok(chosen, 'candidate A' + row.sequence);
    assert.ok(isReasoningClause(chosen.clause, 0, ref => chosen.evidence.includes(ref)), 'Why A' + row.sequence);
    assert.ok(isReasoningClause(chosen.expected, 0, ref => chosen.evidence.includes(ref)), 'Check A' + row.sequence);
    assert.ok(captureChoiceRationale(chosen, row.choice.capturedAt), 'certificate A' + row.sequence);
    assert.equal(JSON.stringify(row.proposal.actions), before);
    assert.equal(chosen.facts.input, 'ACTION' + row.command.id);
    assert.deepEqual(chosen.facts.goal, raw(row).goal);
  }
});

