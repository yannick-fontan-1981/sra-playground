import assert from 'node:assert/strict';
import test from 'node:test';
import { contactExpectation } from '../src/sic/choice-contact-expectation.ts';
import type { ContactChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const before = { selected: 0, pieces: [[2, 3], [4, 5]] };
const pair = (expected: unknown): ContactChoiceFacts => ({
  kind: 'pair', selecting: false, contact: false, known: false, before, expected, plan: [{ position: expected }],
  controls: {}, targets: [], remaining: 1, model: {},
});
const show = (f: ContactChoiceFacts) => renderSentence(contactExpectation(f, ['prior'])!);

test('switching the selection leaves both pieces in place', () => {
  const facts = { ...pair({ ...before, selected: 1 }), selecting: true };
  assert.match(show(facts), /selection mark moves from pixel \(3, 4\) to pixel \(5, 6\).*both pieces stay in place/);
  assert.equal(contactExpectation(facts, []), undefined);
  assert.equal(contactExpectation({ ...facts, plan: [] }, ['prior']), undefined);
  assert.equal(contactExpectation({ ...pair({ selected: 1, pieces: [[2, 3], [7, 5]] }), selecting: true }, ['prior']), undefined);
});

test('the immediate projection distinguishes walking from moving the other piece', () => {
  const walk = pair({ selected: 0, pieces: [[1, 3], [4, 5]] });
  assert.match(show(walk), /controlled piece moves from pixel \(3, 4\) to pixel \(2, 4\).*other piece stays at pixel \(5, 6\)/);
  const shifted = pair({ selected: 0, pieces: [[2, 3], [9, 5]] });
  assert.equal(contactExpectation(shifted, ['prior']), undefined);
  assert.match(show({ ...shifted, contact: true, plan: [{ position: shifted.expected, contact: 1 }] }),
    /other piece moves from pixel \(5, 6\) to pixel \(10, 6\).*controlled piece stays at pixel \(3, 4\)/);
});

test('an unmeasured rhythm asks about departure, while a timed forecast gives the landing', () => {
  const pose = { actor: 2 };
  const f: ContactChoiceFacts = { ...pair(pose), kind: 'periodic', before: { actor: 1 }, pendingRhythms: 2,
    model: { origin: [2, 4], size: [4, 3], step: 2 }, plan: [{ pose }] };
  assert.match(show(f), /leaves pixel \(5, 5\).*2 unmeasured fronts.*animation/);
  assert.doesNotMatch(show(f), /pixel \(7, 5\)/);
  assert.match(show({ ...f, timed: true, automatic: 1 }), /moves from pixel \(5, 5\) to pixel \(7, 5\).*moving front extends/);
  assert.equal(contactExpectation({ ...f, timed: true, before: { actor: 14 } }, ['prior']), undefined);
});
