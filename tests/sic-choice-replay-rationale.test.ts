import assert from 'node:assert/strict';
import test from 'node:test';
import { replayChoiceRationale, type ReplayChoiceFacts } from '../src/sic/choice-replay-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const ref = (n: number) => 'replay-choice:epoch:1:revision:' + n + ':frame:abc';
const evidence = [ref(20), ref(18)];
const at = { observationRef: ref(20), sequence: 20, level: 1, stepIndex: 0 };
const base = (): ReplayChoiceFacts => ({ kind: 'recorded', intention: 'move', input: 'ACTION3', changed: 0, remaining: 1,
  current: [38, 50], expected: [32, 50], destination: [32, 50], route: [], history: {}, node: null,
  controls: { ACTION3: [-6, 0] }, replayTick: 17, recordedCount: 2,
  lastTransfer: { entrance: [50, 38], arrival: [50, 50], ref: ref(18) },
  projection: { peers: [{ at: [14, 2], holding: true }, { at: [50, 2], holding: true }], due: [] },
});
function rendered(facts: ReplayChoiceFacts) {
  const candidate = replayChoiceRationale(facts, evidence);
  const captured = captureChoiceRationale(candidate, at);
  assert.ok(captured);
  return { candidate, captured, why: resolutionSentence(candidate.clause, [], captured)!,
    check: resolutionSentence(candidate.expected, [], captured)! };
}

// Source-derived scenarios exercise pre-command contracts. They do not replace
// a new native receipt or grant editorial admission to any action.
test('continuation after a witnessed crossing names the arrival, next destination and both simultaneous contacts', () => {
  const result = rendered(base());
  assert.match(result.why, /earlier animation showed the signal of the crossing/);
  assert.match(result.why, /settled board showed the piece at pixel \(51, 51\) after the entry at pixel \(51, 39\)/);
  assert.match(result.why, /route requires 1 move to reach the marked destination at pixel \(33, 51\)/);
  assert.match(result.why, /at step 17.*holds the contact at pixel \(15, 3\).*holds the contact at pixel \(51, 3\)/);
  assert.match(result.check, /controlled piece reaches pixel \(33, 51\).*holds the contact at pixel \(15, 3\).*holds the contact at pixel \(51, 3\)/);
  assert.doesNotMatch(result.why, /visible line|may change the remote obstruction|completed/);
  assert.deepEqual(replayChoiceRationale(result.candidate.facts as unknown as ReplayChoiceFacts, result.candidate.evidence), result.candidate);
});

test('an unknown control states the displacement it must discover without predicting that command will produce it', () => {
  const result = rendered({ kind: 'legacy', intention: 'probe', input: 'ACTION1', current: [14, 8], expected: null,
    proposed: [20, 8], destination: [38, 8], changed: 0, remaining: 4, route: [], history: {},
    untested: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'] });
  assert.match(result.why, /next test requires the movement of the controlled piece at pixel \(15, 9\) to pixel \(21, 9\)/);
  assert.match(result.why, /Up ranks first among 5 untested commands.*measure the movement/);
  assert.match(result.check, /whether the controlled piece moves one cell.*Identify the direction of the movement/);
  assert.doesNotMatch(result.check, /reaches pixel \(21, 9\)/);
});

test('a timed crossing names its measured pulse and keeps the future arrival as a test', () => {
  const result = rendered({ ...base(), current: [8, 4], expected: [20, 16], destination: [20, 20], lastTransfer: undefined,
    entering: true, crossing: { entry: [8, 10], position: [20, 16] }, crossingTick: 9,
    linkedContact: [2, 2], linkedFrames: [[8, 10], [20, 16]], pulse: { tick: 9, ref: ref(18) },
    projection: { peers: [], due: [] } });
  assert.match(result.why, /earlier animation showed the signal at pixel \(3, 3\) at step 9/);
  assert.match(result.why, /Enter the frame at pixel \(9, 11\) at step 9 to test the arrival at pixel \(21, 17\)/);
  assert.match(result.check, /signal appears between the frame at pixel \(9, 11\) and the frame at pixel \(21, 17\).*piece reaches pixel \(21, 17\)/);
  assert.doesNotMatch(result.why, /confirmed the arrival|completed/);
});

test('approach, contact test and saving a held contribution have different observable checks', () => {
  const approach = rendered({ ...base(), current: [2, 2], expected: [4, 2], destination: [8, 2], lastTransfer: undefined,
    remaining: 3, node: { position: [8, 2], peer_support: [[22, 4]] }, projection: { peers: [], due: [] } });
  assert.match(approach.why, /3 moves.*contact at pixel \(9, 3\).*test the change of the remote obstruction at pixel \(23, 5\)/);
  assert.doesNotMatch(approach.check, /obstruction.*changes/);
  const contact = rendered({ ...base(), expected: [8, 2], destination: [8, 2], lastTransfer: undefined,
    node: { position: [8, 2], peer_support: [[22, 4]] }, projection: { peers: [], due: [] } });
  assert.match(contact.check, /remote obstruction at pixel \(23, 5\) changes after the contact/);
  const commit = rendered({ ...base(), intention: 'commit', changed: 4, destination: [8, 2], expected: [2, 2],
    receiver: [30, 2], pendingFirst: [22, 4], node: { position: [8, 2], peer_support: [[22, 4]] }, lastTransfer: undefined });
  assert.match(commit.why, /contact at pixel \(9, 3\) changed 4 remote pixels.*recording preserves the contact/);
  assert.match(commit.why, /hold the contact.*while the controlled piece moves toward the marked destination at pixel \(31, 3\)/);
  assert.match(commit.check, /reaches pixel \(3, 3\).*board shows 3 recorded routes/);
});

test('a later landing keeps both preparation time and consumption time', () => {
  const result = rendered({ ...base(), lastTransfer: undefined,
    support: { index: 2, tick: 19, atStep: 13, timedShift: true, contact: [14, 2], landing: [8, 14], ref: ref(18) },
    projection: { peers: [], due: [{ pixel: [6, 8], before: 1, after: 0 }] } });
  assert.match(result.why, /recorded shift may reveal the floor at step 13/);
  assert.doesNotMatch(result.why, /shift at pixel \(15, 3\)/);
  assert.match(result.why, /planned landing at pixel \(9, 15\) requires the floor at step 19/);
  assert.match(result.check, /1 exposed pixel changes.*changed region includes pixel \(7, 9\)/);
});

test('a probe made while standing on a live contact retains the withdrawal comparison', () => {
  const result = rendered({ kind: 'legacy', intention: 'probe', input: 'ACTION2', changed: 6, restored: false,
    remaining: 1, current: [2, 2], expected: null, destination: [4, 2], route: [], history: {},
    node: { position: [2, 2], peer_support: [[10, 2]] }, untested: ['ACTION2'] });
  assert.match(result.check, /remote obstruction at pixel \(11, 3\) restores the earlier appearance if the controlled piece leaves the contact at pixel \(3, 3\)/);
});

test('a future crossing observation cannot be admitted as a reason for this command', () => {
  const facts = base();
  const candidate = replayChoiceRationale({ ...facts, lastTransfer: { ...facts.lastTransfer!, ref: ref(21) } }, [...evidence, ref(21)]);
  assert.equal(captureChoiceRationale(candidate, at), undefined);
  const before = structuredClone(facts);
  replayChoiceRationale(facts, evidence);
  assert.deepEqual(facts, before);
});
