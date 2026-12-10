import assert from 'node:assert/strict';
import test from 'node:test';
import { animationContactChoiceRationale, regulatedContactChoiceRationale, regulatedContactRationaleFromFacts,
  type AnimationContactChoiceFacts, type RegulatedContactChoiceFacts } from '../src/sic/choice-animation-contact-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { CurveWitness, RegulatedChoice } from '../src/sic/regulated-transient-contact.ts';
import { createSicAnimationContact, learnAnimationContactId } from '../src/sic/animation-contact.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';

const ref = (revision: number, epoch = 2) => 'animation-test:epoch:' + epoch + ':revision:' + revision + ':frame:abc';
const context = { level_epoch: 2, observation_ref: ref(20) };
const at = { observationRef: ref(20), sequence: 20, level: 2, stepIndex: 0 };
const evidence = [ref(20), ref(8, 1)];
// Synthetic selected facts test explanation semantics; they are not native
// GORI receipts, a new editorial review or a claim about winning mechanics.
function choice(strategy: RegulatedChoice['strategy'], extra: Partial<RegulatedChoice> = {}): RegulatedChoice {
  const shot = ['test_regulated_contact', 'verify_relocated_source', 'extend_trajectory_measurement',
    'compare_nearby_trajectory', 'test_obstacle_clearance'].includes(strategy);
  return { strategy, action: shot ? { action_ref: 'ACTION6', data: { x: 31, y: 3 } } : { action_ref: 'ACTION4', data: {} },
    source: [2, 40, 6, 44], peer: [51, 40, 55, 44], meter: [16, 59, 47, 59], count: 29,
    projected: shot ? [31, 3] : null, expectedSign: shot ? null : 1, shot: shot ? '29,31,3' : null,
    evidence: [ref(8, 1)], ...extra };
}
function witness(extra: Partial<CurveWitness> = {}): CurveWitness {
  return { model: { track: [{}, {}, {}, {}, {}], acquisition_epoch: 1 } as unknown as CurveWitness['model'],
    epoch: 2, controls: { ACTION4: { delta: 2, evidence: ref(18) } }, attempted: [], ...extra };
}
const text = (value: ReturnType<typeof regulatedContactChoiceRationale>) => {
  assert.ok(value);
  const captured = captureChoiceRationale(value, at);
  assert.ok(captured, 'Every prior fact must be traceable at the selection boundary');
  return { why: resolutionSentence(value.clause, [], captured)!, check: resolutionSentence(value.expected, [], captured)! };
};

test('the first aim explains its unmeasured purpose and preserves the unique pair/gap relation', () => {
  const facts: AnimationContactChoiceFacts = { strategy: 'observe_transient_motion', point: [10, 2],
    source: null, peer: null, measuredFrameCount: 0, tried: [],
    invitationPair: [[2, 8, 5, 11], [16, 8, 19, 11]] };
  const candidate = animationContactChoiceRationale(facts, [ref(20)])!;
  const captured = captureChoiceRationale(candidate, at)!;
  assert.ok(captured);
  const why = resolutionSentence(candidate.clause, [], captured)!;
  assert.match(why, /unique pair of 2 similar pieces.*gap under.*pixel \(11, 3\)/);
  assert.match(why, /Test Click at pixel \(11, 3\).*check whether a piece moves through the gap/);
  assert.match(resolutionSentence(candidate.expected, [], captured)!, /^Check whether a piece moves during the animation\. Follow.*initial position.*final position/);
  assert.equal(animationContactChoiceRationale({ ...facts, invitationPair: undefined }, [ref(20)]), undefined);
});

test('a learned contact names the measured start, intended target and next aim before any result', () => {
  const facts: AnimationContactChoiceFacts = { strategy: 'test_transient_contact', point: [8, 3],
    source: [2, 8, 4, 10], peer: [15, 8, 17, 10], measuredFrameCount: 7, tried: [[10, 2]] };
  const candidate = animationContactChoiceRationale(facts, evidence)!;
  const why = resolutionSentence(candidate.clause)!;
  assert.match(why, /earlier animation showed the motion from pixel \(4, 10\).*stationary piece at pixel \(17, 10\)/);
  assert.match(why, /Click at pixel \(9, 4\).*because.*measured route predicts.*may reach/);
  assert.equal(animationContactChoiceRationale({ ...facts, source: null }, evidence), undefined,
    'Missing tracked source evidence must remain an explanation gap');
  assert.deepEqual(animationContactChoiceRationale(candidate.facts as unknown as AnimationContactChoiceFacts, candidate.evidence), candidate);
});

test('a gauge command prepares a supported future contact instead of claiming immediate movement', () => {
  const candidate = regulatedContactChoiceRationale(choice('raise_trajectory_clearance',
    { deferredAim: { kind: 'no_contact' } }), witness(), context, evidence);
  const composed = text(candidate);
  assert.match(composed.why, /does not find a supported route.*29 pixels/);
  assert.match(composed.why, /Right increased the gauge.*by 2 pixels/);
  assert.match(composed.why, /prepare a higher setting for a new test of the contact/);
  assert.match(composed.check, /increases from 29 pixels while.*stay in place/);
  assert.doesNotMatch(composed.check, /to 31 pixels/,
    'The native guard tests a positive delta, not repetition of the last measured magnitude');
  assert.doesNotMatch(composed.why, /completed|confirmed contact|reached the stationary piece/);
  assert.equal(regulatedContactChoiceRationale(choice('raise_trajectory_clearance'), witness({ controls: {} }), context, evidence), undefined,
    'The producer cannot claim an acquired increase without its selected control witness');
  const otherDelta = regulatedContactChoiceRationale(choice('raise_trajectory_clearance',
    { deferredAim: { kind: 'no_contact' } }), witness({ controls: { ACTION4: { delta: 3, evidence: ref(18) } } }), context, evidence)!;
  assert.match(text(otherDelta).why, /by 3 pixels/);
  assert.deepEqual(otherDelta.expected, candidate!.expected,
    'A changed earlier delta changes its evidence sentence, never the sign-only return check');
});

test('a contact predicted only at the current setting explains the unmet lower-setting requirement', () => {
  const candidate = regulatedContactChoiceRationale(choice('raise_trajectory_clearance',
    { count: 27, deferredAim: { kind: 'unstable', lowerSetting: 25 } }), witness(), context, evidence)!;
  const composed = text(candidate);
  assert.match(composed.why, /predicts the contact.*setting of 27 pixels/);
  assert.match(composed.why, /does not find the contact.*setting of 25 pixels/);
  assert.match(composed.why, /test of the contact requires the predicted contact at both settings/);
  assert.match(composed.why, /prepare a higher setting/);
  assert.doesNotMatch(composed.why, /confirmed support|verified contact/,
    'The selector requires two model projections; neither is an observed contact');
});

test('raising the setting retains the preceding animated aim and its unverified contact', () => {
  const prior = { epoch: 2, ref: ref(19), aim: { count: 29, point: [19, 23] as const } };
  const candidate = regulatedContactChoiceRationale(choice('raise_trajectory_clearance',
    { deferredAim: { kind: 'no_contact' } }), witness({ animatedTrial: prior }), context, evidence)!;
  const composed = text(candidate);
  assert.match(composed.why, /earlier animation showed the motion after Click at pixel \(20, 24\) at the setting of 29 pixels/);
  assert.match(composed.why, /contact with the stationary piece.*remains unconfirmed/);
  assert.ok(candidate.evidence.includes(ref(19)));
  const laterSetting = regulatedContactChoiceRationale(choice('raise_trajectory_clearance',
    { count: 31, deferredAim: { kind: 'no_contact' } }), witness({ animatedTrial: prior }), context, evidence)!;
  assert.doesNotMatch(text(laterSetting).why, /earlier animation|remains unconfirmed/,
    'A preceding aim at another setting must not be presented as a trial of the current setting');
});

test('an unknown gauge input stays a measurement and keeps both pieces under observation', () => {
  const candidate = regulatedContactChoiceRationale(choice('measure_trajectory_adjustment', { expectedSign: null }),
    witness({ controls: {} }), context, evidence);
  const composed = text(candidate);
  assert.match(composed.why, /Test Right to check whether the gauge.*changes while.*stay in place/);
  assert.match(composed.why, /needs a measured control of the setting to test a route to the stationary piece/);
  assert.match(composed.check, /initial fill with the returned fill.*gauge.*Check whether.*stay in place/);
  assert.doesNotMatch(composed.why, /Right increased|Right raises|Right grows/);
});

test('obstacle preparation distinguishes this gauge change from the later repeated aim', () => {
  const impact = { point: [11, 18] as const, count: 29, obstacle: [20, 28, 24, 32] as const, evidence: ref(17) };
  const candidate = regulatedContactChoiceRationale(choice('prepare_obstacle_clearance', { impact }), witness(), context, evidence)!;
  const composed = text(candidate);
  assert.match(composed.why, /earlier route ended at the obstacle at pixel \(23, 31\)/);
  assert.match(composed.why, /model of the measured motion predicts.*Click at pixel \(12, 19\).*can clear.*setting of 31 pixels/);
  assert.match(composed.why, /uses Right to prepare the setting of 31 pixels before the next test of Click/);
  assert.match(composed.check, /increases from 29 pixels while.*stay in place/);
  assert.doesNotMatch(composed.check, /to 31 pixels/,
    'The modeled next setting belongs in Why; the native return guard still requires only an increase');
  const changed = regulatedContactChoiceRationale(choice('prepare_obstacle_clearance', { impact }),
    witness({ controls: { ACTION4: { delta: 3, evidence: ref(18) } } }), context, evidence)!;
  assert.match(text(changed).why, /setting of 32 pixels/);
  assert.notDeepEqual(candidate.clause, changed.clause, 'The next setting comes from the measured selected control');
});

test('the regulated contact keeps the current fill, aim, target and each avoided portal', () => {
  const candidate = regulatedContactChoiceRationale(choice('test_regulated_contact',
    { avoidedPortals: [[20, 10, 22, 20], [37, 25, 39, 35]] }), witness(), context, evidence)!;
  const composed = text(candidate);
  assert.match(composed.why, /fill of 29 pixels/);
  assert.match(composed.why, /Click at pixel \(32, 4\) can bring the moving piece to the stationary piece at pixel \(54, 43\)/);
  assert.match(composed.why, /measured motion predicts.*can bring the moving piece/);
  assert.match(composed.why, /projected route avoids.*portal at pixel \(22, 16\).*portal at pixel \(39, 31\)/);
  assert.match(composed.check, /from pixel \(5, 43\).*animation.*endpoint.*stationary piece at pixel \(54, 43\)/);
  assert.deepEqual(regulatedContactRationaleFromFacts(candidate.facts as unknown as RegulatedContactChoiceFacts, candidate.evidence), candidate);
});

test('a different aim cites the earlier failed trial at the same setting without turning prediction into observation', () => {
  const prior = { epoch: 2, ref: ref(19), aim: { count: 29, point: [29, 2] as const } };
  const candidate = regulatedContactChoiceRationale(choice('test_regulated_contact'), witness({ animatedTrial: prior }), context, evidence)!;
  assert.match(text(candidate).why, /Click at pixel \(30, 3\) did not complete the level at the setting of 29 pixels/);
  assert.ok(candidate.evidence.includes(ref(19)));
  const before = JSON.stringify(candidate);
  prior.aim.count = 40;
  assert.equal(JSON.stringify(candidate), before, 'The certificate freezes the pre-command witness');
  const differentSetting = regulatedContactChoiceRationale(choice('test_regulated_contact'),
    witness({ animatedTrial: prior }), context, evidence)!;
  assert.doesNotMatch(text(differentSetting).why, /did not complete/);
});

test('source ambiguity remains open until animation identifies which candidate begins moving', () => {
  const candidate = regulatedContactChoiceRationale(choice('verify_relocated_source', { sourceCandidate: 'observed-candidate' }),
    witness(), context, evidence)!;
  const composed = text(candidate);
  assert.match(composed.why, /current layout leaves the source of the motion unconfirmed among the candidate pieces/);
  assert.match(composed.why, /tests the motion from pixel \(5, 43\).*verify the selected source/);
  assert.match(composed.check, /Check whether the motion begins from pixel \(5, 43\)/);
  assert.doesNotMatch(composed.why, /source was confirmed|source is confirmed/);
});

test('future or foreign witnesses cannot authorize the composed choice', () => {
  const future = regulatedContactChoiceRationale(choice('raise_trajectory_clearance'),
    witness({ controls: { ACTION4: { delta: 2, evidence: ref(21) } } }), context, evidence)!;
  assert.equal(captureChoiceRationale(future, at), undefined);
  const foreign = regulatedContactChoiceRationale(choice('raise_trajectory_clearance'),
    witness({ controls: { ACTION4: { delta: 2, evidence: 'other-session:epoch:2:revision:18:frame:abc' } } }), context, evidence)!;
  assert.equal(captureChoiceRationale(foreign, at), undefined);
});

test('the native learned-motion proposal retains one selected command and attaches its source certificate', async () => {
  const rows = Array.from({ length: 12 }, () => Array<number>(12).fill(0));
  rows[6]![6] = 1;
  const observation = await measureNativeObservation({
    frame_rows: rows, frame_hash: 'abc', level: 1, levels_completed: 0,
    available_action_refs: ['ACTION6'], state: 'NOT_FINISHED',
  }, 2);
  const family = createSicAnimationContact(learnAnimationContactId);
  const receipt = { point: [6, 6], contact: [5, 6], disclosure: null, source: [1, 5, 3, 7], peer: [8, 5, 10, 7], frames: 5,
    family: 'exploration', beforeRef: observation.observation_ref, afterRef: observation.observation_ref,
    levelEpoch: observation.level_epoch } as const;
  const proposal = await family.propose(observation, rows, [], 3, { yieldControl: async () => {}, readAnimatedContact: () => receipt });
  assert.deepEqual(proposal?.actions, [{ action_ref: 'ACTION6', data: { x: 5, y: 6 } }]);
  const explanation = proposal?.steps?.[0]?.resolutionExplanation as Record<string, unknown> | undefined;
  const captured = explanation?.choice as { criterion?: string; facts?: Record<string, unknown> } | undefined;
  assert.equal(captured?.criterion, 'animation_contact.test_transient_contact');
  assert.equal(captured?.facts?.measuredFrameCount, 5);
  assert.match(String(explanation?.why), /earlier animation supplied a path/,
    'Inherited prose remains available during independent admission');
});
