import assert from 'node:assert/strict';
import test from 'node:test';
import { planTurnPostLayout, measureTurnPostReturn, turnPostReturnAnimation } from '../src/sic/arrange-turn-posts.ts';
import { turnPostChoiceRationale, turnPostReuseFacts, composeTurnPostReturn, readTurnPostReturn, type TurnPostChoiceFacts, type TurnPostLayoutProof, type TurnPostReturnFacts } from '../src/sic/arrange-turn-posts-rationale.ts';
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
  return { pitch: world.pitch, actorMask: world.actorMask, completedLevels: 0,
    kind, command: kind === 'observe' || kind === 'launch' ? 5 : 6, point: kind === 'place' ? layout![0]! : world.posts[0]!.point,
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
  assert.match(renderSentence(placing.expected!), /appears at pixel \(11, 15\)/);
  assert.match(renderSentence(placing.expected!), /stays in place/);
  assert.match(renderSentence(placing.clause), /Move the selected piece to pixel \(11, 15\)/);
  assert.doesNotMatch(renderSentence(placing.clause), /Move it /,
    'the final instruction must name the selected post after discussing the moving piece and route turns');
  assert.match(renderSentence(launching.clause), /room for the moving piece/);
  assert.match(renderSentence(launching.expected!), /enters the opening.*downward heading/);
});

function proposal(facts: TurnPostChoiceFacts) {
  const world = scene();
  return {
    status: 'proposed', kind: 'sic_arrange_turn_posts', actions: [{ action_ref: 'ACTION5', data: {} }], needId: 'test',
    local: { epoch: 1, scene: world, refs: [], observedLaunch: false, selected: null, layout: null, rejected: [] },
    choice: { action: { action_ref: facts.command === 5 ? 'ACTION5' : 'ACTION6', data: {} }, kind: facts.kind,
      ...(facts.kind === 'select' || facts.kind === 'place' ? { index: facts.index!, point: facts.point!, layout: facts.layout! } : {}) }, choiceFacts: facts,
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
  assert.doesNotMatch(renderSentence(composeTurnPostReturn(base)), /can test the launch/);
  assert.match(renderSentence(composeTurnPostReturn({ ...base, remainingPlacements: 0 })), /SIC can test the launch/);
});

test('a crowded placement groups the unchanged posts while retaining their measured positions', () => {
  const facts = choice('place');
  const additions = [0, 1, 2, 3].map(i => ({ color: 4, quarters: 1, point: [2 + i * 4, 22] as const }));
  facts.posts = [...facts.posts, ...additions];
  facts.layout = [...facts.layout!, ...additions.map(post => post.point)];
  const certificate = turnPostChoiceRationale(facts, [beforeRef]);
  assert.match(renderSentence(certificate.expected!), /the other pieces of the planned layout stay in place/);
  assert.deepEqual(certificate.facts.posts, facts.posts, 'grouping the prose cannot erase the actual positions');
  const returned: TurnPostReturnFacts = {
    schema: 'sic.turn-post-return.v1', beforeRef, afterRef, choice: facts, confirmed: true,
    observed: 'placement', frameIndex: null, displacement: null, returnedToStart: false,
    selectionMarks: 0, positions: facts.layout, otherPostsUnchanged: true,
    remainingPlacements: 0, completedLevel: null,
  };
  assert.match(renderSentence(composeTurnPostReturn(returned)), /The other pieces of the planned layout stayed in place/);
  assert.doesNotMatch(renderSentence(composeTurnPostReturn({ ...returned, otherPostsUnchanged: false })), /other pieces.*stayed/,
    'a group claim still requires the observed preservation of every other post');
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

test('the first new-level decision explains launch reuse only for the actually matching silhouette and pitch', () => {
  const facts = choice('select');
  const earlier = 'moto-test:epoch:1:revision:6:frame:abcd1234';
  const known = { completed: 1, pitch: facts.pitch, actorMask: facts.actorMask, ref: earlier };
  const current = { ...facts, completedLevels: 1, reusedLaunch: turnPostReuseFacts(known, facts, 1) };
  const currentRef = 'moto-test:epoch:2:revision:7:frame:1234abcd';
  const rendered = (value: TurnPostChoiceFacts) => renderSentence(turnPostChoiceRationale(value, [currentRef, earlier]).clause);
  assert.ok(captureChoiceRationale(turnPostChoiceRationale(current, [currentRef, earlier]), {
    observationRef: currentRef, sequence: 6, level: 2, stepIndex: 0,
  }));
  assert.match(rendered(current), /successful launch at level 1 tested the same shape and the same spacing of the grid/);
  assert.match(rendered(current), /without a new test of the launch/);
  assert.doesNotMatch(rendered({ ...current, reusedLaunch: null }), /successful launch at level/);
  assert.equal(turnPostReuseFacts(known, { ...facts, pitch: facts.pitch + 1 }, 1), null);
  assert.doesNotMatch(rendered({ ...current, pitch: facts.pitch + 1 }), /successful launch at level/);
  assert.equal(turnPostReuseFacts(known, { ...facts, actorMask: [[1, 0]] }, 1), null);
  assert.doesNotMatch(rendered({ ...current, actorMask: [[1, 0]] }), /successful launch at level/);
  assert.equal(turnPostReuseFacts(known, facts, 2), null);
  assert.doesNotMatch(rendered({ ...current, completedLevels: 2 }), /successful launch at level/);
});

test('the described turn follows the captured trajectory order, independently of placement order', () => {
  const facts = choice('select');
  facts.proof = { ...facts.proof!, route: [
    { index: 1, point: [22, 6], from: [26, 10], incoming: 2, to: [22, 2], outgoing: 0 },
    facts.proof!.route[0]!,
  ] };
  const text = renderSentence(turnPostChoiceRationale(facts, [beforeRef]).clause);
  assert.match(text, /prepares 1 placement before the launch/);
  assert.match(text, /This turn follows the turn at pixel \(23, 7\) along the planned route/);
  assert.match(text, /This turn leads toward the opening/);
  assert.doesNotMatch(text, /This turn is the first turn/);
});

test('selection and placement proof crops cover the post instead of the untouched vehicle', () => {
  const first = rows(), selected = rows();
  first[14]![14] = 4; first[6]![22] = 2; first[10]![6] = 6;
  for (let y = 0; y < first.length; y++) selected[y] = first[y]!.slice();
  for (const x of [11, 17]) for (const y of [11, 17]) selected[y]![x] = 6;
  const selecting = proposal(choice('select'));
  const result = measureTurnPostReturn(selecting, first, selected, [], beforeRef, afterRef, null);
  assert.equal(result.observed, 'selection');
  const proof = turnPostReturnAnimation(selecting, first, selected, result)!;
  assert.equal(proof.frameIndex, null);
  assert.deepEqual(proof.bounds, [11, 11, 17, 17]);
  assert.match(proof.focus![0]!.label, /Selection marks/);
  const after = rows(); after[14]![10] = 4; after[6]![22] = 2; after[10]![6] = 6;
  const placing = proposal(choice('place'));
  placing.local.selected = 0;
  const placed = measureTurnPostReturn(placing, selected, after, [], beforeRef, afterRef, null);
  assert.equal(placed.observed, 'placement');
  const changed = turnPostReturnAnimation(placing, selected, after, placed)!;
  assert.deepEqual(changed.bounds, [7, 11, 17, 17]);
  assert.equal(changed.focus?.length, 2);
  assert.equal(turnPostReturnAnimation(proposal(choice('launch')), first, after,
    { ...placed, observed: 'opening_entry', completedLevel: 1, frameIndex: 3 }), undefined);
});

test('a transient motion proof contains both measured positions on the selected animation frame', () => {
  const first = rows(), second = rows(), moved = rows();
  first[10]![6] = 6; second[10]![6] = 6; moved[10]![10] = 6;
  const probing = proposal(choice('observe'));
  const result = measureTurnPostReturn(probing, first, second, [first, moved, second], beforeRef, afterRef, null);
  const proof = turnPostReturnAnimation(probing, first, second, result)!;
  assert.equal(proof.frameIndex, 1);
  assert.deepEqual(proof.bounds, [6, 10, 10, 10]);
  assert.equal(proof.focus?.length, 2);
});

test('the initial launch asks separately which post redirects the piece', () => {
  const text = renderSentence(turnPostChoiceRationale(choice('observe'), [beforeRef]).expected!);
  assert.equal(text.match(/Check whether/g)?.length, 3);
  assert.match(text, /piece at pixel \(15, 15\) redirects/);
  assert.match(text, /piece at pixel \(23, 7\) redirects/);
});
