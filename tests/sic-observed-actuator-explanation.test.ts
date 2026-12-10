import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeObservation, NativePoint, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { relativeArrangementProject } from '../src/logos-engine/v6-relative-arrangements-geometry.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { createSicObservedActuatorArrangement } from '../src/sic/observed-actuator-arrangement.ts';
import { composeObservedActuatorReturn, measureObservedActuatorReturn, observedActuatorExplanation, readObservedActuatorReturn,
  type ActuatorReturnChoice } from '../src/sic/observed-actuator-explanation.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-observed-actuator-explanation.json.gz', import.meta.url))).toString());
const wording = (value: NonNullable<ReturnType<typeof measureObservedActuatorReturn>>) => {
  const clause = composeObservedActuatorReturn(value); assert.ok(isReasoningClause(clause)); return renderSentence(clause);
};
function sample(index = 1) {
  // These retained public reference sessions are synthetic transitions, not native TRIA actions.
  const s = fixture.reference[index], first = s.beforePublic.frame_rows as NativeRows, second = s.afterPublic.frame_rows as NativeRows;
  const before = s.beforeObservation as NativeObservation, after = s.afterObservation as NativeObservation;
  const layout = relativeArrangementProject(before, first)!, next = relativeArrangementProject(after, second)!;
  const choice: ActuatorReturnChoice = index === 0 ? { kind: 'select', piece: next.selected!.xy }
    : { kind: 'place', pad: layout.pads[0]!.ref, marker: next.pads[0]!.selected!.xy,
      expected: next.selected!.xy, goal: [3, 4], routeClicks: 2 };
  return { before, after, first, second, frames: [] as NativeRows[], layout, choice };
}

test('F choices retain both route destination and immediate landing and compose Check independently', () => {
  for (const s of fixture.samples) {
    const original = structuredClone(s.facts);
    const choice = observedActuatorExplanation({ ...s.facts, point: [s.command.data.x, s.command.data.y],
      pieceCount: s.facts.destination.target.length }, s.knownCitedEvidence);
    const captured = captureChoiceRationale(choice, { observationRef: s.decisionRef, sequence: s.sequence - 1, level: s.level, stepIndex: 0 });
    assert.ok(captured?.expected); assert.ok(isReasoningClause(captured.clause)); assert.ok(isReasoningClause(captured.expected));
    assert.deepEqual(s.facts, original);
    const why = renderSentence(captured.clause), check = renderSentence(captured.expected);
    if (s.sequence === 97) {
      assert.match(why, /Click at pixel \(4, 58\).*row 3, column 3.*row 3, column 1/);
      assert.match(why, /next landing at row 12, column 11/);
      assert.match(why, /route of 2 clicks.*planned destination at row 7, column 11/);
      assert.match(why, /count of 15 clicks among the compared arrangements/);
      assert.match(why, /position of each piece before the destination of each piece/);
      assert.match(why, /first mismatch of the placements resolves the tie of the cost/i);
      assert.match(check, /next landing at row 12, column 11/); assert.match(check, /8 other pieces/);
      assert.doesNotMatch(check, /row 7, column 11|complete/);
    } else if (s.sequence === 119) {
      assert.match(why, /Click at pixel \(40, 58\)/); assert.match(why, /next landing matches the planned destination/);
      assert.match(check, /next landing at row 6, column 10/); assert.doesNotMatch(why + check, /winning|completed|will win/);
    } else {
      assert.match(why, /piece at row 8, column 11 must reach.*row 5, column 13/);
      assert.match(check, /selection is at row 8, column 11/); assert.match(check, /all 9 pieces keep/);
    }
  }
});

test('public piece and panel measurements confirm the immediate landing, preserve other pieces and leave the route goal open', () => {
  const args = sample(), f = measureObservedActuatorReturn(args)!;
  assert.ok(f); assert.ok(readObservedActuatorReturn(f, args.before.observation_ref, args.after.observation_ref));
  assert.deepEqual(f.returned?.landing, [2, 2]); assert.equal(f.returned?.predictionMatched, true);
  assert.equal(f.returned?.preserved, 1); assert.equal(f.returned?.matchesReference, false);
  const text = wording(f);
  assert.match(text, /selected piece reached row 3, column 3/i); assert.match(text, /other piece kept the positions/);
  assert.match(text, /planned destination at row 5, column 4 remains unconfirmed/);
  assert.match(text, /planned route would require 1 remaining click toward row 5, column 4/);
  assert.doesNotMatch(text, /completion|positions.*match the visible example/);
});

test('a selection exposes controls while leaving every piece in its observed position', () => {
  const args = sample(0), f = measureObservedActuatorReturn(args)!;
  assert.equal(f.returned?.predictionMatched, true); assert.equal(f.returned?.preserved, 2);
  assert.match(wording(f), /selection moved to row 2, column 2/i);
  assert.match(wording(f), /Both pieces kept the positions/); assert.match(wording(f), /panels.*showed 1 mark/);
});

test('a measured learning return preserves the origin and does not assert a route destination', () => {
  const args = sample(2), choice: ActuatorReturnChoice = { ...args.choice, kind: 'learn', axis: 0 };
  const f = measureObservedActuatorReturn({ ...args, choice })!;
  assert.equal(f.returned?.predictionMatched, true);
  assert.match(wording(f), /selected piece moved from row 3, column 3 to row 3, column 4/i);
  assert.doesNotMatch(wording(f), /destination|completion/);
});

test('an unexpected second-piece displacement blocks identity and remaining-route claims', () => {
  const args = sample(), second = args.second.map(row => [...row]);
  const origin = args.layout.objects.find(piece => piece.value === 12)!.point;
  const left = origin[0] - 1, top = origin[1] - 1;
  const moving = Array.from({ length: 3 }, (_, y) => second[top + y]!.slice(left, left + 3));
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
    second[top + y]![left + x] = args.layout.terrain[0]!;
    second[top + 3 + y]![left + x] = moving[y]![x]!;
  }
  const f = measureObservedActuatorReturn({ ...args, second })!;
  assert.ok(f.returned); assert.equal(f.returned.predictionMatched, false); assert.equal(f.returned.landing, null);
  assert.match(wording(f), /landing.*remains unconfirmed/); assert.match(wording(f), /positions of the other pieces remain unconfirmed/);
  assert.doesNotMatch(wording(f), /planned route would require|piece reached/);
});

function terminal() {
  const args = sample(), settled = args.second.map(row => [...row]);
  const tile = (point: NativePoint) => [args.layout.board[0] + 1 + point[0] * args.layout.size,
    args.layout.board[1] + 1 + point[1] * args.layout.size] as const;
  const [sx, sy] = tile([2, 2]), [tx, ty] = tile([3, 4]), [ex, ey] = tile([0, 0]);
  const piece = Array.from({ length: args.layout.size }, (_, y) => settled[sy + y]!.slice(sx, sx + args.layout.size));
  const empty = Array.from({ length: args.layout.size }, (_, y) => settled[ey + y]!.slice(ex, ex + args.layout.size));
  for (let y = 0; y < args.layout.size; y++) for (let x = 0; x < args.layout.size; x++) {
    settled[sy + y]![sx + x] = empty[y]![x]!; settled[ty + y]![tx + x] = piece[y]![x]!;
  }
  // Synthetic old-board witness: source reference has ink3 two cells left of ink12.
  const after = { ...args.after, levels_completed: args.before.levels_completed + 1, level_epoch: args.before.level_epoch + 1, level: 2 };
  const next = settled.map(row => row.map(() => 0));
  return { ...args, after, second: next, frames: [[], settled, next] as NativeRows[],
    choice: { ...args.choice, expected: [3, 4] as NativePoint, goal: [3, 4] as NativePoint, routeClicks: 1 }, settled };
}

test('an old-board witness establishes the relation independently of the official counter and preserves original frame ordinal', () => {
  const args = terminal(), f = measureObservedActuatorReturn(args)!;
  assert.ok(f); assert.equal(f.frameIndex, 1); assert.equal(f.returned?.matchesReference, true);
  assert.ok(readObservedActuatorReturn(f, args.before.observation_ref, args.after.observation_ref));
  assert.match(wording(f), /relative positions of the pieces match the visible example at frame 2/);
  assert.match(wording(f), /selected piece reached the planned destination at row 5, column 4/);
  assert.match(wording(f), /game recorded the completion of level 1/);
  const wrongPrediction = measureObservedActuatorReturn({ ...args, choice: { ...args.choice, expected: [2, 2], goal: [2, 2] } })!;
  assert.equal(wrongPrediction.returned?.matchesReference, true); assert.equal(wrongPrediction.returned?.predictionMatched, false);
  assert.match(wording(wrongPrediction), /planned destination at row 3, column 3 remains unconfirmed/);
  assert.doesNotMatch(wording(wrongPrediction), /matches the next landing|reached the planned destination/);
});

test('missing, small or next-board frames leave the individual landing and reference match unconfirmed', () => {
  const args = terminal();
  for (const frames of [[], [[]], [[[1]]], [args.second]]) {
    const f = measureObservedActuatorReturn({ ...args, frames })!;
    assert.equal(f.returned, null); assert.equal(f.frameIndex, null);
    assert.match(wording(f), /landing.*remains unconfirmed/); assert.match(wording(f), /match of the visible example remains unconfirmed/);
    assert.match(wording(f), /game recorded the completion of level 1/); assert.doesNotMatch(wording(f), /reached|positions.*match the/);
  }
  // A new reference beside coincidentally matching piece positions is not the prior arrangement.
  const changed = args.settled.map(row => [...row]);
  const [l, t, r, b] = args.layout.legend.box;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) changed[y]![x] = 0;
  assert.equal(measureObservedActuatorReturn({ ...args, frames: [changed] })?.returned, null);
  assert.equal(measureObservedActuatorReturn({ ...sample(), after: { ...sample().after, level_epoch: 2 } }), undefined);
  for (const rows of [[], [[]], [[1]]] as NativeRows[]) {
    assert.equal(measureObservedActuatorReturn({ ...sample(), first: rows }), undefined);
    assert.equal(measureObservedActuatorReturn({ ...sample(), second: rows })?.returned, null);
  }
});

test('the return reader refuses contradictory identities, evidence references and unsupported terminal claims', () => {
  const args = sample(), f = measureObservedActuatorReturn(args)!;
  const read = (value: unknown) => readObservedActuatorReturn(value, args.before.observation_ref, args.after.observation_ref);
  assert.equal(read({ ...f, afterRef: 'future' }), undefined);
  assert.equal(read({ ...f, selectedBefore: null }), undefined);
  assert.equal(read({ ...f, reference: [f.reference[0], f.reference[0]] }), undefined);
  assert.equal(read({ ...f, returned: { ...f.returned, landing: [3, 4] } }), undefined);
  assert.equal(read({ ...f, returned: { ...f.returned, matchesReference: true } }), undefined);
  assert.equal(read({ ...f, returned: { ...f.returned, pieces: [null] } }), undefined);
  assert.equal(read({ ...f, returned: { ...f.returned, pieces: [{ xy: [1000, 1000], value: 3 }] } }), undefined);
  assert.equal(read({ ...f, completedLevel: 1 }), undefined);
  assert.equal(read({ ...f, frameIndex: 0 }), undefined);
});

test('the native record preserves measured return facts while its planner acquisition stays unchanged', async () => {
  const args = sample(), family = createSicObservedActuatorArrangement();
  const proposal = { layout: args.layout, choice: args.choice, memory: { epoch: args.before.level_epoch,
    scope: args.layout.scope_ref, gains: {}, pieces: {}, rejected: [], refs: [], blocked: false }, needId: 'unit' };
  const record = await family.record!(args.before, args.after, { action_ref: 'ACTION6', data: { x: 45, y: 29 } },
    args.first, args.second, proposal as any, 0, []);
  const facts = readObservedActuatorReturn(record.resolutionObservation, args.before.observation_ref, args.after.observation_ref);
  assert.equal(facts?.returned?.predictionMatched, true); assert.deepEqual(facts?.returned?.landing, [2, 2]);
  assert.equal((family.state!() as any).state.blocked, false);
  const end = terminal(), completed = await family.record!(end.before, end.after, { action_ref: 'ACTION6' },
    end.first, [], { ...proposal, choice: end.choice } as any, 0, []);
  const missing = readObservedActuatorReturn(completed.resolutionObservation, end.before.observation_ref, end.after.observation_ref);
  assert.ok(missing); assert.equal(missing.returned, null); assert.match(wording(missing), /completion of level 1/);
});
