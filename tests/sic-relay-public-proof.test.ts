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
const receipt = { sessionId: 'session', sequence: 1, fromLevel: 1, toLevel: 1, command: 6, clickPosition: [4, 1],
  nativeCheck: { family:'sic_observed_actor_composition', matched: true, observationFacts: proof, observationRef: afterRef } } as DirectionalReturn;

test('A relay click checks the marker and positions before the planned command', () => {
  assert.equal(choose.criterion, 'actors.relay_selection');
  assert.match(renderSentence(choose.clause), /before Space/);
  assert.doesNotMatch(renderSentence(choose.clause), /produced|landing/);
  assert.match(renderSentence(choose.expected!), /selection mark.*stay in place/);
  assert.match(renderSentence(actorRelayFinding(captured, receipt, false, boards)!), /selection mark moved.*Both pieces stayed/);
  const sorted = { ...proof, positions: proof.positions.map(({ink, from, to}) => ({ from, ink, to })) };
  assert.ok(actorRelayFinding(captured, { ...receipt, nativeCheck: { ...receipt.nativeCheck!, observationFacts:sorted } }, false, boards));
  assert.equal(actorRelayFinding(captured, { ...receipt, sessionId:'foreign' }, false, boards), undefined);
  assert.equal(actorRelayFinding(captured, { ...receipt, clickPosition: [1, 1] }, false, boards), undefined);
  assert.equal(actorRelayFinding(captured, { ...receipt, nativeCheck: { ...receipt.nativeCheck!, observationRef: beforeRef } }, false, boards), undefined);
  assert.equal(actorRelayFinding(captured, { ...receipt, nativeCheck: undefined }, false, boards), undefined);
  // Identical visible positions do not resolve an independently refuted forecast.
  for (const matched of [false, null] as const)
    assert.equal(actorRelayFinding(captured, { ...receipt, nativeCheck:{ ...receipt.nativeCheck!, matched } }, false, boards), undefined);
  assert.equal(actorRelayFinding(captured, { ...receipt, sequence:2 }, false, boards), undefined);
  const stale = 'session:epoch:1:revision:3:frame:b';
  assert.equal(actorRelayFinding(captured, { ...receipt, nativeCheck:{ ...receipt.nativeCheck!, observationRef:stale,
    observationFacts:{...proof, afterRef:stale} } }, false, boards), undefined);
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

test('The holder stays put on the approach, receives control on click, then leaves on the movement', () => {
  const held = { control:b, before:true, after:true };
  const route = { ...facts, command:'ACTION4', select:undefined, to:c, reflection:undefined,
    relay:{ ...facts.relay!, goals:[c,[1,3] as const], held, future:undefined }, relayStep:{ pieces, nextHolder:2 } };
  const approach = actorChoiceRationale(route, [beforeRef])!;
  assert.equal(approach.criterion, 'actors.relay_before_switch');
  assert.match(renderSentence(approach.clause), /while .*holds the marked control/);
  const releasing = { ...held, after:false };
  const moves = [{ ink:8, from:c, to:c }, { ink:2, from:b, to:a }];
  const relay = { ...route.relay, held:releasing };
  const click = actorChoiceRationale({ ...route, actor:8, command:'ACTION6', select:2, from:c, to:undefined,
    actors:[{ink:8,cell:c},{ink:2,cell:b}], next:{ actor:2, from:b, to:a, command:'ACTION3' },
    relay, relayStep:{pieces:moves, turnLength:5} }, [beforeRef])!;
  assert.equal(click.criterion, 'actors.relay_selection');
  assert.match(renderSentence(click.clause), /would leave .*column 1.*5 commands/);
  assert.doesNotMatch(renderSentence(click.expected!), /crossing|would leave/);
  const leave = actorChoiceRationale({ ...route, command:'ACTION3', actor:2, from:b, to:a, relay,
    relayStep:{pieces:moves, remaining:{moves:4, goal:[1,3]}} }, [beforeRef])!;
  assert.equal(leave.criterion, 'actors.relay_release');
  assert.match(renderSentence(leave.clause), /4 remaining moves.*row 4, column 2/);
});

test('Single-piece platform finish uses the current edge and the joint winning image', () => {
  const solo = actorChoiceRationale({ ...facts, command:'ACTION4', select:undefined, from:b, to:c, index:4, planned:5,
    actors:[{ ink:8, cell:a }], relay:{ ...facts.relay!, future:undefined, finalActors:[c] },
    relayStep:{ pieces:[{ink:8, from:b, to:c}] }, reflection:undefined }, [beforeRef])!;
  assert.equal(solo.criterion, 'actors.relay_destination');
  const choice = withActorRouteExpectation(solo, { kind:'pose', guard:'platform_pose',
    actors:[{ink:8, from:b, to:c}], groups:[], fields:[] })!;
  assert.match(renderSentence(choice.expected!), /from row 1, column 2 to row 1, column 3/);
  const frame = (x:number) => {
    const rows = Array.from({length:3}, () => Array(9).fill(3));
    for (const offset of grid.mask) rows[Math.floor(offset/3)]![x+offset%3] = offset === 5 ? 0 : 8;
    return rows;
  };
  const old = frame(3), end = frame(6);
  const boards = { before: old, after:end, frames:[old, old, end] };
  const factsForWin = measureRelayReturn(choice, grid, beforeRef, afterRef, boards, true, 2);
  assert.ok(factsForWin);
  const won = actorRelayFinding({ ...choice, capturedAt: { ...captured.capturedAt, stepIndex:4 } },
    { ...receipt, command:4, clickPosition:undefined, nativeCheck:{ ...receipt.nativeCheck!, observationFacts: factsForWin } }, true, boards);
  assert.match(renderSentence(won!), /Frame 3 shows.*column 2.*column 3.*completed level 1/);
});

test('Unrelated route certificates retain their exact reviewed shape and evidence', () => {
  const ordinary = { ...facts, command:'ACTION4', select:undefined, from:a, to:c, next:undefined,
    relay:{ ...facts.relay!, goals:[c,[2,1] as const], future:undefined }, reflection:undefined, knownSelection:beforeRef };
  const references = [afterRef];
  const original = actorChoiceRationale({ ...ordinary, relayStep:undefined }, references);
  const untouched = actorChoiceRationale({ ...ordinary, relayStep:{pieces} }, references);
  assert.equal(original?.criterion, 'actors.follow_required_route');
  assert.equal(JSON.stringify(untouched), JSON.stringify(original));
});
