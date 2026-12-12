import test from 'node:test';
import assert from 'node:assert/strict';
import { geometricComponents } from '../src/logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { measureChangedRegions } from '../src/logos-engine/v6-public-return-visuals.ts';
import { poseFamilyKey } from '../src/sic/pose-families.ts';
import { observedInputChange, interruptedWalk } from '../src/sic/observed-board-changes.ts';
import { preparedPhysicalReturn } from '../src/sic/prepared-physical-return.ts';
import { travelReading } from '../src/sic/travel-reading.ts';
import { action, renderSentence, type Clause } from '../src/sic/reasoning-english.ts';

const render = (c?: Clause) => c && renderSentence(c);
const ref = 'sample:epoch:1:revision:3:frame:face';
const capturedAt = { sequence: 2, level: 1, observationRef: ref, stepIndex: 0 };
const receipt = { sequence: 3, fromLevel: 1, toLevel: 1, frameCount: 1, sessionId: 'sample', command: 4,
  nativeCheck: { family: 'sic_test_prepared_effects', reason: 'measure_prepared_return', experimentVerdict: 'supported',
    observationRef: 'sample:epoch:1:revision:4:frame:feed' } };

test('two similar pieces and one local change do not establish either motion or selection', () => {
  const before = [[1,2,1,1,2,1,3,3,3],[2,2,7,2,2,7,3,1,3],[1,2,1,1,2,1,3,3,3]];
  const after = structuredClone(before);
  after[0]![1] = 7;
  after[1]![2] = 2;
  const q = { criterion: 'travel.reach_mark_before_contact', expected: action('move'), capturedAt,
    facts: { travelGrid: { pitch: 3, phase: [0,0], ink: 2, floor: 1 }, command: 'ACTION4', actor: '0,0', target: '6,0' } };
  const r = { ...receipt, nativeCheck: { family: 'sic_public_input_exploration', reason: 'observed_public_input_return',
    observationRef: receipt.nativeCheck.observationRef } };
  const read = () => render(travelReading(q as never, r as never, false, { before, after, frames: [after] }));
  assert.match(read()!, /stayed at row 1, column 1.*exchanged their colors.*mark.*unchanged/);
  after[0]![6] = 4;
  assert.equal(read(), undefined);
});

test('matching a colored pattern tolerates a turn, but not a different accent', () => {
  const before = [[0,1,0,0,0,0],[1,1,7,0,0,0],[0,1,0,0,0,0]];
  const after = [[0,0,0,0,7,0],[0,0,0,1,1,1],[0,0,0,0,1,0]];
  const read = () => render(observedInputChange(before, after, measureChangedRegions(before, after).regions));
  assert.match(read()!, /center.*rightward movement covered 3 pixels/);
  after[0]![4] = 5;
  assert.equal(read(), undefined);
});

test('a stopped walk requires a change outside both cells', () => {
  const before = [[8,1,1,1]], after = [[1,8,1,1]];
  const read = () => render(interruptedWalk(action('move'), before, after, [0,0,0,0], [1,0,1,0], 'push'));
  assert.equal(read(), undefined);
  after[0]![3] = 5;
  assert.match(read()!, /stopped to verify the route before the push.*pixel \(4, 1\)/);
});

function setup(push: boolean) {
  const board = (actor: number, part: number) => {
    const rows = Array.from({ length: 9 }, () => Array<number>(12).fill(0));
    rows[2]![actor] = rows[2]![actor+1] = rows[3]![actor] = 7;
    rows[2]![part] = rows[3]![part] = 8;
    return rows;
  };
  const before = board(1, 5), after = push ? board(5,9) : board(9,5);
  const shape = geometricComponents(before).find(p => p.color === 7)!;
  const actor = symbolicDigest(poseFamilyKey({ ...shape, palette_value: shape.color })).slice(0,24);
  const p = [3,5], c = [10,5], arrival = [19,5], placed = push ? [18,5] : c;
  const step = { p, c, op: 'ACTION4', stage: push ? 'write' : 'read', to: push ? [11,5] : arrival, placed };
  const guard = { actor: p, piece: c, index: 0, observation: ref, indicatorMatched: true };
  const q = { criterion: push ? 'prepared.change_stalled_access' : 'prepared.read_prepared_access', capturedAt,
    expected: action('reach'), evidence: [ref], facts: { step, offset: 0, index: 0, selectedPlacement: placed,
      guard, arrival, witnessRefs: [ref], controls: [], cause: { op: push ? 'ACTION1' : 'ACTION4',
        actor, arrival, tag: 'projected_access_limit' } } };
  const read = (frames = [after]) => render(preparedPhysicalReturn(receipt as never, q as never, false, { before, after, frames }));
  return { read, after, guard, q };
}

test('placement prepares a later test without claiming a transfer', () => {
  const { read, after } = setup(true);
  assert.match(read()!, /movable piece moved.*controlled piece moved.*prepared the test of Up/);
  after[2]![9] = 0;
  assert.equal(read(), undefined);
});

test('a transfer requires two poses, a fixed part, a checked indicator and the settled image', () => {
  const { read, after, guard, q } = setup(false);
  assert.match(read()!, /movable piece stayed.*transfer confirmed/);
  assert.equal(read([]), undefined);
  guard.indicatorMatched = false;
  assert.equal(read(), undefined);
  guard.indicatorMatched = true;
  q.facts.witnessRefs = ['other'];
  assert.equal(read(), undefined);
  q.facts.witnessRefs = [ref];
  after[3]![5] = 3;
  assert.equal(read(), undefined);
});
