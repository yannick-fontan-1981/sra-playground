import assert from 'node:assert/strict';
import test from 'node:test';
import { actorCompositionClarityCandidate } from '../src/sic/actor-composition-clarity-candidate.ts';
import type { ActorChoiceFacts } from '../src/sic/choice-actor-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

// Geometry/horizons reproduce the captured F SS07 anchors A5/A221/A416.
// Prefix, palette and unrelated fields are synthetic test data, not a native receipt.
const ref = 'actor-candidate:epoch:8:revision:416:frame:b9bbe69e462eea0c';
const prior = 'actor-candidate:epoch:1:revision:41:frame:6cccf617ccf240da';
const palette = Array.from({ length: 16 }, () => '#777777');
palette[12] = '#ffa033'; palette[14] = '#50b848';
function base(): ActorChoiceFacts {
  return { kind: 'test_displacement_on_withdrawal', command: 'ACTION1', actor: 12,
    index: 0, planned: 3, from: [4, 7], to: [4, 6], target: [3, 5], goals: [], unoccupied: [],
    actors: [{ ink: 12, cell: [4, 7] }], directions: [], role: { moved: true, contact: false, capacity: 0 },
    next: { from: [4, 6], to: [3, 6], command: 'ACTION3', actor: 12 },
    contact: { at: [3, 5], stance: [3, 6], rowLength: 1, observedCapacity: 0, unknownCommand: false, withdrawal: true } };
}
function reflection(): ActorChoiceFacts {
  return { kind: 'follow_required_route', command: 'ACTION5', actor: 14, index: 4, planned: 5,
    from: [14, 5], to: [13, 6], goals: [[13, 13], [14, 14]], unoccupied: [[13, 13], [14, 14]],
    actors: [{ ink: 14, cell: [14, 5] }], directions: [], role: { moved: true, contact: false, capacity: 0 },
    reflection: { landings: [[13, 6]], visible: true, knownCommand: 'ACTION5', evidence: prior } };
}
function selection(): ActorChoiceFacts {
  return { kind: 'follow_required_route', command: 'ACTION6', actor: 12, select: 14, index: 0, planned: 1,
    from: [7, 2], goals: [[18, 16], [19, 16]], unoccupied: [[18, 16], [19, 16]],
    actors: [{ ink: 12, cell: [7, 2] }, { ink: 14, cell: [3, 3] }], directions: [],
    role: { moved: true, contact: false, capacity: 0 },
    next: { from: [3, 3], to: [4, 3], command: 'ACTION4', actor: 14 },
    relay: { goals: [[18, 16], [19, 16]], remaining: 14, addedSupports: [], movedLoads: [[3, 3]],
      finalActors: [[7, 2], [4, 10]], future: { kind: 'contact', at: [3, 3], target: [4, 3], remaining: 0,
        command: 'ACTION4', objectFrom: [[2, 3]], objectTo: [[3, 3]] } } };
}
function composed(facts: ActorChoiceFacts, refs = [ref, prior]) {
  const result = actorCompositionClarityCandidate(facts, refs);
  assert.ok(result.choice);
  const choice = captureChoiceRationale(result.choice, { observationRef: ref, sequence: 415, level: 8, stepIndex: 0 });
  assert.ok(choice?.expected, 'candidate uses only the existing grammar and past/current evidence');
  return { result, choice, why: renderSentence(choice.clause, palette), check: renderSentence(choice.expected, palette) };
}

test('A5 checks Up now and defers the object-withdrawal question until the recorded stance', () => {
  const { choice, why, check } = composed(base());
  assert.match(why, /Up can move the orange piece from row 8, column 5 to row 7, column 5/);
  assert.match(why, /Left is the next command/);
  assert.match(why, /Left can reach row 7, column 4 from row 7, column 5/);
  assert.match(why, /object at row 6, column 4 may follow the later withdrawal/);
  assert.match(why, /2 planned commands remain after this move/);
  assert.match(check, /Check whether the orange piece moves from row 8, column 5 to row 7, column 5/);
  assert.doesNotMatch(check, /follows|withdrawal|row 7, column 4/);
  assert.deepEqual(choice.facts.candidateDerived, { immediateLanding: [4, 6], nextStance: [3, 6], commandsAfterCurrent: 2, effectIsCurrent: false });
});

test('A5 rejects disconnected next steps and terminal commands instead of inventing an approach', () => {
  const data = base();
  assert.equal(actorCompositionClarityCandidate({ ...data, next: { ...data.next!, from: [6, 6] } }, [ref]).choice, undefined);
  assert.equal(actorCompositionClarityCandidate({ ...data, planned: 1 }, [ref]).choice, undefined);
  assert.equal(actorCompositionClarityCandidate({ ...data, next: { ...data.next!, to: [3, 7] } }, [ref]).choice, undefined);
});

test('A416 checks selection now while naming the following actor and object displacement', () => {
  const { choice, why, check } = composed(selection());
  assert.match(why, /Click can select the green piece at row 4, column 4/);
  assert.match(why, /Right is the next command after this selection/);
  assert.match(why, /green piece moves from row 4, column 4 to row 4, column 5/);
  assert.match(why, /movable object moves from row 4, column 3 to row 4, column 4/);
  assert.match(check, /selection mark moves to the green piece at row 4, column 4/);
  assert.match(check, /orange piece stays at row 3, column 8/);
  assert.match(check, /green piece stays at row 4, column 4/);
  assert.doesNotMatch(check, /object|row 4, column 5/);
  assert.equal((choice.facts.candidateDerived as Record<string, unknown>).effectAfterThisCommand, 1);
});

test('A416 never treats relay.future.remaining zero as an effect of the current selection', () => {
  const data = selection();
  const movedLater = { ...data, relay: { ...data.relay!, future: { ...data.relay!.future!, remaining: 2 } } };
  assert.equal(actorCompositionClarityCandidate(movedLater, [ref]).choice, undefined);
  const wrongActor = { ...data, next: { ...data.next!, actor: 12 } };
  assert.equal(actorCompositionClarityCandidate(wrongActor, [ref]).choice, undefined);
});

test('multiple object set differences do not invent a one-to-one pairing', () => {
  const data = selection();
  const ambiguous = { ...data, relay: { ...data.relay!, future: { ...data.relay!.future!,
    objectFrom: [[2, 3], [5, 3]] as const, objectTo: [[3, 3], [6, 3]] as const } } };
  assert.equal(actorCompositionClarityCandidate(ambiguous, [ref]).choice, undefined);
});

test('A221 remains a partial candidate when mirror and passage witnesses were not captured', () => {
  const { result, why, check } = composed(reflection());
  assert.match(why, /visible outline marks the projected landing at row 7, column 14/);
  assert.match(why, /Space produced the transfer in the earlier return/);
  assert.match(why, /Space can move the green piece from row 6, column 15 to row 7, column 14/);
  assert.match(check, /green piece moves from row 6, column 15 to row 7, column 14/);
  assert.doesNotMatch(why + check, /reflector|row 6, column 14|row 8, column 6|closes/);
  assert.deepEqual([...result.blockers].sort(), ['passage_transition_not_captured', 'reflection_origin_geometry_not_captured']);
});

test('a retained mirror may be named, but its existence cannot invent a passage transition', () => {
  const data = reflection();
  const { result, why } = composed({ ...data, reflection: { ...data.reflection!, mirror: [13, 5] } });
  assert.match(why, /reflector at row 6, column 14/);
  assert.deepEqual(result.blockers, ['passage_transition_not_captured']);
});

test('the reflection precedent must be among the retained evidence, and future refs fail the common boundary', () => {
  assert.equal(actorCompositionClarityCandidate(reflection(), [ref]).choice, undefined);
  const future = 'actor-candidate:epoch:8:revision:417:frame:abcdef17';
  const data = { ...reflection(), reflection: { ...reflection().reflection!, evidence: future } };
  const result = actorCompositionClarityCandidate(data, [ref, future]);
  assert.ok(result.choice);
  assert.equal(captureChoiceRationale(result.choice, { observationRef: ref, sequence: 415, level: 8, stepIndex: 0 }), undefined);
});

test('candidates clone captured facts and accept neither legacy prose nor a current return', () => {
  const data = selection(), before = JSON.stringify(data);
  const result = actorCompositionClarityCandidate(data, [ref]);
  assert.ok(result.choice);
  assert.equal(JSON.stringify(data), before);
  assert.notEqual(result.choice.facts.actors, data.actors);
  assert.match(result.choice.criterion, /^actors_candidate\./);
  assert.equal(actorCompositionClarityCandidate({ ...data, relay: undefined }, [ref]).choice, undefined);
});
