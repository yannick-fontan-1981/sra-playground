import assert from 'node:assert/strict';
import test from 'node:test';
import { seatedAccessChoice, type SeatedAccessFacts } from '../src/sic/choice-seated-contact-rationale.ts';
import { prefixQuotaRationale, type PrefixQuotaFacts } from '../src/sic/choice-prefix-quota-rationale.ts';
import { connectedMaterialChoice, type ConnectedMaterialFacts } from '../src/sic/choice-connected-material-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const refs = ['lot1:epoch:1:revision:4:frame:00000004'];
const text = (value: ReturnType<typeof seatedAccessChoice>) => renderSentence(value.clause);
// The SWCH geometry comes from the retained F A160 explanation. The command is
// a unit fixture; only a fresh native capture can certify its selecting facts.
const room: SeatedAccessFacts = { seated: false, entersFrame: false, probe: true, roomIntent: 'survey',
  knownRooms: 1, reserve: 39, routeLength: 4, refusals: [], contactEvidence: null, darkProbe: true,
  target: [9, 37], command: 'ACTION2', origin: [19, 27], landing: [19, 32], frame: [49, 2],
  entry: [19, 27], entryEvidence: refs[0], contact: false };

test('the dark-tile test states the later light, its purpose and the enabling opening', () => {
  const value = seatedAccessChoice(room, refs), why = text(value), expected = renderSentence(value.expected!);
  assert.match(why, /unmeasured floor at pixel \(20, 33\).*approach.*light at pixel \(10, 38\)/);
  assert.match(why, /light at pixel \(10, 38\) may reveal the unmapped room/);
  assert.match(why, /requires 4 commands/);
  assert.match(why, /opening at pixel \(20, 28\).*enabled/);
  assert.match(why, /39 available moves/);
  assert.match(why, /from the initial position among the tied routes/);
  assert.doesNotMatch(why, /undefined/);
  assert.match(expected, /pixel \(20, 28\).*pixel \(20, 33\).*or.*stays in place/);
  assert.notEqual(text(seatedAccessChoice({ ...room, target: [29, 37], roomIntent: 'refill' }, refs)), why);
  assert.deepEqual(value, seatedAccessChoice(value.facts as unknown as SeatedAccessFacts, value.evidence));
});

test('an approach does not claim that the later light was already activated', () => {
  const moving = seatedAccessChoice({ ...room, darkProbe: false }, refs);
  assert.match(renderSentence(moving.expected!), /reaches the next tile/);
  assert.doesNotMatch(renderSentence(moving.expected!), /room.*appears|slot/);
  const contact = seatedAccessChoice({ ...room, darkProbe: false, contact: true, landing: room.target as [number, number] }, refs);
  assert.match(renderSentence(contact.expected!), /remote room appears/);
  assert.match(renderSentence(contact.expected!), /slot of the light/);
  const release = seatedAccessChoice({ ...room, darkProbe: false, contact: true, roomIntent: 'release' }, refs);
  assert.match(text(release), /map recorded.*floor.*wall/);
  assert.match(renderSentence(release.expected!), /frees the slot of the light/);
});

test('failed contact stays a hypothesis and preserves the two possible next tests', () => {
  const enter = seatedAccessChoice({ ...room, seated: true, roomIntent: null, entersFrame: true }, refs);
  assert.match(text(enter), /contact.*did not advance the level/);
  assert.match(renderSentence(enter.expected!), /enters the matching frame/);
  assert.match(renderSentence(enter.expected!), /level completes/);
  const leave = seatedAccessChoice({ ...room, seated: true, roomIntent: null, entersFrame: false }, refs);
  assert.match(renderSentence(leave.expected!), /leaves the matching frame/);
  assert.doesNotMatch(renderSentence(leave.expected!), /level completes/);
});

// Synthetic coordinates exercise the new captured location contract. They are
// deliberately not presented as a native THER receipt.
const quota: PrefixQuotaFacts = { before: [0, 2], desired: [4, 2], expected: [4, 2], chain: 0,
  rowMarks: [3, 4, 2, 4, 1], columnMarks: [2, 2, 3, 4, 3], additionObserved: true, cutObserved: true,
  anchorCell: [2, 1], clickCell: [3, 2], completesCounts: true, rowAfter: 2, columnAfter: 4 };

test('the quota edit identifies its tube and independently checks the resulting marks', () => {
  const value = prefixQuotaRationale(quota, refs);
  assert.match(renderSentence(value.clause), /tube at row 2, column 3 has 0 filled cells/);
  assert.match(renderSentence(value.clause), /needs 4 filled cells/);
  assert.match(renderSentence(value.clause), /edit at row 3, column 4 can extend/);
  assert.match(renderSentence(value.expected!), /tube at row 2, column 3 has 4 filled cells/);
  assert.match(renderSentence(value.expected!), /counts of the rows and the counts of the columns match/);
  const cut = prefixQuotaRationale({ ...quota, before: [4, 2], desired: [1, 2], expected: [1, 2], completesCounts: false, rowAfter: 1, columnAfter: 2 }, refs);
  assert.match(renderSentence(cut.clause), /can shorten/);
  assert.match(renderSentence(cut.expected!), /1 of 2 filled cells/);
  assert.doesNotMatch(renderSentence(cut.expected!), /counts of the rows and/);
});

// Complete encounter locations are already present in retained F TU93 A205.
// They are AlternatingPosition [top, left], not NativePoint [x, y].
const encounter: ConnectedMaterialFacts = { mechanism: 'encounter_route', shortest: null, alternatives: 0,
  obstacles: 2, clearLanding: true, ordinary: false,
  current: { bbox: [40, 27, 42, 29], histogram: [[4, 1], [9, 8]], size: 3 }, projected: [40, 33, 42, 35],
  controls: {}, measuredEdges: [], removals: [], guardState: { input: 'ACTION4',
    current: { at: [40, 27], target: [40, 33], patrols: [{ position: [16, 15] }, { position: [22, 45] }], pursuer: [46, 33] },
    expected: { at: [40, 33], target: [40, 33], patrols: [{ position: [16, 21] }, { position: [16, 45] }], pursuer: [46, 27] } } };

test('the timed landing compares the patrols and following guard after the same command', () => {
  const value = connectedMaterialChoice(encounter, refs), why = renderSentence(value.clause), expected = renderSentence(value.expected!);
  assert.match(why, /Right may move.*pixel \(28, 41\).*pixel \(34, 41\)/);
  assert.match(why, /patrol at pixel \(22, 17\)/);
  assert.match(why, /patrol at pixel \(46, 17\)/);
  assert.match(why, /following guard.*pixel \(28, 47\).*after this command/);
  assert.match(expected, /patrol at pixel \(16, 17\).*pixel \(22, 17\)/);
  assert.match(expected, /patrol at pixel \(46, 23\).*pixel \(46, 17\)/);
  assert.match(expected, /guard at pixel \(34, 47\).*pixel \(28, 47\)/);
  assert.match(expected, /level completes/);
  assert.doesNotMatch(why, /confirmed|will/);
  assert.deepEqual(value, connectedMaterialChoice(value.facts as unknown as ConnectedMaterialFacts, value.evidence));
});
