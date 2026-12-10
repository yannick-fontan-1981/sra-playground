import assert from 'node:assert/strict';
import test from 'node:test';
import { profileFitChoice } from '../src/sic/choice-profile-fit.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const observationRef = 'profiles:epoch:1:revision:2:frame:abcd';
const refs = [observationRef];
const first = [1, 3, 2], second = [3, 1, 4];
const bands = [
  { profile: { values: first, box: [22, 17, 33, 20] }, receiver: { values: second, box: [43, 10, 60, 22] } },
  { profile: { values: second, box: [22, 44, 33, 48] }, receiver: { values: first, box: [43, 38, 60, 50] } },
];
const select = { phase: 'locate_compatible_profile', held: false, focus: 0, target: 0, profile: first, receiver: second,
  nextProfile: second, compatibleProfiles: 1, projectedProfile: null, receiverFilled: false, movesToFit: null,
  probe: false, compareHeights: false, measured: false, preparation: false };
const pick = { ...select, phase: 'test_profile_carry', focus: 1, profile: second, nextProfile: null };
const aligned = bands.map(({profile, receiver}) => ({ profile, receiver: { ...receiver, values: profile.values } }));
const insert = { ...pick, phase: 'fit_carried_profile', target: 1, held: true };
function text(choice: ReturnType<typeof profileFitChoice>) {
  const retained = captureChoiceRationale(choice, { level: 1, sequence: 1, observationRef, stepIndex: 0 });
  assert.ok(retained?.expected);
  return [renderSentence(retained.clause), renderSentence(retained.expected)] as const;
}
test('selection binds both bands and the ordered heights, without claiming a pickup', () => {
  const [why, check] = text(profileFitChoice(select, refs, bands, 'ACTION2'));
  assert.match(why, /3 pixels, 1 pixel, and 4 pixels in the first row/);
  assert.match(why, /Down to select the matching profile in the second row/);
  assert.match(check, /selection moves to the second row while all profiles stay in place/);
  assert.doesNotMatch(check, /held|mark/);
});
test('an equal multiset in another order, a wrong step or missing evidence cannot certify a match', () => {
  const permuted = [1, 3, 4];
  const other = [bands[0]!, { ...bands[1]!, profile: { ...bands[1]!.profile, values: permuted } }];
  assert.equal(profileFitChoice({ ...select, nextProfile: permuted }, refs, other, 'ACTION2'), undefined);
  assert.equal(profileFitChoice(select, refs, bands, 'ACTION1'), undefined);
  assert.equal(profileFitChoice(select, [], bands, 'ACTION2'), undefined);
  assert.equal(profileFitChoice({ ...select, probe: true }, refs, bands, 'ACTION2'), undefined);
});
test('a planned pickup retains the fit horizon and tests the mark independently', () => {
  const f = { ...pick, target: 1, preparation: true, projectedProfile: second, movesToFit: 2 };
  const [why, check] = text(profileFitChoice(f, refs, aligned, 'ACTION5'));
  assert.match(why, /Space to hold.*in 2 commands/);
  assert.match(check, /new mark appears on the selected profile while the heights stay unchanged/);
  assert.doesNotMatch(check, /fills|disappear/);
  assert.equal(profileFitChoice({ ...f, movesToFit: 1 }, refs, aligned, 'ACTION5'), undefined);
  assert.equal(profileFitChoice({ ...f, projectedProfile: first }, refs, aligned, 'ACTION5'), undefined);
});
test('a carried profile moves only to the next band even when its receiver is farther away', () => {
  const third = { profile: { values: second, box: [22, 57, 33, 61] }, receiver: { values: first, box: [43, 54, 60, 63] } };
  const f = { ...pick, phase: 'carry_profile_to_receiver_band', focus: 2, held: true, nextProfile: second };
  const [why, check] = text(profileFitChoice(f, refs, [...bands, third], 'ACTION1'));
  assert.match(why, /first row.*Up to carry.*second row to approach/);
  assert.match(check, /second row while the heights stay unchanged/);
  assert.doesNotMatch(check, /first row/);
  assert.equal(profileFitChoice({ ...f, focus: 1 }, refs, [...bands, third], 'ACTION2'), undefined);
});
test('insertion follows the measured side and checks the gaps without announcing a win', () => {
  const [why, expected] = text(profileFitChoice(insert, refs, aligned, 'ACTION4'));
  assert.match(why, /held profile.*second row.*Right to insert/);
  assert.match(expected, /whether the gaps disappear.*second row/);
  assert.doesNotMatch(expected, /win|complet/);
  const reflected = aligned.map(b => ({ ...b, receiver: { ...b.receiver, box: [1, b.receiver.box[1]!, 18, b.receiver.box[3]!] } }));
  assert.equal(profileFitChoice(insert, refs, reflected, 'ACTION4'), undefined);
  assert.match(text(profileFitChoice(insert, refs, reflected, 'ACTION3'))[0], /Left to insert/);
  const missing = aligned.map(b => ({ ...b, receiver: { ...b.receiver, supportOnly: true as const } }));
  assert.equal(profileFitChoice(insert, refs, missing, 'ACTION4'), undefined);
});
