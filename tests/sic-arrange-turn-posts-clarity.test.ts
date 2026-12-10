import assert from 'node:assert/strict';
import test from 'node:test';
import { planTurnPostLayout, measureTurnPostReturn } from '../src/sic/arrange-turn-posts.ts';
import { turnPostChoiceRationale, composeTurnPostReturn, readTurnPostReturn, type TurnPostChoiceFacts, type TurnPostLayoutProof, type TurnPostReturnFacts } from '../src/sic/arrange-turn-posts-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const beforeRef = 'moto-test:epoch:1:revision:1:frame:1234abcd';
const afterRef = 'moto-test:epoch:1:revision:2:frame:abcd1234';
const rows = () => Array.from({ length: 30 }, () => Array<number>(30).fill(0));
const scene = (shift = 0): Parameters<typeof planTurnPostLayout>[0] => ({
  pitch: 4, start: [6, 10 + shift], heading: 0, exit: [14, 27, 14, 29], exitHeading: 1,
  width: 30, height: 30, wall: 9, marker: 6, actorMask: [[0, 0]],
  posts: [
    { color: 4, quarters: 1, point: [14, 14 + shift], mask: [[0, 0]] },
    { color: 2, quarters: 2, point: [22, 6], mask: [[0, 0]] },
  ],
});
function choice(kind: TurnPostChoiceFacts['kind'], shift = 0): TurnPostChoiceFacts {
  const world = scene(shift);
  let proof: TurnPostLayoutProof | null = null;
  const layout = planTurnPostLayout(world, rows(), world.posts, [], undefined,
    found => { proof = { ...found, beforeRef }; });
  return { kind, command: kind === 'observe' || kind === 'launch' ? 5 : 6, point: kind === 'place' ? layout![0]! : world.posts[0]!.point,
    start: world.start, heading: world.heading, marker: world.marker, exit: world.exit, exitHeading: world.exitHeading,
    observedLaunch: kind !== 'observe', selected: kind === 'place' ? 0 : null, index: 0,
    posts: world.posts, layout, proof, misplaced: [0] };
}

test('turn-post choice retains the selected search path at translated locations without changing the layout', () => {
  for (const shift of [0, 4]) {
    const facts = choice('select', shift);
    assert.deepEqual(facts.layout, [[10, 14 + shift], [22, 6]]);
    assert.deepEqual(facts.proof!.route.map(step => [step.index, step.incoming, step.outgoing]), [[0, 0, 1]]);
    assert.equal(facts.proof!.route[0]!.point[1], 14 + shift);
    const certificate = turnPostChoiceRationale(facts, [beforeRef]);
    const captured = captureChoiceRationale(certificate, { observationRef: beforeRef, sequence: 0, level: 1, stepIndex: 0 });
    assert.ok(captured);
    assert.ok(isReasoningClause(captured.expected));
    const why = renderSentence(captured.clause);
    assert.match(why, /rightward heading to the downward heading/);
    assert.match(why, /1 quarter turn/);
    assert.ok(why.includes('pixel (11, ' + (15 + shift) + ')'));
    assert.match(renderSentence(captured.expected!), /selection marks/);
    const original = structuredClone(captured);
    facts.posts[0]!.point = [26, 26];
    assert.deepEqual(captured, original, 'later mutable state cannot rewrite the pre-command certificate');
  }
});

test('selection, placement and launch retain different questions and the visible footprint clearance', () => {
  const selecting = turnPostChoiceRationale(choice('select'), [beforeRef]);
  const placing = turnPostChoiceRationale(choice('place'), [beforeRef]);
  const launching = turnPostChoiceRationale(choice('launch'), [beforeRef]);
  assert.match(renderSentence(selecting.expected!), /selection marks/);
  assert.match(renderSentence(placing.expected!), /appear at pixel \(11, 15\)/);
  assert.match(renderSentence(placing.expected!), /stay in place/);
  assert.match(renderSentence(launching.clause), /clearance for the moving piece/);
  assert.match(renderSentence(launching.expected!), /enter the opening.*downward heading/);
});

function proposal(facts: TurnPostChoiceFacts) {
  const world = scene();
  return {
    status: 'proposed', kind: 'sic_arrange_turn_posts', actions: [{ action_ref: 'ACTION5', data: {} }], needId: 'test',
    local: { epoch: 1, scene: world, refs: [], observedLaunch: false, selected: null, layout: null, rejected: [] },
    choice: { action: { action_ref: 'ACTION5', data: {} }, kind: facts.kind }, choiceFacts: facts,
  } as Parameters<typeof measureTurnPostReturn>[0];
}

test('a changed start pixel does not become a translated silhouette or a measured turn', () => {
  const first = rows(), second = rows(), changed = rows();
  first[10]![6] = 6; second[10]![6] = 6;
  changed[10]![6] = 2;
  const returned = measureTurnPostReturn(proposal(choice('observe')), first, second, [first, changed, second],
    beforeRef, afterRef, null);
  assert.equal(returned.observed, 'origin_changed');
  assert.equal(returned.displacement, null);
  const text = renderSentence(composeTurnPostReturn(returned));
  assert.match(text, /appearance.*changed/);
  assert.match(text, /movement.*unconfirmed/);
  assert.doesNotMatch(text, /moved from|confirmed turn/);
});

test('a public silhouette away from its origin and back supplies a bounded motion result', () => {
  const first = rows(), second = rows(), moved = rows();
  first[10]![6] = 6; second[10]![6] = 6; moved[10]![10] = 6;
  const returned = measureTurnPostReturn(proposal(choice('observe')), first, second, [first, moved, second],
    beforeRef, afterRef, null);
  assert.equal(returned.observed, 'returned_translation');
  assert.equal(returned.frameIndex, 1);
  assert.deepEqual(returned.displacement, [4, 0]);
  const text = renderSentence(composeTurnPostReturn(returned));
  assert.match(text, /from pixel \(7, 11\) to pixel \(11, 11\)/);
  assert.match(text, /returned to pixel \(7, 11\)/);
  assert.match(text, /effect of the turns remains unconfirmed/);
  assert.equal(readTurnPostReturn(returned, beforeRef, afterRef), returned);
  assert.equal(readTurnPostReturn(returned, 'foreign:epoch:1:revision:1:frame:1234abcd', afterRef), undefined);
  assert.equal(readTurnPostReturn(returned, beforeRef, beforeRef), undefined);
});

test('the launch arrangement cannot claim opening entry without a captured winning frame', () => {
  const facts = choice('launch'), p = proposal(facts);
  const arrangement = measureTurnPostReturn(p, rows(), rows(), [], beforeRef, afterRef, 1, { frameIndex: null });
  const entered = measureTurnPostReturn(p, rows(), rows(), [], beforeRef, afterRef, 1, { frameIndex: 3 });
  assert.match(renderSentence(composeTurnPostReturn(arrangement)), /entry.*unconfirmed/);
  assert.doesNotMatch(renderSentence(composeTurnPostReturn(arrangement)), /entered/);
  assert.match(renderSentence(composeTurnPostReturn(entered)), /entered the opening.*downward heading.*frame 4/);
  assert.match(renderSentence(composeTurnPostReturn(entered)), /completed level 1/);
});

test('a placement result distinguishes unfinished preparation from launch readiness', () => {
  const base: TurnPostReturnFacts = {
    schema: 'sic.turn-post-return.v1', beforeRef, afterRef, choice: choice('place'), confirmed: true,
    observed: 'placement', frameIndex: null, displacement: null, returnedToStart: false,
    selectionMarks: 0, positions: [[10, 14], [22, 6]], otherPostsUnchanged: true,
    remainingPlacements: 1, completedLevel: null,
  };
  assert.match(renderSentence(composeTurnPostReturn(base)), /1 remaining repositioning/);
  assert.doesNotMatch(renderSentence(composeTurnPostReturn(base)), /test of the launch/);
  assert.match(renderSentence(composeTurnPostReturn({ ...base, remainingPlacements: 0 })), /prepare the test of the launch/);
});

test('return reader rejects malformed or mismatched proof before the renderer can use it', () => {
  const valid: TurnPostReturnFacts = {
    schema: 'sic.turn-post-return.v1', beforeRef, afterRef, choice: choice('launch'), confirmed: true,
    observed: 'opening_entry', frameIndex: 3, displacement: null, returnedToStart: false,
    selectionMarks: 0, positions: null, otherPostsUnchanged: null, remainingPlacements: null, completedLevel: 1,
  };
  assert.equal(readTurnPostReturn(valid, beforeRef, afterRef), valid);
  const malformed: unknown[] = [
    { ...valid, observed: 'invented_event' },
    { ...valid, frameIndex: null },
    { ...valid, completedLevel: null },
    { ...valid, frameIndex: Infinity },
    { ...valid, choice: { ...valid.choice, posts: [] } },
    { ...valid, choice: { ...valid.choice, exit: [14, 29, 14, 27] } },
    { ...valid, choice: { ...valid.choice, kind: 'place', index: 9 } },
    { ...valid, choice: { ...valid.choice, kind: 'place', index: 0, layout: null } },
    { ...valid, observed: 'returned_translation', choice: choice('observe'), displacement: [0, 0], returnedToStart: true },
    { ...valid, observed: 'returned_translation', choice: choice('observe'), displacement: [4, 0], returnedToStart: false },
    { ...valid, observed: 'returned_translation', choice: choice('observe'), displacement: [NaN, 0], returnedToStart: true },
  ];
  for (const candidate of malformed) assert.equal(readTurnPostReturn(candidate, beforeRef, afterRef), undefined);
  const reversed = { ...valid, beforeRef: afterRef, afterRef: beforeRef };
  assert.equal(readTurnPostReturn(reversed, afterRef, beforeRef), undefined);
});

test('return reader does not promote an inconsistent placement count or an unsupported selection', () => {
  const facts = choice('place');
  const valid: TurnPostReturnFacts = {
    schema: 'sic.turn-post-return.v1', beforeRef, afterRef, choice: facts, confirmed: true,
    observed: 'placement', frameIndex: null, displacement: null, returnedToStart: false, selectionMarks: 0,
    positions: [[10, 14], [22, 6]], otherPostsUnchanged: true, remainingPlacements: 0, completedLevel: null,
  };
  assert.equal(readTurnPostReturn(valid, beforeRef, afterRef), valid);
  assert.equal(readTurnPostReturn({ ...valid, remainingPlacements: 1 }, beforeRef, afterRef), undefined);
  assert.equal(readTurnPostReturn({ ...valid, positions: [[14, 14], [22, 6]] }, beforeRef, afterRef), undefined);
  assert.equal(readTurnPostReturn({ ...valid, positions: [[10, 14], [26, 6]], remainingPlacements: 1 }, beforeRef, afterRef), undefined);
  assert.equal(readTurnPostReturn({ ...valid, observed: 'selection', choice: choice('select'), selectionMarks: 2 }, beforeRef, afterRef), undefined);
});
