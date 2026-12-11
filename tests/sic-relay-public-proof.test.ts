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

test('A refused release identifies the extra cell after the landing, before the supports', () => {
  const release = actorChoiceRationale({ ...facts, command:'ACTION4', select:undefined, to:c, reflection:undefined,
    relay:{ ...facts.relay!, goals:[[3,1]], held:{ control:a, before:true, after:false }, future:undefined },
    relayStep:{ pieces, remaining:{ moves:2, goal:[3,1] } } }, [beforeRef])!;
  const object: ActorCell = [1, 1], platform: ActorCell = [2, 1];
  const forecast = { kind:'pose', guard:'relay_pose', actors:pieces,
    fields:[{ kind:'platform', at:platform, control:a, before:true, after:false, heldBefore:true, heldAfter:false }],
    groups:[{ kind:'load', before:[object], after:[object] }] } as const;
  const choice = { ...withActorRouteExpectation(release, forecast)!, capturedAt:captured.capturedAt };
  const pad = (top:number[][]) => [...top, ...Array.from({ length:3 }, () => Array(9).fill(7))];
  const before = pad(start), pose = pad(landed);
  pose[0]![4] = 2;
  pose[0]![7] = 0;
  const changed = structuredClone(pose);
  changed[3]![3] = 6;
  const after = structuredClone(changed);
  after[3]![6] = 5;
  const sequence = { before, after, frames:[pose, changed, after] };
  const raw = measureRelayReturn(choice, grid, beforeRef, afterRef, sequence, false);
  assert.ok(raw);
  const check = { ...receipt, command:4, clickPosition:undefined,
    nativeCheck:{ ...receipt.nativeCheck!, observationFacts:raw, matched:false, reason:'actor_outcome_contradicted' } };
  const result = actorRelayFinding(choice, check, false, sequence);
  assert.ok(result);
  assert.match(renderSentence(result), /Frame 1.*stationary object at row 2, column 2.*Frame 2.*Frame 3.*did not match/);
  for (const frames of [[pose, pose, after], [pose, changed, changed], [changed, changed, after]])
    assert.equal(actorRelayFinding(choice, check, false, { ...sequence, frames }), undefined);
  assert.equal(actorRelayFinding(choice, { ...check, nativeCheck:{ ...check.nativeCheck, matched:null } }, false, sequence), undefined);
  assert.equal(actorRelayFinding(choice, { ...check, nativeCheck:{ ...check.nativeCheck, reason:null } }, false, sequence), undefined);
  assert.equal(actorRelayFinding({ ...choice, facts:{ ...choice.facts, forecast:{ ...forecast, groups:[] } } }, check, false, sequence), undefined);
});

test('A revised crossing identifies the returning holder only with a bound control and prior refutation', () => {
  const choice = { ...choose, criterion:'actors.follow_required_route', expected:undefined,
    facts:{ kind:'prepare_reserved_loads_and_hold_crossing', command:'ACTION4', actor:8, from:a, to:c,
      revision:{ kind:'refuted_effect', evidence:[beforeRef] } } };
  const forecast = { kind:'pose', guard:'relay_pose', actors:pieces,
    fields:[{ kind:'platform', at:[2,2], control:c, before:false, after:true, heldBefore:false, heldAfter:true }],
    groups:[{ kind:'load', before:[[2,1]], after:[[2,1]] }] } as const;
  const revised = withActorRouteExpectation(choice, forecast)!;
  assert.match(renderSentence(revised.clause), /board did not match.*Right should move.*onto the marked control at row 1, column 3.*crossing/);
  assert.deepEqual(withActorRouteExpectation(choice, { ...forecast, fields:[] })?.clause, choice.clause);
  assert.deepEqual(withActorRouteExpectation({ ...choice, evidence:[afterRef] }, forecast)?.clause, choice.clause);
});

test('A retry separates the verified landing from one unmodeled change and the next passage forecast', () => {
  const choice = { ...choose, criterion:'actors.follow_required_route', expected:undefined,
    facts:{ kind:'prepare_reserved_loads_and_hold_crossing', command:'ACTION4', actor:8, from:a, to:c,
      revision:{ kind:'refuted_effect', evidence:[beforeRef] } } };
  const spot: ActorCell = [1,1], support: ActorCell = [2,1];
  const forecast = { kind:'pose', guard:'relay_pose', actors:pieces,
    fields:[{ kind:'platform', at:support, control:c, before:false, after:true, heldBefore:false, heldAfter:true }],
    groups:[{ kind:'load', before:[[0,1]], after:[[0,1]] }] } as const;
  const retry = { ...withActorRouteExpectation(choice, forecast)!, capturedAt:captured.capturedAt };
  const pad = (top:number[][]) => [...structuredClone(top), ...Array.from({length:3}, () => Array(9).fill(7))];
  const before = pad(start), pose = pad(landed);
  pose[0]![4] = 2;
  pose[0]![7] = 0;
  const extra = structuredClone(pose);
  extra[3]![3] = 6;
  const after = structuredClone(extra);
  after[3]![6] = 5;
  const sequence = { before, after, frames:[pose, extra, after] };
  const raw = measureRelayReturn(retry, grid, beforeRef, afterRef, sequence, false);
  assert.ok(raw);
  const check = { ...receipt, command:4, clickPosition:undefined,
    nativeCheck:{ ...receipt.nativeCheck!, observationFacts:raw, matched:false, reason:'actor_outcome_contradicted' } };
  const result = actorRelayFinding(retry, check, false, sequence);
  assert.ok(result);
  assert.match(renderSentence(result), /Frame 1.*did not predict a change at row 2, column 2.*Frame 2.*Frame 3/);
  assert.doesNotMatch(renderSentence(result), /passage/);
  assert.equal(actorRelayFinding({ ...retry, evidence:[] }, check, false, sequence),undefined);
  assert.equal(actorRelayFinding(retry, check, false, { ...sequence, frames:[pose,after,after] }),undefined);
  const matched = { ...check, nativeCheck:{ ...check.nativeCheck, matched:true, reason:'actor_outcome_observed' } };
  assert.match(renderSentence(actorRelayFinding(retry, matched, false, sequence)!), /Frame 1.*moved.*row 1, column 3/);
  assert.equal(actorRelayFinding(retry, matched, false, { ...sequence, after:before }),undefined);
  const release = actorChoiceRationale({ ...facts, command:'ACTION4', select:undefined, to:c, reflection:undefined,
    relay:{ ...facts.relay!, goals:[[3,1]], held:{ control:a, before:true, after:false }, future:undefined },
    relayStep:{ pieces, remaining:{ moves:2, goal:[3,1] } } }, [beforeRef])!;
  const fields = [{ kind:'platform', at:support, control:a, before:true, after:false, heldBefore:true, heldAfter:false },
    { kind:'passage', at:spot, control:a, before:false, after:true, heldBefore:true, heldAfter:false }] as const;
  const next = withActorRouteExpectation(release, { ...forecast, fields })!;
  assert.match(renderSentence(next.clause),/model predicts.*passage at row 2, column 2 opens.*2 remaining moves/);
  assert.deepEqual(withActorRouteExpectation(release,{ ...forecast, fields:fields.slice(0,1) })?.clause, release.clause);
});

test('A failed scene comparison keeps both measured positions without assigning blame to a passage', () => {
  const fc = { kind:'pose', guard:'relay_pose', actors:pieces, fields:[],
    groups:['load','reflector','support','subject'].map(kind => ({ kind, before:[], after:[] })) };
  const base = { ...captured, criterion:'actors.follow_required_route', facts:{ actor:8, from:a, to:c, command:'ACTION4', forecast:fc } };
  const end = row(3,2,8);
  end[1]!.fill(3,0,3); end[2]![1]=3; end[0]![7]=0;
  const animation = { before:start, after:end, frames:[start,end] };
  const obs = measureRelayReturn(base, grid, beforeRef, afterRef, animation, false)!;
  assert.ok(obs);
  const check = { ...receipt, command:4, nativeCheck:{ ...receipt.nativeCheck!, matched:false,
    reason:'actor_outcome_contradicted', observationFacts:obs } };
  const result = actorRelayFinding(base, check, false, animation);
  assert.ok(result);
  assert.match(renderSentence(result), /Frame 2.*Both positions matched.*did not confirm.*revise the route/);
  assert.doesNotMatch(renderSentence(result), /passage|support/);
  assert.equal(actorRelayFinding(base, check, false, { ...animation, after:start }), undefined);
  const final = { ...base, criterion:'actors.relay_destination', facts:{ ...base.facts, relayStep:{ pieces }, relay:{ goals:[b,c] } } };
  const won = { ...check, nativeCheck:{ ...check.nativeCheck, matched:true, observationFacts:{ ...obs, won:true } } };
  assert.match(renderSentence(actorRelayFinding(final, won, true, animation)!), /Frame 2 shows.*both marked destinations together/);
  const duplicate = { ...final, facts:{ ...final.facts, relay:{ goals:[b,b] } } };
  assert.doesNotMatch(renderSentence(actorRelayFinding(duplicate, won, true, animation)!), /together/);
});

test('A revised route counts future movements only for the body bound to its endpoint', () => {
  const goal: ActorCell = [3,2];
  const route = { ...facts, kind:'compose_group_destination_after_access', command:'ACTION4', select:undefined, to:c,
    reflection:undefined, relay:{ ...facts.relay!, goals:[goal,b], finalActors:[b,goal], future:undefined },
    relayStep:{ pieces, remaining:{ moves:4, goal } }, revision:{ kind:'refuted_effect' as const, evidence:[beforeRef] } };
  const choice = actorChoiceRationale(route,[beforeRef])!;
  assert.match(renderSentence(choice.clause), /revised the route.*Right should move.*4 remaining moves.*row 3, column 4/);
  assert.doesNotMatch(renderSentence(actorChoiceRationale(route,[afterRef])!.clause), /4 remaining moves/);
});

test('A later transfer binds the moving body after an intervening contact', () => {
  const goal: ActorCell = [5,2], landing: ActorCell = [4,2], alignment: ActorCell = [2,3];
  const laterTransfer = { command:'ACTION5', offset:3, evidence:beforeRef, piece:{ ink:8, from:alignment, to:landing } };
  const route: ActorChoiceFacts = { ...facts, kind:'compose_group_destination_after_access', command:'ACTION4',
    select:undefined, to:c, reflection:undefined, relay:{ ...facts.relay!, goals:[goal,b], finalActors:[goal,b], remaining:7,
      future:{ kind:'contact', at:c, target:alignment, command:'ACTION2', remaining:1 } },
    relayStep:{ pieces, remaining:{ moves:5, goal }, laterTransfer } };
  const render = (transfer = laterTransfer, kind = route.kind) => actorChoiceRationale({
    ...route, kind, relayStep:{ ...route.relayStep!, laterTransfer:transfer } }, [beforeRef])!;
  const reason = renderSentence(render().clause);
  assert.match(reason, /Right should move .*row 1, column 3\. It needs 5 more moves.*row 3, column 6\. Space may transfer it from row 4, column 3 to row 3, column 5/);
  const aligned = render({ ...laterTransfer, offset:1, piece:{ ...laterTransfer.piece,from:c } });
  assert.match(renderSentence(aligned.clause), /column 3, so Space may transfer it to row 3, column 5/);
  assert.equal(renderSentence(render(laterTransfer,'compose_reflection_and_linked_gate_access').clause), reason);
  for (const invalid of [{...laterTransfer, evidence:''}, {...laterTransfer, evidence:afterRef}, {...laterTransfer, offset:7}, {...laterTransfer, offset:0},
    {...laterTransfer, piece:{ ...laterTransfer.piece, ink:2 }}, {...laterTransfer, piece:{ ...laterTransfer.piece, to:alignment }}]) {
    assert.doesNotMatch(renderSentence(render(invalid).clause), /may transfer/);
    assert.equal((render(invalid).facts as unknown as ActorChoiceFacts).relayStep?.laterTransfer, undefined);
  }
});

test('An approach names the next square and distinguishes a projected landing from contact', () => {
  const walk: ActorChoiceFacts = { ...facts, kind:'approach_a_visible_transfer_alignment', command:'ACTION4',
    select:undefined, to:b, reflection:undefined, relay:undefined, planned:2,
    alignment:{stance:c,mirror:[2,3],destination:[5,3],gain:2} };
  const why = (f:ActorChoiceFacts) => renderSentence(actorChoiceRationale(f,[beforeRef])!.clause);
  assert.match(why(walk), /Right should move.*1 command remains.*reflector.*may redirect.*at least 2 cells closer/);
  assert.match(why({...walk,index:1,from:b,to:c}), /so the reflector.*may redirect it/);
  const touch: ActorChoiceFacts = {...walk,kind:'test_observed_object_interaction',alignment:undefined,target:c,
    contact:{at:c,stance:b,rowLength:1,withdrawal:false,unknownCommand:false,observedCapacity:0},
    next:{actor:8,from:b,contact:c,command:'ACTION2'} };
  assert.match(why(touch), /SIC can test the response.*with Down/);
  assert.match(why({...touch,next:undefined,from:b,to:undefined,index:1}), /beside.*Check whether Right moves.*or the piece enters/);
  assert.doesNotMatch(why({...touch,next:undefined}), /SIC can test/);
});

test('Displacement checks need a single load and both pieces. An exchange additionally needs the complete returned tile.', () => {
  const base: ActorChoiceFacts = {
    kind:'compose_reflection_and_support_access', command:'ACTION4', actor:8, from:a, to:c, index:0, planned:2,
    actors:[{ink:8, cell:a}, {ink:2, cell:b}], goals:[b,c], unoccupied:[c], directions:[],
    role:{moved:true, contact:true, capacity:1},
    relay:{goals:[b,c], finalActors:[b,c], remaining:2, addedSupports:[], movedLoads:[a], swap:'object',
      future:{kind:'contact', at:a, target:c, remaining:0, command:'ACTION4', objectFrom:[c], objectTo:[a]}},
  };
  const choice = actorChoiceRationale(base,[beforeRef])!;
  const fc = {kind:'pose', guard:'relay_pose', actors:pieces, fields:[],
    groups:[{kind:'load', before:[c], after:[a]}]} as const;
  const bind = withActorRouteExpectation(choice, fc)!;
  assert.match(renderSentence(bind.expected!), /while the load moves from row 1, column 3 to row 1, column 1/);
  assert.equal(withActorRouteExpectation(choice,{...fc,groups:[{kind:'load', before:[c,b], after:[a]}]}), choice);
  assert.equal(withActorRouteExpectation(choice,{...fc,actors:pieces.slice(0,1)}), choice);
  const before = row(0,2,7), after = row(7,2,8);
  before.forEach(r => r.fill(7,6,9));
  before[1]![7] = 4;
  after.forEach(r => r.fill(7,0,3));
  after[1]![1] = 4;
  after[0]![7] = 0;
  const sample = {before, after, frames:[after]};
  const read = () => measureRelayReturn(bind,grid,beforeRef,afterRef,sample,false);
  const raw = read();
  assert.ok(raw);
  const finding = actorRelayFinding({...bind,capturedAt:captured.capturedAt},
    {...receipt,command:4,nativeCheck:{...receipt.nativeCheck!,observationFacts:raw}},false,sample)!;
  assert.match(renderSentence(finding), /matched the earlier pattern.*exchange did not confirm that a passage opened/);
  after[0]![0] = 6;
  assert.equal(read(),undefined);
});

const tiles = (...cells: number[][]) => [0,1,2].map(i => cells.flatMap(tile => tile.slice(3*i,3*i+3)));
const solid = Array<number>(9).fill(3);
const cross = (ink:number, selected=false) => [3,ink,3,ink,selected?0:ink,ink,3,ink,3];
const d: ActorCell = [3,0], e: ActorCell = [4,0];
const twins = [{ink:8,from:a,to:b},{ink:2,from:d,to:d}];
const pose = {kind:'pose',guard:'relay_pose',actors:twins} as const;
const step = {actor:8,command:'ACTION4',from:a,to:b};

test('A moving load needs its entire path and open passages in every frame', () => {
  const load = [6,6,6,6,1,6,6,6,6], gate = [7,3,7,5,3,5,7,5,7];
  const before = tiles(cross(8,true),load,solid,cross(2),gate);
  const after = tiles(solid,cross(8,true),load,cross(2),gate);
  const frames = [1,2,3].map(i => before.map(r => [...Array(i).fill(3),...r.slice(0,9-i),...r.slice(9)]));
  const sample = {before,after,frames};
  const choice = {...captured,criterion:'actors.prepare_object_placement',facts:{
    ...step,relay:{movedLoads:[c],addedSupports:[],future:{kind:'contact',at:a,target:b,command:'ACTION4',
      remaining:0,objectFrom:[b],objectTo:[c]}},
    forecast:{...pose,groups:[{kind:'load',before:[b],after:[c]}],fields:[{kind:'passage',at:e,before:true,after:true}]}}};
  const read = () => measureRelayReturn(choice,grid,beforeRef,afterRef,sample,false);
  const raw = read();
  assert.ok(raw);
  const ticket = {...receipt,command:4,nativeCheck:{...receipt.nativeCheck!,observationFacts:raw}};
  const result = renderSentence(actorRelayFinding(choice,ticket,false,sample)!);
  assert.match(result,/Frame 3 shows.*pattern of the load moved from row 1, column 2 to row 1, column 3.*piece stayed at row 1, column 4.*passage at row 1, column 5 stayed open/);
  assert.equal(actorRelayFinding(choice,{...ticket,nativeCheck:{...ticket.nativeCheck,matched:false}},false,sample),undefined);
  assert.equal(actorRelayFinding(choice,{...ticket,nativeCheck:{...ticket.nativeCheck,observationFacts:{
    ...raw,detail:{...raw.detail,passages:[a]}}}},false,sample),undefined);
  frames[0]![0]![4] = 4;
  assert.equal(read(),undefined);
  frames[0]![0]![4] = 6;
  frames[1]![1]![13] = 4;
  assert.equal(read(),undefined);
  frames[1]![1]![13] = 3;
  assert.ok(read());
  after[0]![6] = 0;
  assert.equal(read(),undefined);
});

test('An unexpected exchange requires reversed marked bodies and the restored reflector pattern', () => {
  const reflector = [1,3,3,4,1,3,4,4,1];
  const before = tiles(cross(8,true),reflector,solid,cross(2));
  const after = tiles(cross(2),reflector,solid,cross(8,true));
  const sample = {before,after,frames:[before,after]};
  const choice = {...captured,criterion:'actors.relay_alignment',facts:{...step,relayStep:{pieces:twins},
    forecast:{...pose,groups:[{kind:'reflector',before:[b],after:[c]}],fields:[]}}};
  const read = () => measureRelayReturn(choice,grid,beforeRef,afterRef,sample,false);
  const raw = read();
  assert.ok(raw);
  const ticket = {...receipt,command:4,nativeCheck:{...receipt.nativeCheck!,observationFacts:raw,matched:false,reason:'actor_outcome_contradicted'}};
  assert.match(renderSentence(actorRelayFinding(choice,ticket,false,sample)!),
    /expected.*column 2.*Frame 2 shows.*exchanged their positions.*reached row 1, column 4.*reached row 1, column 1.*earlier pattern of the reflector.*must revise/);
  assert.equal(actorRelayFinding(choice,{...ticket,nativeCheck:{...ticket.nativeCheck,matched:true}},false,sample),undefined);
  after[0]![3] = 2;
  assert.equal(read(),undefined);
  after[0]![3] = 1;
  after[1]![10] = 8;
  assert.equal(read(),undefined);
});
