import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { observedRelayDetailRationale, type ObservedRelayChoiceFacts } from '../src/sic/choice-observed-relay-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'relay-clarity:epoch:6:revision:117:frame:abcdef17';
const prior = 'relay-clarity:epoch:6:revision:116:frame:abcdef16';
const body = (ref: string, point: NativePoint) => ({ ref, point, bbox: [point[0] - 1, point[1] - 1, point[0] + 1, point[1] + 1] as NativeBox });

// Route centers, order and target indices reproduce the F A117 witness.
// Controller boxes and calibration below are synthetic fixtures.
function ready(): ObservedRelayChoiceFacts {
  const source = body('source', [3, 11]), goal = body('goal', [8, 38]);
  const bodies = [[28, 11], [33, 24], [55, 33], [45, 8], [15, 20]].map((point, i) => body('relay' + i, point as NativePoint));
  const headings = [7, 5, 15, 11, 9];
  return { strategy: 'launch_configured_relay_route', command: { action_ref: 'ACTION5', data: {} }, slot: null,
    linked: false, selected: 0, phase: null, direction: null, currentDirection: null, chosenTurns: null, otherTurns: null,
    controls: [8, 20, 32, 44, 56].map((x, i) => ({ ...body('control' + i, [x, 52]), radius: 1 })), goal,
    route: { source, legs: bodies.map((item, i) => ({ body: item, receiver: bodies[i + 1] ?? goal, direction: headings[i]! })), sourceAngle: 0 },
    bindings: { 0: 'relay4', 1: 'relay0', 2: 'relay1', 3: 'relay3', 4: 'relay2' }, directions: { 0: 9, 1: 7, 2: 5, 3: 11, 4: 15 },
    bindingRefs: { 0: prior, 1: prior, 2: prior, 3: prior, 4: prior }, directionRefs: { 0: prior, 1: prior, 2: prior, 3: prior, 4: prior },
    calibration: { origin: -Math.PI / 2, count: 16, forward: 'ACTION4', reverse: 'ACTION3', launch: 'ACTION5', angles: [] }, phaseDirections: {},
  };
}

function captured(raw: ChoiceRationale | undefined) {
  assert.ok(raw);
  const c = captureChoiceRationale(raw, { observationRef: ref, sequence: 116, level: 6, stepIndex: 0 });
  assert.ok(c?.expected);
  return { raw: c, why: renderSentence(c.clause), check: renderSentence(c.expected) };
}

test('prepared launch names the actual five-relay order and checks the receiver without certifying victory', () => {
  const { raw, why, check } = captured(observedRelayDetailRationale(ready(), [ref, prior]));
  assert.match(why, /All 5 recorded orientations match the shortest route with the measured orientations/);
  const positions = [[29, 12], [34, 25], [56, 34], [46, 9], [16, 21], [9, 39]];
  let last = -1;
  for (const [x, y] of positions) {
    const index = why.indexOf(`pixel (${x}, ${y})`);
    assert.ok(index > last, 'route landmarks must follow the planned relay order'); last = index;
  }
  assert.match(why, /from the source at pixel \(4, 12\)/);
  assert.match(why, /Space can test the planned route/);
  assert.match(check, /Follow the signal from the source at pixel \(4, 12\) along the planned route/);
  assert.match(check, /Check whether the signal reaches the receiver at pixel \(9, 39\)/);
  assert.match(check, /receiver at pixel \(9, 39\) changes its appearance/);
  assert.match(check, /Check whether the game completes this level/);
  assert.doesNotMatch(why + check, /completed|reached|will|all 5 observed/i);
  assert.deepEqual(raw.facts.routeControlSlots, [1, 2, 4, 3, 0]);
});

test('one unprepared relay blocks a prepared-launch explanation while retaining the same route', () => {
  const base = ready();
  assert.equal(observedRelayDetailRationale({ ...base, directions: { ...base.directions, 0: 8 } }, [ref, prior]), undefined);
  assert.equal(observedRelayDetailRationale({ ...base, bindings: { ...base.bindings, 0: 'other' } }, [ref, prior]), undefined);
});

test('a visible mapping distinguishes the selected controller, next relay and next receiver', () => {
  const base = ready();
  const { raw, why, check } = captured(observedRelayDetailRationale({ ...base, strategy: 'identify_relay_control',
    command: { action_ref: 'ACTION6', data: { x: 20, y: 52 } }, slot: 1, selected: null, linked: true, directions: {} }, [ref, prior]));
  assert.match(why, /relay at pixel \(29, 12\) must redirect the signal to the relay at pixel \(34, 25\)/);
  assert.match(why, /visible line connects the control at pixel \(21, 53\) to the relay at pixel \(29, 12\)/);
  assert.match(check, /returned selection matches the relay at pixel \(29, 12\)/);
  assert.equal(raw.facts.nextLegIndex, 0);
  assert.doesNotMatch(why, /control at pixel \(21, 53\) to the relay at pixel \(34, 25\)/);
});

test('the first unmapped controller stays a mapping experiment, not a proven connection to the desired relay', () => {
  const base = ready();
  const { why, check } = captured(observedRelayDetailRationale({ ...base, strategy: 'identify_relay_control',
    command: { action_ref: 'ACTION6', data: { x: 8, y: 52 } }, slot: 0, selected: null, bindings: {}, directions: {} }, [ref, prior]));
  assert.match(why, /connection of the control at pixel \(9, 53\) remains unknown/);
  assert.match(why, /first among the unmapped controls/);
  assert.match(check, /Check whether 1 relay changes its appearance/);
  assert.doesNotMatch(why, /visible line connects|earlier selection identified/);
});

test('a two-turn preparation predicts one turn now and preserves the remaining turn', () => {
  const base = ready();
  const f: ObservedRelayChoiceFacts = { ...base, strategy: 'align_relay_with_receiver', command: { action_ref: 'ACTION4', data: {} },
    slot: 1, selected: 1, direction: 6, currentDirection: 5, phase: 'phase5', chosenTurns: 2, otherTurns: 14,
    directions: { ...base.directions, 1: 5 } };
  const { why, check } = captured(observedRelayDetailRationale(f, [ref, prior]));
  assert.match(why, /Right requires 2 turns to align the relay at pixel \(29, 12\) with the relay at pixel \(34, 25\)/);
  assert.match(why, /Left requires 14 turns/);
  assert.match(why, /2 turns are less than 14 turns/);
  assert.match(check, /1 additional turn should remain to align/);
  assert.doesNotMatch(check, /points toward/);
  assert.equal(observedRelayDetailRationale({ ...f, direction: 7 }, [ref, prior]), undefined);
});

test('a rotation tie cites the forward policy and an unrecognized phase preserves its uncertainty', () => {
  const base = ready();
  const tie = captured(observedRelayDetailRationale({ ...base, strategy: 'align_relay_with_receiver', command: { action_ref: 'ACTION4', data: {} },
    slot: 1, selected: 1, direction: 0, currentDirection: 15, phase: 'phase15', chosenTurns: 8, otherTurns: 8,
    directions: { ...base.directions, 1: 15 } }, [ref, prior]));
  assert.match(tie.why, /8 turns equal 8 turns/);
  assert.match(tie.why, /search ranks Right first among 2 tied directions/);
  const recover = captured(observedRelayDetailRationale({ ...base, strategy: 'find_observed_relay_phase',
    command: { action_ref: 'ACTION3', data: {} }, slot: 1, selected: 1, phase: 'unrecognized', directions: {} }, [ref, prior]));
  assert.match(recover.why, /current orientation of the relay at pixel \(29, 12\) remains unknown/);
  assert.match(recover.why, /Left may reveal the known orientation of the relay at pixel \(29, 12\)/);
  assert.match(recover.check, /orientation of the relay at pixel \(29, 12\) may remain unknown/);
});

test('the route and slot witnesses are immutable after a decision', () => {
  const base = ready();
  const { raw, why } = captured(observedRelayDetailRationale(base, [ref, prior]));
  base.route.legs.reverse();
  (base.bindings as Record<number, string>)[1] = 'other';
  assert.deepEqual(raw.facts.routeControlSlots, [1, 2, 4, 3, 0]);
  assert.equal(renderSentence(raw.clause), why);
});


test('switching an unmapped controller checks the new recipient rather than exactly one changed relay', () => {
  const base = ready();
  const f: ObservedRelayChoiceFacts = { ...base, strategy: 'identify_relay_control',
    command: { action_ref: 'ACTION6', data: { x: 20, y: 52 } }, slot: 1, selected: 0, linked: false,
    bindings: { 0: 'relay4' }, bindingRefs: { 0: prior }, directions: {}, directionRefs: {} };
  const { why, check } = captured(observedRelayDetailRationale(f, [ref, prior]));
  assert.match(why, /earlier selection identified the control at pixel \(9, 53\) and the relay at pixel \(16, 21\)/);
  assert.match(why, /relay at pixel \(16, 21\) belongs to the later stage of the planned route/);
  assert.match(check, /selection moves from the relay at pixel \(16, 21\) to a different relay/);
  assert.doesNotMatch(check, /1 relay changes/);
  assert.match(why, /control at pixel \(21, 53\) ranks first among the unmapped controls/);
  const unlinked = captured(observedRelayDetailRationale({ ...f, bindingRefs: {} }, [ref]));
  assert.doesNotMatch(unlinked.why, /earlier selection identified|later stage/);
});

test('a known recipient switch compares the previous and next route bodies', () => {
  const base = ready();
  const { check } = captured(observedRelayDetailRationale({ ...base, strategy: 'identify_relay_control',
    command: { action_ref: 'ACTION6', data: { x: 20, y: 52 } }, slot: 1, selected: 0,
    directions: {}, linked: true }, [ref, prior]));
  assert.match(check, /selection moves from the relay at pixel \(16, 21\) to the relay at pixel \(29, 12\)/);
  assert.match(check, /returned selection matches the relay at pixel \(29, 12\)/);
  assert.doesNotMatch(check, /1 relay changes/);
});

test('a retained phase outside the current recognition branch does not become a global missing-record claim', () => {
  const base = ready();
  const { why, check } = captured(observedRelayDetailRationale({ ...base, strategy: 'find_observed_relay_phase',
    command: { action_ref: 'ACTION3', data: {} }, slot: 1, selected: 1, phase: 'retained-but-ineligible',
    phaseDirections: { 'retained-but-ineligible': 2 }, directions: {} }, [ref, prior]));
  assert.match(why, /current orientation of the relay at pixel \(29, 12\) remains unknown/);
  assert.doesNotMatch(why, /does not match the recorded orientation|no recorded/);
  assert.match(check, /may remain unknown/);
});

test('a real route leg retains its qualitative upper-left direction without inventing a cell distance', () => {
  const base = ready();
  const { why } = captured(observedRelayDetailRationale({ ...base, strategy: 'align_relay_with_receiver',
    command: { action_ref: 'ACTION3', data: {} }, slot: 4, selected: 4,
    currentDirection: 2, direction: 1, chosenTurns: 3, otherTurns: 13,
    directions: { ...base.directions, 4: 2 } }, [ref, prior]));
  assert.match(why, /relay at pixel \(56, 34\) must redirect the signal to the relay at pixel \(46, 9\) above and to the left of this relay/);
  assert.doesNotMatch(why, /10 cells|25 cells|10 squares|25 squares/);
});
