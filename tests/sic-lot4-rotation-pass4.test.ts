import assert from 'node:assert/strict';
import test from 'node:test';
import { framedStepChoice } from '../src/sic/framed-step-clarity.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const approach = { kind: 'fog', purpose: 'rotation', input: 'ACTION4', index: 0, known: {},
  model: { at: [2,4], carry: { oriented: {}, rotation: { delta: 3 }, rotationWitness: 'r1' } },
  step: { to: [4,4], target: [6,4], units: 2 }, rotationContacts: 2, distance: 2, reserve: 4 };
const words = (f, field = 'why') => renderSentence(framedStepChoice(f)[field]);
test('rotation direction needs a witness, and the check only expects a turn at contact', () => {
  assert.match(words(approach), /rotated counterclockwise on an earlier contact.*2 contacts would align.*if the station/);
  assert.doesNotMatch(words(approach, 'expected'), /rotate/);
  const hit = { ...approach, distance: 1, step: { ...approach.step, to: [6,4], effect: 'rotation' } };
  assert.match(words(hit, 'expected'), /rotates counterclockwise/);
  const noWitness = { ...hit, model: { carry: { oriented: {}, rotation: { delta: 1, evidence: 'handover' } } } };
  assert.doesNotMatch(words(noWitness) + words(noWitness,'expected'), /clockwise|earlier contact/);
  const reversed = { ...hit, model: { carry: { rotation: { delta: 1 }, rotationWitness: 'r2' } } };
  assert.match(words(reversed,'expected'), /rotates clockwise/);
});
test('a refill on a short or exactly funded path is distinct from a deficit', () => {
  const charge = { ...approach, purpose: 'recharge', rotationContacts: undefined,
    budget: { nextSteps: 2, end: 'exit', endAt: [6,8], refills: [{ steps: 2, at: [6,4], before: 3, after: 8 }] },
    distance: 4 };
  assert.match(words(charge), /covers 4 moves.*without a refill.*from 3 moves to 8 moves/);
  assert.match(words({ ...charge, distance: 3 }), /without a refill/);
  assert.match(words({ ...charge, distance: 6 }), /needs 2 additional moves/);
  assert.doesNotMatch(words({ ...charge, distance: 6 }), /without a refill/);
});
