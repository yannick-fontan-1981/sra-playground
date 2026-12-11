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

const prior = [...refs, 'lot1:epoch:1:revision:1:frame:00000001'];
const fill: PrefixQuotaFacts = {
  before: [1, 0], desired: [1, 3], expected: [1, 3], chain: 1, rowMarks: [2, 2], columnMarks: [2, 2, 0],
  singletonPaths: [[[0, 0]], [[0, 1], [1, 1], [1, 0], [2, 0]]],
  additionObserved: true, cutObserved: false, anchorCell: [0, 1], clickCell: [1, 0], completesCounts: true,
};

test('the solved paths support the current deficit and a one-step overflow without another search', () => {
  const choice = prefixQuotaRationale(fill, prior), why = renderSentence(choice.clause);
  assert.match(why, /earlier trial showed that a click can extend the fill in a tube/);
  assert.match(why, /A click at row 1, column 2 can fill all 3 missing cells in the empty tube at row 2, column 1/);
  assert.match(why, /next cell at row 1, column 3 would push its row and its column beyond their required counts/);
  assert.deepEqual(prefixQuotaRationale(choice.facts as unknown as PrefixQuotaFacts, choice.evidence), choice);
  for (const patch of [{ rowMarks: [3, 2] }, { desired: [1, 2] }, { clickCell: [0, 1] as const },
    { before: [0, 0] }, { additionObserved: false }, { singletonPaths: undefined }]) {
    assert.doesNotMatch(renderSentence(prefixQuotaRationale({ ...fill, ...patch }, prior).clause), /would push|earlier trial/);
  }
  assert.doesNotMatch(renderSentence(prefixQuotaRationale(fill, refs).clause), /would push|earlier trial/);
});

test('the present deficit cannot count a future edit and the two axes have independent labels', () => {
  const choice = prefixQuotaRationale({ ...fill, before: [0, 0], desired: [3, 1], expected: [3, 0], chain: 0,
    singletonPaths: [[[0, 1], [1, 1], [1, 0], [2, 0]], [[0, 0]]], completesCounts: false, rowAfter: 1, columnAfter: 2 }, prior);
  assert.match(renderSentence(choice.clause), /first tube with an unmatched length/);
  assert.match(renderSentence(choice.clause), /would push its column beyond its required count/);
  assert.match(renderSentence(choice.expected!), /row 1 has 1 of 2 filled cells.*column 2 has both filled cells/);
  assert.doesNotMatch(renderSentence(choice.expected!), /row at row|column at row/);
});

test('an arrival at the target requires coherent direction, trail and simultaneous forecasts', () => {
  const start = { at: [12, 8], target: [12, 4], evidence: [prior[1]], patrols: [
    { position: [4, 8], heading: [4, 0] }, { position: [8, 16], heading: [0, -4] }],
    pursuer: [16, 12], trail: [[16, 8]], fixed: [] };
  const end = { ...start, at: start.target, patrols: [{ position: [8, 8] }, { position: [8, 12] }], pursuer: [16, 8] };
  const step = { input: 'ACTION3', to: start.target, current: start, expected: end, learning: false, measuringPatrols: false };
  const facts: ConnectedMaterialFacts = { ...encounter, current: { bbox: [12, 8, 13, 9], size: 2 },
    controls: { ACTION3: [0, -4] }, projected: [12, 4, 13, 5], guardState: step };
  const direct = connectedMaterialChoice(facts, prior);
  assert.match(renderSentence(direct.clause), /pixel \(9, 13\) onto the target at pixel \(5, 13\).*both patrols and the following guard end this step elsewhere/);
  assert.match(renderSentence(direct.expected!), /patrol at pixel \(9, 5\).*pixel \(9, 9\)/);
  const invalid = [{ ...step, learning: true }, { ...step, expected: { ...end, pursuer: start.target } },
    { ...step, expected: { ...end, pursuer: [16, 4] } }, { ...step, input: 'ACTION4' }];
  for (const guardState of invalid) assert.doesNotMatch(renderSentence(connectedMaterialChoice({ ...facts, guardState }, prior).clause), /elsewhere/);
  assert.doesNotMatch(renderSentence(connectedMaterialChoice(facts, refs).clause), /elsewhere/);
});

test('a route and a probe distinguish planned displacement from untested movement', () => {
  const route = { ...encounter, command: 'ACTION4', controls: { ACTION4: [0, 6] }, routeEnd: [34, 33] as const,
    shortest: 2, ordinary: true, mechanism: 'route' as const, guardState: null };
  const value = connectedMaterialChoice(route, refs);
  assert.match(renderSentence(value.clause), /distinctive piece at pixel \(34, 35\).*2 commands/);
  assert.match(renderSentence(value.expected!), /controlled piece at pixel \(28, 41\).*pixel \(34, 41\).*neighboring tiles stay in place/);
  assert.equal(connectedMaterialChoice({ ...route, command: 'ACTION1' }, refs).expected, undefined);
  const probe = connectedMaterialChoice({ ...route, mechanism: 'probe', projected: null }, refs);
  assert.match(renderSentence(probe.expected!), /Right moves.*or it stays in place/);
  assert.doesNotMatch(renderSentence(probe.expected!), /34, 41/);
});

test('possible patrol locations remain forecasts and a conflicting position blocks the new explanation', () => {
  const guardState = { input: 'ACTION4', to: [40, 33], learning: false, positions: [[10, 20], [14, 18]], expected: [[10, 26], [20, 18]] };
  const facts: ConnectedMaterialFacts = { ...encounter, command: 'ACTION4', controls: { ACTION4: [0, 6] }, mechanism: 'patrol_route', guardState };
  const value = connectedMaterialChoice(facts, prior);
  assert.match(renderSentence(value.clause), /possible positions of the patrols at pixel \(27, 11\) and pixel \(19, 21\)/);
  assert.match(renderSentence(value.expected!), /Compare the positions of the patrols with pixel \(27, 11\) and pixel \(19, 21\)/);
  assert.equal(connectedMaterialChoice({ ...facts, guardState: { ...guardState, expected: [guardState.to] } }, prior).expected, undefined);
});
