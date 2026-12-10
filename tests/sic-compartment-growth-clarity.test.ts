import assert from 'node:assert/strict';
import test from 'node:test';
import { compartmentGrowthChoiceRationale, type CompartmentLayout, type Gate } from '../src/sic/compartment-growth.ts';
import { selectTimedCompartment } from '../src/sic/timed-compartment-growth.ts';
import { composeCompartmentGrowthChoice, type CompartmentGrowthChoiceFacts } from '../src/sic/choice-compartment-growth-rationale.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const current = 'native:clarity:epoch:4:revision:50:frame:abcd';
const learned = 'native:clarity:epoch:1:revision:18:frame:bcde';
const evidence = [current, learned];
const roles = { food: 3, starter: 2, activated: 4, grower: 8, threshold: 9 };

function roomScene(referenceSide = 3, nextSide = 1) {
  const rows = Array.from({ length: 29 }, () => Array<number>(49).fill(1));
  const rooms: CompartmentLayout['rooms'] = Array.from({ length: 4 }, (_, index): CompartmentLayout['rooms'][number] => ({
    index, box: [1 + index * 12, 1, 11 + index * 12, 13],
  }));
  rooms.push({ index: 4, box: [1, 15, 11, 27] });
  for (const room of rooms) for (let y = room.box[1]; y <= room.box[3]; y++) {
    for (let x = room.box[0]; x <= room.box[2]; x++) rows[y]![x] = 0;
  }
  const gates: Gate[] = Array.from({ length: 3 }, (_, index): Gate => ({
    point: [12 + index * 12, 7], axis: [1, 0], rooms: [index, index + 1],
  }));
  gates.push({ point: [6, 14], axis: [0, 1], rooms: [0, 4] });
  for (const gate of gates) rows[gate.point[1]]![gate.point[0]] = 5;
  const draw = (room: number, side: number, color: number) => {
    const left = rooms[room]!.box[0] + 3, top = rooms[room]!.box[1] + 3;
    for (let y = top; y < top + side; y++) for (let x = left; x < left + side; x++) rows[y]![x] = color;
  };
  draw(0, 3, roles.grower);
  draw(1, 1, roles.starter);
  draw(2, nextSide, roles.starter);
  draw(3, referenceSide, roles.threshold);
  return { rows, layout: { floor: 0, rooms, gates } satisfies CompartmentLayout, gates };
}

function texts(choice: ChoiceRationale | undefined) {
  assert.ok(choice);
  const captured = captureChoiceRationale(choice, { observationRef: current, level: 4, sequence: 50, stepIndex: 0 });
  assert.ok(captured, 'All numeric and temporal source facts must survive the native capture boundary');
  assert.ok(captured.expected);
  return { why: renderSentence(captured.clause), check: renderSentence(captured.expected), captured };
}

test('the actual planner still opens the next approach passage after the required size is reached', () => {
  const { rows, layout, gates } = roomScene();
  const choice = selectTimedCompartment(layout, rows, roles, 5);
  assert.ok(choice);
  assert.equal(choice.phase, 'stage_growth');
  assert.equal(choice.focus[0]!.area, choice.threshold.area);
  assert.equal(choice.gate, gates[0]);
  const before = structuredClone(choice);
  const certificate = compartmentGrowthChoiceRationale(choice, layout, rows, 5, evidence, [learned]);
  const { why, check, captured } = texts(certificate);
  assert.match(why, /but the planned route has 3 closed passages/);
  assert.match(why, /next passage on the planned approach/);
  assert.match(why, /pixel \(37, 8\).*remains closed/);
  assert.match(check, /reserve changes from 5 turns to 4 turns/);
  assert.match(check, /planned route has 2 closed passages/);
  assert.match(check, /Compare the size.*with 9 pixels/);
  assert.doesNotMatch(check, /increases beyond/);
  assert.match(why, /extend the planned approach toward the reference piece/);
  assert.equal(captured.facts.connectedAfter, false);
  assert.deepEqual(choice, before, 'Explanation generation must leave the native plan unchanged');

  const smaller = roomScene(5);
  const growthChoice = selectTimedCompartment(smaller.layout, smaller.rows, roles, 5);
  assert.ok(growthChoice);
  assert.equal(growthChoice.phase, 'stage_growth');
  const smallerText = texts(compartmentGrowthChoiceRationale(growthChoice, smaller.layout, smaller.rows, 5, evidence, [learned]));
  assert.match(smallerText.check, /increases beyond 9 pixels/,
    'The same source branch must still ask about growth while the tracked size is below the reference');
  assert.doesNotMatch(smallerText.why, /matches the size of the reference piece/);

  const missing = structuredClone(rows);
  missing[4]![16] = 0; // Remove the observed participant in the first intermediate room.
  assert.equal(selectTimedCompartment(layout, missing, roles, 5), null,
    'Removing the actual approach premise must remove this choice, rather than preserve a plausible story');
});

test('a closing click explains one turn with the already reachable participant and preserves the approach', () => {
  const { rows, layout, gates } = roomScene(5, 4);
  rows[gates[0]!.point[1]]![gates[0]!.point[0]] = 0;
  rows[gates[3]!.point[1]]![gates[3]!.point[0]] = 0;
  const choice = selectTimedCompartment(layout, rows, roles, 5, undefined, true);
  assert.ok(choice);
  assert.equal(choice.phase, 'advance_growth');
  assert.equal(choice.gate, gates[3]);
  assert.equal(choice.expectedOpen, false);
  const { why, check, captured } = texts(compartmentGrowthChoiceRationale(choice, layout, rows, 5, evidence, [learned]));
  assert.match(why, /can reach 1 other piece/);
  assert.match(why, /Close the passage at pixel \(7, 15\) to advance 1 turn/);
  assert.match(why, /preserves the open route/);
  assert.match(check, /passage at pixel \(7, 15\) closes/);
  assert.match(check, /beyond 9 pixels/);
  assert.equal(captured.facts.preservesApproach, true);
  assert.equal(captured.facts.preservesAccess, true);
});

test('the ready route supports opening the final barrier without asserting that contact has happened', () => {
  const { rows, layout, gates } = roomScene();
  for (const gate of gates.slice(0, 2)) rows[gate.point[1]]![gate.point[0]] = 0;
  const choice = selectTimedCompartment(layout, rows, roles, 5, undefined, true);
  assert.ok(choice);
  assert.equal(choice.phase, 'open_encounter');
  assert.equal(choice.gate, gates[2]);
  const { why, check, captured } = texts(compartmentGrowthChoiceRationale(choice, layout, rows, 5, evidence, [learned]));
  assert.match(why, /planned route has 1 closed passage/);
  assert.match(why, /Open the passage at pixel \(37, 8\) to connect/);
  assert.match(check, /Check whether.*meet/);
  assert.doesNotMatch(why, /completed|won|met/);
  assert.equal(captured.facts.connectedAfter, true);
});

function facts(phase: CompartmentGrowthChoiceFacts['phase']): CompartmentGrowthChoiceFacts {
  return { phase, gate: [10, 10], opens: true,
    tracked: { box: [2, 2, 4, 4], color: 8, area: 9, room: 0 },
    reference: { box: [22, 2, 24, 4], color: 9, area: 9, room: 1 },
    companions: [], route: [], boundary: null, connectedBefore: false, connectedAfter: true,
    reachableBefore: 0, newlyReachable: 0, preservesAccess: true, preservesApproach: true,
    turns: 5, reusesClock: false, matchingShape: true, learningEvidence: [learned], feeding: [] };
}

test('the first encounter retains its learned opening and its untested outcome as separate facts', () => {
  const f = facts('encounter');
  const { why, check } = texts(composeCompartmentGrowthChoice(f, evidence));
  assert.match(why, /share the same shape/);
  assert.match(why, /earlier test showed.*opens/);
  assert.match(why, /result of the encounter is unknown/);
  assert.match(check, /Check whether.*meet/);
  assert.equal(composeCompartmentGrowthChoice({ ...f, learningEvidence: [] }, [current]), undefined);
  assert.equal(composeCompartmentGrowthChoice({ ...f, matchingShape: false }, evidence), undefined);
});

test('feeding exposes the actual comparison and checks resource use, not only piece size', () => {
  const f: CompartmentGrowthChoiceFacts = { ...facts('feed_route'), connectedAfter: false, feeding: [
    { point: [10, 10], participants: 3, resources: 1, links: 2, score: 1.5 },
    { point: [20, 10], participants: 1, resources: 3, links: 2, score: 1.5 },
  ] };
  const { why, check, captured } = texts(composeCompartmentGrowthChoice(f, evidence));
  assert.match(why, /3 pieces and 1 resource through 2 passages/);
  assert.match(why, /comparison divides the product of 3 pieces and 1 resource by 2 passages/);
  assert.match(why, /tied routes follow the order of the search/);
  assert.match(check, /small pieces use the reachable resources/);
  assert.deepEqual(captured.facts.feeding, f.feeding);
  assert.equal(composeCompartmentGrowthChoice({ ...f, feeding: [] }, evidence), undefined);
});

test('a future source observation cannot certify an earlier compartment decision', () => {
  const future = 'native:clarity:epoch:4:revision:51:frame:cdef';
  const certificate = composeCompartmentGrowthChoice(facts('encounter'), [current, future]);
  assert.ok(certificate);
  assert.equal(captureChoiceRationale(certificate, {
    observationRef: current, level: 4, sequence: 50, stepIndex: 0,
  }), undefined);
});

test('joining checks accessibility rather than claiming that the participants physically meet in this turn', () => {
  const f: CompartmentGrowthChoiceFacts = { ...facts('join_candidates'),
    tracked: { box: [30, 33, 32, 35], area: 5, color: 8, room: 5 },
    reference: { box: [51, 40, 53, 42], area: 9, color: 15, room: 11 },
    gate: [49, 34], connectedAfter: false, newlyReachable: 2,
    companions: [
      { box: [59, 27, 59, 27], area: 1, color: 11, room: 7 },
      { box: [59, 34, 59, 34], area: 1, color: 11, room: 7 },
    ], route: [{ point: [49, 34], open: false }], turns: 9 };
  const { check, captured } = texts(composeCompartmentGrowthChoice(f, evidence));
  assert.match(check, /Check whether.*can reach the other pieces/);
  assert.doesNotMatch(check, /Check whether.*reaches the other pieces|meet/);
  assert.equal(captured.facts.newlyReachable, 2);
});

test('a participant of equal area is not described as smaller than the tracked piece', () => {
  const f: CompartmentGrowthChoiceFacts = { ...facts('stage_growth'),
    tracked: { box: [38, 6, 39, 7], area: 4, color: 8, room: 2 },
    reference: { box: [57, 39, 61, 43], area: 13, color: 15, room: 11 },
    companions: [{ box: [45, 27, 46, 28], area: 4, color: 11, room: 6 }],
    route: [{ point: [38, 17], open: false }, { point: [49, 41], open: false }],
    gate: [38, 17], connectedAfter: false, boundary: [49, 41] };
  const equal = texts(composeCompartmentGrowthChoice(f, evidence));
  assert.match(equal.why, /to reach 1 other piece/);
  assert.doesNotMatch(equal.why, /smaller piece/);
  const smaller = texts(composeCompartmentGrowthChoice({ ...f,
    companions: [{ ...f.companions[0]!, area: 1 }] }, evidence));
  assert.match(smaller.why, /to reach 1 smaller piece/);
});
