import test from 'node:test';
import assert from 'node:assert/strict';
import { contactProgress } from '../src/sic/contact-progress.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { action, check, renderSentence } from '../src/sic/reasoning-english.ts';
import type { FrontierContact } from '../src/sic/contact-frontier.ts';
import type { ObservedCommandChoice } from '../src/sic/observed-command-frontier.ts';

const base = { actor: 'actor', priorContact: 'prior', width: 6, origin: [2, 2], pitch: [6, 6], transform: 'ACTION5' };
const explain = (contact: unknown) => contactProgress(contact as FrontierContact, 0, check(action('move')))!;

test('relay walks check the peer and the object separately, before the first push', () => {
  const peer = { peerFrom: 11, peerTo: 11 };
  const walk = { op: 'ACTION4', from: 0, to: 1, ...peer };
  const push = { op: 'ACTION4', from: 1, to: 2, placed: 3, role: 'block', ...peer };
  const read = (next: unknown) => renderSentence(explain({ ...base, relay: {},
    project: { purpose: 'reach_goal', steps: [walk, next] } }).expected);
  assert.match(read(push), /controlled piece to row 1, column 2 while the other piece stays at row 2, column 6 and the object stays at row 1, column 3/);
  assert.doesNotMatch(read({ ...push, peerTo: 10 }), /other piece stays/);
  const transfer = read({ op: 'ACTION5', from: 1, to: 8, ...peer });
  assert.match(transfer, /other piece stays at row 2, column 6/);
  assert.doesNotMatch(transfer, /object|transfer|column 3/);
});

test('a step away from the mark can approach the launch position only on a connected plan', () => {
  const steps = [{ op: 'ACTION2', from: 0, to: 6 }, { op: 'ACTION2', from: 6, to: 12 },
    { op: 'ACTION5', from: 12, to: 4 }, { op: 'ACTION4', from: 4, to: 5 }];
  const why = () => renderSentence(explain({ ...base, scoringObservationRef: 'earlier',
    project: { purpose: 'reach_goal', site: 5, steps } }).why);
  assert.match(why(), /approach the position at row 3, column 1.*Space may transfer.*row 1, column 5.*mark at row 1, column 6/);
  steps[3]!.from = 2;
  assert.doesNotMatch(why(), /may transfer|mark at/);
});

test('the visible question stays open and a stale observation cannot explain a change', () => {
  const ref = 'run:epoch:1:revision:4:frame:face';
  const choice: ObservedCommandChoice = { criterion: 'encounter_order', probe: 'ACTION3', alternative: 'ACTION4',
    otherInputs: 1, witnessedReturns: 0, alternativeReturns: 0,
    nearestAlternatives: [{ action: 'ACTION4', returns: 0, deferred: false }] };
  const candidates = new Map([['ACTION3', { command: { action_ref: 'ACTION3' as const, data: {} }, marker: false, repeated: false }]]);
  const read = (destination: string) => inputChoiceRationale(choice, 0, { action: 'ACTION1', evidence: ref, destination }, candidates, [ref])!;
  const direct = read('face:ACTION1,ACTION3,ACTION4');
  assert.match(renderSentence(direct.clause), /changed after Up.*Use Left to check whether a visible shape moves.*test order ranks Left first/);
  assert.match(renderSentence(direct.expected!), /moves or its appearance changes.*animation.*settled board.*available commands change/);
  assert.doesNotMatch(renderSentence(read('dead:ACTION1,ACTION3,ACTION4').clause), /changed after Up/);
});
