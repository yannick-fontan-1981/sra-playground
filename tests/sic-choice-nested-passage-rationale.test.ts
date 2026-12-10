import assert from 'node:assert/strict';
import test from 'node:test';
import { nestedPassageRouteChoice, type NestedPassageChoiceFacts } from '../src/sic/choice-nested-passage-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicNestedPassage } from '../src/sic/nested-passage.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

const ref = 'passage-proof:epoch:1:revision:4:frame:abcd0001';
const instant = { observationRef: ref, sequence: 4, level: 1, stepIndex: 0 };
const base: NestedPassageChoiceFacts = {
  kind: 'opening', command: 'ACTION2', shortest: true, routeLength: 6, carried: 2,
  carriedRooms: [2, 3], onlyShift: true, rejected: [],
  room: { index: 1, width: 22, height: 13, before: [9, 17, 30, 29], after: [9, 18, 30, 30] },
  parent: { index: 0, width: 46, height: 43, before: [4, 4, 49, 46], after: [4, 4, 49, 46] },
  openingRoom: { index: 1, width: 22, height: 13, before: [9, 17, 30, 29], after: [9, 18, 30, 30] },
  opening: { before: [9, 24], after: [9, 25], projected: [11, 27] },
  clearedRouteCell: null, movedRouteWall: null, clearance: null, laterRoom: null,
  source: { before: [19, 23], after: [19, 24] }, exit: [4, 26],
  before: { publicLayout: true }, projected: { selected: 1 }, connection: { projected: true }, route: { retained: true },
};
const compose = (facts: NestedPassageChoiceFacts) => {
  const value = nestedPassageRouteChoice(facts, [ref]);
  assert.ok(captureChoiceRationale(value, instant), 'Both channels must use admissible typed grammar before the command');
  return { value, why: renderSentence(value.clause), expected: renderSentence(value.expected!) };
};

test('the current, next and final opening are distinct, and an only usable shift retains the route goal and cost', () => {
  const original = structuredClone(base), { value, why, expected } = compose(base);
  assert.match(why, /projected passage needs an opening at pixel \(12, 28\)/);
  assert.match(why, /Use Down to move the room with 22 columns and 13 rows at pixel \(10, 18\) to pixel \(10, 19\)/);
  assert.match(why, /opening of this room at pixel \(10, 25\) to pixel \(10, 26\)/);
  assert.match(why, /remaining route may bring this opening to pixel \(12, 28\)/);
  assert.match(why, /shortest route with 6 commands to connect the source at pixel \(20, 24\) and the exit at pixel \(5, 27\)/);
  assert.match(why, /excludes the other shifts/);
  assert.match(expected, /opening of this room reaches pixel \(10, 26\)/);
  assert.doesNotMatch(expected, /pixel \(12, 28\)/, 'The check cannot demand the final opening on this intermediate move');
  assert.match(expected, /source reaches pixel \(20, 25\)/);
  assert.deepEqual(value.facts.opening, base.opening);
  assert.deepEqual(base, original, 'Explanation must not alter the selected placement');
});

test('a selection prepares an independent move but checks only the highlight and unchanged walls', () => {
  const { why, expected } = compose({ ...base, kind: 'select', command: 'ACTION6', carried: 0, carriedRooms: [], onlyShift: false,
    room: { ...base.room, after: base.room.before }, opening: { ...base.opening!, after: base.opening!.before },
    source: { before: base.source.before, after: base.source.before } });
  assert.match(why, /Select the room.*prepare the independent movement.*within the room with 46 columns and 43 rows/);
  assert.match(why, /projected passage needs an opening at pixel \(12, 28\)/);
  assert.match(why, /planned movement may bring the opening.*pixel \(10, 25\) to pixel \(12, 28\)/);
  assert.match(expected, /highlight marks the room/);
  assert.match(expected, /all walls stay in place/);
  assert.doesNotMatch(expected, /shift|source reaches|opening.*reaches/);
});

test('a wall released now differs from a wall that still needs later moves', () => {
  const common = { ...base, opening: null, openingRoom: null, carried: 0, carriedRooms: [], onlyShift: false };
  const clear = compose({ ...common, kind: 'clear_wall', clearedRouteCell: [8, 9] });
  const prepare = compose({ ...common, kind: 'prepare_wall', movedRouteWall: { before: [8, 9], after: [8, 10] } });
  assert.match(clear.why, /passage needs the cell at pixel \(9, 10\) but the wall.*occupies this cell/);
  assert.match(clear.why, /to free the cell at pixel \(9, 10\)/);
  assert.match(clear.expected, /wall.*clears the cell at pixel \(9, 10\)/);
  assert.match(prepare.why, /passage needs the removal of the wall.*pixel \(9, 10\)/);
  assert.match(prepare.why, /may shift a cell of this wall from pixel \(9, 10\) to pixel \(9, 11\)/);
  assert.doesNotMatch(prepare.why, /to free/);
  assert.match(prepare.expected, /cell of the moving wall appears at pixel \(9, 11\)/);
});

test('a sibling clearance identifies the blocked later room and the passage opening it prepares', () => {
  const { why, expected } = compose({ ...base, kind: 'clear_room', opening: null, openingRoom: null,
    clearance: { room: 4, footprint: [20, 30, 28, 38], conflict: [20, 30, 25, 30] },
    laterRoom: { index: 4, width: 9, height: 9, before: [26, 30, 34, 38], after: [26, 30, 34, 38], opening: [20, 34] } });
  assert.match(why, /later move of the room with 9 columns and 9 rows at pixel \(27, 31\) needs the space at pixel \(21, 31\)/);
  assert.match(why, /but the room with 22 columns and 13 rows.*occupies this space/);
  assert.match(why, /projected passage uses the opening.*pixel \(21, 35\)/);
  assert.match(expected, /clears the overlap at pixel \(21, 31\)/);
});

test('an opening carried inside the moved room is not attributed to its outer wall', () => {
  const { why, expected } = compose({ ...base,
    openingRoom: { index: 2, width: 5, height: 5, before: [12, 20, 16, 24], after: [12, 21, 16, 25] } });
  assert.match(why, /opening of the room with 5 columns and 5 rows at pixel \(13, 21\)/);
  assert.match(expected, /opening of the room with 5 columns and 5 rows/);
  assert.doesNotMatch(why, /opening of this room/);
});

test('a retained placement route never acquires the shortest guarantee and an arrived opening has no future gap', () => {
  const { why } = compose({ ...base, shortest: false, onlyShift: false, opening: { before: [11, 26], after: [11, 27], projected: [11, 27] },
    rejected: ['prior-position/rejected-position'] });
  assert.match(why, /retained route with 6 commands may connect/);
  assert.doesNotMatch(why, /shortest|remaining route may bring/);
  assert.match(why, /earlier returns excluded 1 contradicted placement/);
});

test('testing an already modeled connection keeps the arriving flow as an unobserved check', () => {
  const { why, expected } = compose({ ...base, kind: 'test', command: 'ACTION5', onlyShift: false });
  assert.match(why, /model predicts that the measured opening connects the source and the exit/);
  assert.match(why, /Use Space to test/);
  assert.match(expected, /check whether 1 line connects the source at pixel \(20, 24\) and the exit at pixel \(5, 27\)/i);
  assert.doesNotMatch(why, /arrived|completed|observed flow/);
});

test('captured explanation facts cannot acquire a future observation or mutate with the planner object', () => {
  const facts = structuredClone(base), raw = nestedPassageRouteChoice(facts, [ref]);
  const captured = captureChoiceRationale(raw, instant)!;
  const original = renderSentence(captured.clause);
  facts.opening!.projected = [99, 99]; facts.carriedRooms = [];
  assert.equal(renderSentence(captured.clause), original);
  assert.deepEqual(captured.facts.opening, base.opening);
  assert.equal(captureChoiceRationale({ ...raw, evidence: [ref.replace('revision:4', 'revision:5')] }, instant), undefined);
});

test('the native owner attaches its measured room, source and exit before a connection test returns', async () => {
  const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(5));
  const frame = (l: number, t: number, r: number, b: number, ink: number, opening: number) => {
    rows[t]!.fill(ink, l, r + 1); rows[b]!.fill(ink, l, r + 1);
    for (let y = t + 1; y < b; y++) { if (y !== opening) rows[y]![l] = ink; rows[y]![r] = ink; }
  };
  frame(6, 6, 57, 51, 3, 23); frame(9, 9, 50, 44, 15, 23); frame(14, 14, 22, 22, 8, 17);
  for (let y = 22; y <= 24; y++) rows[y]!.fill(12, 0, 3);
  rows[17]![17] = 15;
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows), level: 1,
    levels_completed: 0, state: 'NOT_FINISHED', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5', 'ACTION6'] }, 4, 'passage-native');
  const proposal = await createSicNestedPassage().propose(observation, rows, [], 40);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, [{ action_ref: 'ACTION5', data: {} }]);
  const value = proposal.steps![0]!.resolutionExplanation!.choice!;
  const facts = value.facts as unknown as NestedPassageChoiceFacts;
  assert.equal(facts.kind, 'test'); assert.equal(facts.command, 'ACTION5');
  assert.equal(facts.room.index, proposal.move.position.selected);
  assert.deepEqual(facts.source.before, facts.source.after);
  assert.ok(captureChoiceRationale(value, { ...instant, observationRef: observation.observation_ref }));
  assert.deepEqual(value.clause, nestedPassageRouteChoice(facts, value.evidence).clause);
});
