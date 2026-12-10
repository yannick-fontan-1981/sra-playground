import assert from 'node:assert/strict';
import test from 'node:test';
import { lightRouteChoice, type LightRouteFacts } from '../src/sic/choice-spatial-rationales.ts';
import { survivalChoiceRationale, type SurvivalChoiceFacts } from '../src/sic/choice-progress-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const evidence = ['lot1-test:epoch:1:revision:4:frame:00000004'];
// Geometry and cycle/arrival distinction from the retained F EVAS A86 facts.
const light: LightRouteFacts = {
  kind: 'timed_route', lit: 0, toward: 0, routeLength: 4, samples: 160, period: 160,
  compared: [], failedSites: [], exposedSites: [], interrupted: false,
  scene: { actor: [38, 6], goal: [54, 6] }, timing: { elapsed: 276, period: 160, waitTicks: 20 },
  route: [[42, 6], [46, 6], [50, 6], [54, 6]], origin: [38, 6], target: [54, 6], goal: [54, 6],
  transitFrames: 16, pauseFrames: 20,
};

test('a light period is not presented as the transit duration and the actual landing stays visible', () => {
  const value = lightRouteChoice(light, evidence);
  const why = renderSentence(value.clause), expected = renderSentence(value.expected!);
  assert.match(why, /measured exposure repeats every 160 frames/);
  assert.match(why, /measured cycle predicts that.*avoids.*along the selected route over 16 frames/);
  assert.match(why, /exit at pixel \(55, 7\) after 16 frames/);
  assert.doesNotMatch(why, /over 160 frames|after 160 frames/);
  assert.match(expected, /piece at pixel \(39, 7\).*exit at pixel \(55, 7\).*light changes/);
  const delayed = lightRouteChoice({ ...light, kind: 'timed_wait', route: [], routeLength: 0,
    target: light.origin, transitFrames: 0 }, evidence);
  assert.match(renderSentence(delayed.clause), /pause prepares.*over 20 frames/);
  assert.doesNotMatch(renderSentence(delayed.clause), /crossing.*after 0 frames/);
  assert.match(renderSentence(delayed.expected!), /piece at pixel \(39, 7\) stays in place/);
});

test('light ranking keeps exposure ahead of distance and states the remaining approach', () => {
  const value = lightRouteChoice({ ...light, kind: 'ranked', toward: 6, target: [34, 22], goal: [50, 14],
    period: null, compared: [{ lit: 0, toward: 6, length: 11 }, { lit: 0, toward: 7, length: 10 },
      { lit: 2, toward: 4, length: 13 }] }, evidence);
  const why = renderSentence(value.clause);
  assert.match(why, /compares the visible exposure before the remaining distance/);
  assert.match(why, /minimizes the remaining distance among the compared routes with the same exposure/);
  assert.doesNotMatch(why, /minimizes the remaining distance among 3/,
    'The distance comparison must not include the more exposed third route');
  assert.match(why, /6 tiles remain between.*pixel \(35, 23\).*pixel \(51, 15\)/);
  assert.equal(value.facts.compared[2]!.lit, 2, 'A shorter remaining approach cannot conceal its observed exposure');
});

// Positions from F FITE A64: static-position comparison, never a predicted enemy trajectory.
const survival: SurvivalChoiceFacts = {
  kind: 'exposure', input: 'ACTION4', turns: 1, index: 0, actor: [3, 5],
  rivals: [[0, 1], [0, 2], [1, 2], [6, 2], [6, 5], [1, 6], [2, 6], [6, 6]],
  open: ['4,5', '3,6'], to: [4, 5], horizon: 1, discount: 0.45, deadEndCost: 20,
  ranked: [{ input: 'ACTION4', to: [4, 5], immediate: 0.6385331632653062, cost: 0.6385331632653062 },
    { input: 'ACTION2', to: [3, 6], immediate: 10.507830215419501, cost: 10.507830215419501 }],
};
test('survival explains the physical separation and checks the last marker independently', () => {
  const value = survivalChoiceRationale(survival, evidence);
  const why = renderSentence(value.clause), expected = renderSentence(value.expected!);
  assert.match(why, /1 remaining round/);
  assert.match(why, /current position of the rivals/);
  assert.match(why, /Right may leave a gap of 2 cells/);
  assert.match(why, /Down may leave a gap of 1 cell/);
  assert.doesNotMatch(why, /0\.638533|10\.507830|confirmed|will/);
  assert.match(expected, /row 6, column 4.*row 6, column 5/);
  assert.match(expected, /last mark of the round is complete/);
  const movedRivals = survivalChoiceRationale({ ...survival, rivals: [[6, 6]] }, evidence);
  assert.match(renderSentence(movedRivals.clause), /Right may leave a gap of 3 cells/);
  assert.notEqual(movedRivals.clause, value.clause);
});
