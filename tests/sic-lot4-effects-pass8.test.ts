import assert from 'node:assert/strict';
import test from 'node:test';
import { framedStepChoice } from '../src/sic/framed-step-clarity.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

test('the first color change is distinct from the unverified station and the exit ink', () => {
  const target = [6, 9];
  const colorProof = { at: [3, 7], before: 'sample-before', after: 'sample-after', from: 0, to: 1 };
  const f = { kind: 'cycle', purpose: 'test_color', known: { color: true }, input: 'ACTION1', index: 0,
    model: { at: [6, 11], layout: { color: target, wanted: { ink: 2 } }, transitions: { color: { 0: 1 } }, colorProof },
    distance: 2, reserve: 4, target, step: { step: [6, 10] },
    budget: { nextSteps: 2, end: 'station_test', refills: [] } };
  const words = () => {
    const { why, expected } = framedStepChoice(f);
    assert.ok(isReasoningClause(why));
    assert.match(renderSentence(expected), /pixel \(7, 11\).*remains unchanged/);
    return renderSentence(why, ['#ffffff', '#000000', '#ff0000']);
  };
  assert.match(words(), /change to red.*earlier contact at pixel \(4, 8\).*from white to black.*shape stayed unchanged.*unverified station at pixel \(7, 10\)/);
  f.model.transitions.color[0] = 2;
  assert.doesNotMatch(words(), /pixel \(4, 8\)|from white to black/);
  f.model.transitions.color[0] = 1;
  colorProof.after = colorProof.before;
  assert.doesNotMatch(words(), /pixel \(4, 8\)|from white to black/);
});
