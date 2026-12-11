import test from 'node:test';
import assert from 'node:assert/strict';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { composedProgramRationale } from '../src/sic/choice-program-rationales.ts';
import { mergeDemandChoice } from '../src/sic/choice-motion-rationales.ts';

test('unfamiliar contact tracks the neighboring stack during the run without assuming arrival', () => {
  const facts = { kind: 'compose_observed_program', edit: false, word: [2, 1], layersBefore: 2,
    affectedStacks: 1, interaction: true, contact: { destination: [8, 4], pending: false } };
  const check = composedProgramRationale(facts, ['board']).expected!;
  assert.equal(renderSentence(check, []), 'Follow the neighboring stack during the animation. Check whether it moves toward the unmeasured tile at pixel (9, 5).');
  assert.equal(composedProgramRationale({ ...facts, edit: true }, ['board']).expected, undefined);
  assert.equal(composedProgramRationale(facts, []).expected, undefined);
});

function diversion(beforeClearance: number, projectedClearance: number, reserved = 2) {
  const facts = { variant: 'protect' as const, intent: 'divert', criterion: 'maximum_clearance',
    recipeKnown: false, recipeInduced: false, matchingDemand: false, compatibleInputs: false,
    gap: null, reach: null, beforeClearance, projectedClearance, reserved, excluded: 4,
    requested: 1, available: 0, affected: 1, totalPieces: 4, completeIn: null, selectedCost: null,
    alternateCost: null, before: [], projected: [], selection: { current: beforeClearance, selected: projectedClearance },
    recipe: null, demand: {} };
  const choice = mergeDemandChoice(facts, ['board']);
  assert.deepEqual(choice.facts, facts);
  return renderSentence(choice.clause, []);
}

test('a diversion compares two predicted clearances without calling the planned click an observation', () => {
  const text = diversion(1.6400549446402595, 1.9051248379533279);
  assert.match(text, /planned click would leave a gap of 1.6 pixels between the moving pieces and the reserved material/);
  assert.match(text, /This click should increase the clearance to 1.9 pixels/);
  assert.doesNotMatch(text, /observed|1\.90/);
  assert.match(diversion(-2, 2.61), /no clearance.*increase the clearance to 2.6 pixels/);
  assert.match(diversion(3, 4.52, 0), /pull the moving piece away.*from 3 pixels to 4.5 pixels/);
});

test('rounding never makes a gain look like a tie or a loss look like a gain', () => {
  const close = diversion(2.011, 2.014);
  assert.match(close, /increase the gap/);
  assert.doesNotMatch(close, /pixels/);
  assert.doesNotMatch(diversion(4, 3), /increase/);
  assert.doesNotMatch(diversion(4, 4), /increase/);
});
