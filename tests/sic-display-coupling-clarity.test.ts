import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { displayCascadeDetailRationale, displaySpacingDetailRationale, type DisplayCascadeChoiceFacts, type DisplaySpacingChoiceFacts } from '../src/sic/choice-display-coupling-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = 'display-clarity:epoch:4:revision:14:frame:abcdef14';
const earlier = 'display-clarity:epoch:4:revision:13:frame:abcdef13';
const palette = ['#FFFFFF', '#CCCCCC', '#999999', '#666666', '#333333', '#000000',
  '#E53AA3', '#FF7BCC', '#F93C31', '#1E93FF', '#88D8F1', '#FFDC00', '#FF851B', '#921231', '#4FCC30', '#A356D6'];
const evidence = [ref, earlier];

function captured(raw: ChoiceRationale | undefined) {
  assert.ok(raw);
  const result = captureChoiceRationale(raw, { observationRef: ref, sequence: 13, level: 4, stepIndex: 0 });
  assert.ok(result?.expected, 'the detailed choice and check must pass the existing grammar boundary');
  return { raw: result, why: renderSentence(result.clause, palette), check: renderSentence(result.expected, palette) };
}

// Numeric ranking and next-step bits reproduce F A14. Board coordinates and
// inks below are a synthetic fixture, not an assertion about the F screenshots.
function preparation(): DisplayCascadeChoiceFacts {
  const current = { setting: 63, controlInks: [14, 14, 14, 14, 14, 14], active: [true, false, false],
    ports: [[14, 14], [3, 14], [14, 3]], lamp: 3 };
  return { index: 0, setting: 62, distance: 3, hypotheses: 3, settingsCompared: 57, predictedActivation: 0.7383527454242927, seen: false,
    ranking: { goalSetting: 22, score: 0.49835274542429275, preparationCost: 0.24, skippedInaccessible: 0,
      runner: { setting: 54, distance: 2, predictedActivation: 0.28196676425366995, score: 0.16196676425366996 },
      nextClicks: [{ index: 0, setting: 62, seen: false }, { index: 3, setting: 55, seen: false }, { index: 5, setting: 31, seen: false }] },
    current, controls: [5, 14, 23, 32, 41, 50].map(x => [x - 1, 49, x + 1, 51] as const),
    initial: 3, activeColor: 14, samples: [current],
    signals: [{ box: [6, 28, 10, 31], cell: [8, 30], ports: [[7, 32], [9, 32]], output: [8, 27] }],
    indicators: [{ box: [7, 4, 9, 6], ink: 3 }], parallel: false };
}

test('A14 ranking keeps the planned 3-click setting distinct from the first physical control change', () => {
  const { raw, why, check } = captured(displayCascadeDetailRationale(preparation(), evidence));
  assert.match(why, /SIC compared 57 untested settings/);
  assert.match(why, /3 compatible hypotheses project the activation of the final indicator at pixel \(9, 6\).*internal score of 74 of 100 points/);
  assert.match(why, /cost of 2 additional clicks reduces this internal score by 24 points/);
  assert.match(why, /plan returns the control at pixel \(6, 51\), the control at pixel \(33, 51\), and the control at pixel \(51, 51\) to gray/);
  assert.match(why, /planned setting requires 3 clicks/);
  assert.match(why, /This click can reach a new setting to prepare the planned setting/);
  assert.match(why, /activation of the final indicator.*remains unconfirmed for the planned setting/);
  assert.match(check, /control at pixel \(6, 51\) changes from green to gray/);
  assert.match(check, /other controls should keep the current colors/);
  assert.match(check, /Compare the intermediate signals with their earlier values/);
  assert.match(check, /Compare the final indicator at pixel \(9, 6\) with its earlier color/);
  assert.doesNotMatch(check, /setting activates|completes|74|24/);
  assert.equal(raw.facts.setting, 62);
  assert.equal((raw.facts.ranking as { goalSetting: number }).goalSetting, 22);
  assert.equal(raw.facts.nextActive, false);
});

test('a forced control takes its reason from the common condition across the joint predictions', () => {
  const base = preparation();
  const f = { ...base, settingsCompared: 6, joint: { possible: 6, fixed: [{index:0,value:0}],
    required:[0], witness:[0,1,1,0,1,0,1,1,1,1,1,1] } };
  const {why} = captured(displayCascadeDetailRationale(f, evidence));
  assert.match(why, /6 compatible settings require a change of the control at pixel \(6, 51\)/i);
  assert.doesNotMatch(why, /rightward order/);
  assert.equal(displayCascadeDetailRationale({ ...f, joint:{ ...f.joint, fixed: [] } }, evidence), undefined);
});

test('a direct probe reaches the goal and asks about terminal activation without certifying it', () => {
  const base = preparation();
  const { raw, why, check } = captured(displayCascadeDetailRationale({ ...base,
    distance: 1, predictedActivation: 0.5, hypotheses: 2, settingsCompared: 55,
    ranking: { goalSetting: 62, score: 0.5, preparationCost: 0, skippedInaccessible: 0,
      runner: { setting: 26, distance: 2, predictedActivation: 0.25, score: 0.13 },
      nextClicks: [{ index: 0, setting: 62, seen: false }] } }, evidence));
  assert.match(why, /This click can reach the planned setting/);
  assert.doesNotMatch(why, /cost of 0|prepare the planned/);
  assert.match(check, /Check whether this setting activates the final indicator at pixel \(9, 6\)/);
  assert.doesNotMatch(check, /activated|completed|will/);
  assert.equal(raw.facts.nextInk, 3);
});

test('close rankings use the exact stored scores even when the displayed scale rounds them alike', () => {
  const base = preparation(), current = { ...base.current, setting: 0, controlInks: [3, 3, 3, 3, 3, 3] };
  const { raw, why, check } = captured(displayCascadeDetailRationale({ ...base, current, samples: [current],
    activeColor: null, setting: 1, distance: 1, predictedActivation: 0.27448,
    ranking: { goalSetting: 1, score: 0.27448, preparationCost: 0, skippedInaccessible: 0,
      runner: { setting: 3, distance: 2, predictedActivation: 0.3942, score: 0.2742 },
      nextClicks: [{ index: 0, setting: 1, seen: false }] } }, evidence));
  assert.match(why, /internal score of 27 of 100 points/);
  assert.match(why, /ranks the planned setting first with the higher score of the comparison/);
  assert.equal((raw.facts.ranking as { score: number }).score, 0.27448);
  assert.equal(raw.facts.rankingUsesUnroundedScores, true);
  assert.match(check, /control at pixel \(6, 51\) is active/);
  assert.doesNotMatch(check, /to green/);
});

test('new intermediate settings outrank known ones only when the actual next-click comparison differs', () => {
  const base = preparation();
  const changed = { ...base, ranking: { ...base.ranking,
    nextClicks: [base.ranking.nextClicks[0]!, { ...base.ranking.nextClicks[1]!, seen: true }] } };
  const { why } = captured(displayCascadeDetailRationale(changed, evidence));
  assert.match(why, /search ranks the new setting before the known setting/);
  assert.doesNotMatch(why, /rightward order/);
  assert.equal(displayCascadeDetailRationale({ ...base, setting: 61 }, evidence), undefined);
  assert.equal(displayCascadeDetailRationale({ ...base, distance: 2 }, evidence), undefined);
});

function alignment(): DisplaySpacingChoiceFacts {
  return { spacing: null, repeated: false, distance: 5,
    options: [{ index: 2, repeated: false, distance: 5 }, { index: 1, repeated: false, distance: 27 }, { index: 0, repeated: false, distance: 49 }],
    coupled: false, index: 2, controls: [5, 27, 49].map(x => [x - 1, 49, x + 1, 51] as const), controlInks: [3, 3, 3],
    receivers: [5, 27, 54].map(x => [x - 2, 10, x + 2, 12] as const), receiverInks: [8, 8, 9], initial: 3 };
}

test('the first alignment probe names the rare value, actual center distance and uncertain interaction', () => {
  const { raw, why, check } = captured(displaySpacingDetailRationale(alignment(), evidence));
  assert.match(why, /click at pixel \(50, 51\) projects a new setting/);
  assert.match(why, /1 of 3 indicators has the blue color with the fewest occurrences/);
  assert.match(why, /indicator at pixel \(55, 12\)/);
  assert.match(why, /This horizontal distance is 5 pixels/);
  assert.match(why, /This click tests a possible interaction/);
  assert.doesNotMatch(why, /unmatched indicator|earlier click changed|successful/);
  assert.match(check, /control at pixel \(50, 51\) changes from gray/);
  assert.match(check, /Compare the separate row of the indicators at pixel \(6, 12\) with its earlier values/);
  assert.deepEqual(raw.facts.nearestReceivers, [2]);
});

test('a measured periodic pattern overrides nearest alignment and retains its starting edge and required state', () => {
  const base = alignment();
  const { raw, why, check } = captured(displaySpacingDetailRationale({ ...base,
    index: 0, distance: 49, controlInks: [3, 3, 14],
    spacing: { period: 2, offset: 0, fromRight: true, wanted: true } }, evidence));
  assert.match(why, /pattern begins at the control at pixel \(50, 51\)/);
  assert.match(why, /pattern has an active control every 2 positions/);
  assert.match(why, /leftward order ranks the selected mismatch first from the rightmost edge/);
  assert.match(why, /click should activate the control at pixel \(6, 51\) to restore this pattern/);
  assert.match(check, /control at pixel \(6, 51\) changes from gray to green/);
  assert.equal(raw.criterion, 'display_detail.restore_periodic_switch_pattern');
  assert.doesNotMatch(why, /smallest|49 pixels/);
});

test('captured goals, sample signals and actual click remain immutable after selection', () => {
  const base = preparation();
  const { raw, why } = captured(displayCascadeDetailRationale(base, evidence));
  base.ranking.goalSetting = 54;
  base.current.ports[0]![0] = 3;
  assert.equal((raw.facts.ranking as { goalSetting: number }).goalSetting, 22);
  assert.equal((raw.facts.current as { ports: number[][] }).ports[0]![0], 14);
  assert.equal(renderSentence(raw.clause, palette), why);
});

test('a revised preparation goal is tied to the actual earlier choice and new observation', () => {
  const base = preparation();
  const before = { ...base.current, setting: 31 };
  const previousChoice = { goalSetting: 7, nextSetting: 63, distance: 4, hypotheses: 10, sampleCount: 1,
    decisionRef: earlier, returnRef: ref };
  const { raw, why } = captured(displayCascadeDetailRationale({ ...base, samples: [before, base.current], previousChoice }, evidence));
  assert.match(why, /This observation reduced the count of the compatible hypotheses from 10 hypotheses to 3 hypotheses/);
  assert.match(why, /This comparison selects a different setting/);
  assert.match(why, /3 hypotheses fit both recorded observations/);
  assert.match(why, /planned setting requires 3 clicks/);
  assert.equal(raw.facts.changedPreparedGoal, true);
  assert.equal(raw.facts.reachedWithoutActivation, false);
  const detached = captured(displayCascadeDetailRationale({ ...base, previousChoice: { ...previousChoice, returnRef: earlier } }, evidence));
  assert.doesNotMatch(detached.why, /reduced the count|different setting|earlier click reached/);
  assert.equal(detached.raw.facts.previousChoiceLinked, false);
});

test('a reached planned setting with an inactive terminal motivates another probe without claiming success', () => {
  const base = preparation();
  const previousChoice = { goalSetting: 63, nextSetting: 63, distance: 1, hypotheses: 4, sampleCount: 1,
    decisionRef: earlier, returnRef: ref };
  const { raw, why } = captured(displayCascadeDetailRationale({ ...base,
    samples: [{ ...base.current, setting: 31 }, base.current], previousChoice }, evidence));
  assert.match(why, /The earlier click reached the planned setting/);
  assert.match(why, /The final indicator at pixel \(9, 6\) remained gray/);
  assert.match(why, /from 4 hypotheses to 3 hypotheses/);
  assert.equal(raw.facts.reachedWithoutActivation, true);
  assert.doesNotMatch(why, /completed|successful|will activate/);
  const active = captured(displayCascadeDetailRationale({ ...base, previousChoice,
    indicators: [{ ...base.indicators[0]!, ink: 11 }] }, evidence));
  assert.doesNotMatch(active.why, /remained gray|earlier click reached/);
  assert.equal(active.raw.facts.reachedWithoutActivation, false);
});
