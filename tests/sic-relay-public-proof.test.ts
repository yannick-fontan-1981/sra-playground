import test from 'node:test';
import assert from 'node:assert/strict';
import { actorChoiceRationale, type ActorChoiceFacts, type ActorCell } from '../src/sic/choice-actor-rationales.ts';
import { actorRelayFinding, measureRelayReturn } from '../src/sic/actor-relay-return.ts';
import { withActorRouteExpectation } from '../src/sic/choice-actor-expectation.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

const beforeRef = 'session:epoch:1:revision:1:frame:a', afterRef = 'session:epoch:1:revision:2:frame:b';
const grid = { pitch: 3, phase: [0, 0] as const, mask: [1, 3, 4, 5, 7], floor: 3 };
const row = (first: number, second: number, landing = 3) => [
  [3, first, 3, 3, second, 3, 3, landing, 3],
  [8, 8, 8, 2, 2, 2, landing, landing, landing],
  [3, 8, 3, 3, 2, 3, 3, landing, 3],
];
const start = row(0, 2), selected = row(8, 0);
const landed = row(3, 0, 8);
landed[1]!.fill(3, 0, 3);
landed[2]![1] = 3;
const a: ActorCell = [0, 0], b: ActorCell = [1, 0], c: ActorCell = [2, 0];
const pieces = [{ ink: 8, from: a, to: c }, { ink: 2, from: b, to: b }];
const facts: ActorChoiceFacts = {
  kind: 'select_actor_for_relay_plan', actor: 8, command: 'ACTION6', from: a, select: 2, index: 0, planned: 1,
  actors: [{ ink: 8, cell: a }, { ink: 2, cell: b }], goals: [c], unoccupied: [c], directions: [],
  role: { moved: true, contact: true, capacity: 1 }, next: { actor: 2, command: 'ACTION5', from: b, to: b },
  reflection: { visible: true, landings: [c] },
  relay: { goals: [c], remaining: 1, addedSupports: [], movedLoads: [], finalActors: [b, c],
    future: { kind: 'transfer', at: b, target: b, remaining: 0, command: 'ACTION5' } },
  relayStep: { pieces, transfer: { command: 'ACTION5', pieces: [pieces[0]!] }, turnLength: 1 },
};
const choose = actorChoiceRationale(facts, [beforeRef])!;
const captured = { ...choose, capturedAt: { level: 1, sequence: 0, stepIndex: 0, observationRef: beforeRef } };
const boards = { before: start, after: selected, frames: [selected] };
const proof = measureRelayReturn(choose, grid, beforeRef, afterRef, boards, false)!;
const receipt = { command: 6, clickPosition: [4, 1], nativeCheck: { matched: true, observationFacts: proof, observationRef: afterRef } } as DirectionalReturn;

test('A relay click checks the marker and positions before the planned command', () => {
  assert.equal(choose.criterion, 'actors.relay_selection');
  assert.match(renderSentence(choose.clause), /before Space/);
  assert.doesNotMatch(renderSentence(choose.clause), /produced|landing/);
  assert.match(renderSentence(choose.expected!), /selection mark.*stay in place/);
  assert.match(renderSentence(actorRelayFinding(captured, receipt, false, boards)!), /selection mark moved.*Both pieces stayed/);
  assert.equal(actorRelayFinding(captured, { ...receipt, clickPosition: [1, 1] }, false, boards), undefined);
  assert.equal(actorRelayFinding(captured, { ...receipt, nativeCheck: { ...receipt.nativeCheck!, observationRef: beforeRef } }, false, boards), undefined);
  assert.equal(actorRelayFinding(captured, { ...receipt, nativeCheck: undefined }, false, boards), undefined);
  for (const changed of [start, landed, row(8, 2), row(8, 1)])
    assert.equal(measureRelayReturn(choose, grid, beforeRef, afterRef, { ...boards, after: changed, frames: [changed] }, false), undefined);
  const extra = row(8, 0);
  extra[2]![8] = 5;
  const altered = { ...boards, after: extra, frames: [extra] };
  assert.deepEqual(measureRelayReturn(choose, grid, beforeRef, afterRef, altered, false)?.other, [8, 2]);
  assert.equal(actorRelayFinding(captured, receipt, false, altered), undefined);
});

test('A reflected arrival requires one frame with both complete bodies and a separate winning witness', () => {
  const step = actorChoiceRationale({ ...facts, actor: 2, select: undefined, from: b, to: b, command: 'ACTION5' }, [beforeRef])!;
  const choice = withActorRouteExpectation(step, { kind: 'pose', guard: 'relay_pose', actors: pieces, fields: [], groups: [] })!;
  assert.equal(choice.criterion, 'actors.relay_transfer');
  assert.match(renderSentence(choice.expected!), /column 3.*stays at row 1, column 2/);
  const partial = structuredClone(landed);
  partial[1]![7] = 3;
  const missing = structuredClone(landed);
  missing[1]![4] = 3;
  const animation = { before: selected, after: landed, frames: [missing, partial, landed] };
  const observe = (won: boolean, index?: number) => measureRelayReturn(choice, grid, beforeRef, afterRef, animation, won, index);
  assert.equal(observe(false)?.index, 2);
  assert.equal(observe(true), undefined);
  assert.equal(observe(true, 1), undefined);
  assert.equal(observe(true, 2)?.index, 2);
  animation.frames.pop();
  assert.equal(observe(false), undefined);
});
