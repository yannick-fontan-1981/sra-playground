import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { cropObservedAnimation } from '../src/sic/completion-evidence.ts';
import { createSicReflectedPlacement } from '../src/sic/reflected-placement.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { ReflectionChoiceFacts } from '../src/sic/choice-route-rationales.ts';
import { reflectedPlacementChoice, type ReflectionDisplayFacts } from '../src/sic/choice-reflected-placement-rationale.ts';

const current = 'reflection-review:epoch:3:revision:32:frame:abc032';
const earlier = 'reflection-review:epoch:3:revision:31:frame:abc031';
const evidence = [current, earlier];
const at = { observationRef: current, sequence: 31, level: 3, stepIndex: 0 };
const palette = ['#000000', '#FF0000', '#00FF00'];
const facts: ReflectionChoiceFacts = {
  strategy: 'place_reflected_contributor', input: 'ACTION1', orthogonal: false, focus: 'axis', desired: 'axis',
  before: { axis: 13 }, expected: { axis: 12 }, solution: { axis: 8 }, controls: [],
  eligibleControls: [{ role: 'axis' }, { role: 'piece' }], coveredBefore: 0, coveredAfter: 4, total: 26,
  unknown: [], confirmed: true,
};
const display: ReflectionDisplayFacts = {
  selected: { kind: 'horizontal_axis', color: 2, point: [0, 13] },
  requested: { kind: 'horizontal_axis', color: 2, point: [0, 13] },
  projected: { kind: 'horizontal_axis', color: 2, point: [0, 12] },
  required: { kind: 'horizontal_axis', color: 2, point: [0, 8] },
  newlyCoveredTarget: [7, 10], retainedTarget: null, newTargetCount: 4, lostTargetCount: 0,
};
function rendered(f = facts, d = display) {
  const value = reflectedPlacementChoice(f, d, evidence);
  const choice = captureChoiceRationale(value, at);
  assert.ok(choice);
  assert.ok(choice.expected);
  return { value, choice, why: renderSentence(choice.clause, palette), check: renderSentence(choice.expected, palette) };
}

test('a reflection-axis move names the line, immediate position, required position and newly covered target', () => {
  const row = rendered();
  assert.match(row.why, /The selected plan requires/);
  assert.doesNotMatch(row.why, /complete cover requires/);
  assert.match(row.check, /positions of the reflections match the projected positions/);
  assert.match(row.why, /horizontal line of reflection at pixel \(1, 14\)/);
  assert.match(row.why, /at pixel \(1, 9\)/);
  assert.match(row.why, /reach pixel \(1, 13\)/);
  assert.match(row.why, /from 0 of 26 marked cells to 4 of 26 marked cells/);
  assert.match(row.why, /marked cell at pixel \(8, 11\)/);
  assert.match(row.check, /pieces stay in place/);
  assert.match(row.check, /4 of 26 marked cells/);
  assert.notEqual(row.value.criterion, 'reflection.increase_projected_coverage', 'old broad admission must not cover the new wording');
});

test('piece and vertical-line contributors cannot share an anonymous motion explanation', () => {
  const piece = rendered(facts, { ...display,
    selected: { kind: 'piece', color: 1, point: [3, 4] },
    requested: { kind: 'piece', color: 1, point: [3, 4] },
    projected: { kind: 'piece', color: 1, point: [4, 4] },
    required: { kind: 'piece', color: 1, point: [8, 4] },
  });
  assert.match(piece.why, /red piece at pixel \(4, 5\)/);
  assert.match(piece.check, /lines of reflection stay in place/);
  assert.doesNotMatch(piece.check, /horizontal line/);
  const vertical = rendered(facts, { ...display,
    selected: { kind: 'vertical_axis', color: 2, point: [12, 0] },
    projected: { kind: 'vertical_axis', color: 2, point: [11, 0] },
  });
  assert.match(vertical.check, /vertical line of reflection at pixel \(13, 1\).*pixel \(12, 1\)/);
});

test('an exploratory selection checks the requested identity without promising its displacement', () => {
  const result = rendered({ ...facts, strategy: 'select_reflected_contributor', input: 'ACTION5', coveredAfter: null },
    { ...display, projected: null });
  assert.match(result.why, /selection of the horizontal line/);
  assert.match(result.check, /selection transfers to the horizontal line/);
  assert.match(result.check, /arrangement stays in place/);
  assert.doesNotMatch(result.check, /reach pixel|cover 4/);
});

test('unknown movement and transferred movement retain separate uncertainty', () => {
  const initial = rendered({ ...facts, strategy: 'test_reflected_displacement', coveredAfter: null,
    confirmed: false, unknown: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'] }, { ...display, projected: null, required: null });
  assert.match(initial.why, /Up ranks first among 4 unmeasured commands/);
  assert.match(initial.why, /movement of the horizontal line/);
  assert.doesNotMatch(initial.why, /measured displacement supports/);
  const transfer = rendered({ ...facts, confirmed: false });
  assert.match(transfer.why, /Check whether Up moves the horizontal line/);
  assert.doesNotMatch(transfer.why, /measured displacement supports/);
});

test('a temporary loss of coverage remains explicit instead of being described as progress', () => {
  const result = rendered({ ...facts, coveredBefore: 8, coveredAfter: 4 }, {
    ...display, newlyCoveredTarget: null, retainedTarget: [5, 6], newTargetCount: 0, lostTargetCount: 4,
  });
  assert.match(result.why, /from 8 of 26 marked cells to 4 of 26 marked cells/);
  assert.match(result.why, /prepares the planned alignment at pixel \(1, 9\)/);
  assert.equal((result.value.facts.display as ReflectionDisplayFacts).lostTargetCount, 4);
  assert.doesNotMatch(result.why, /increase|improve/);
});

test('later observations cannot rewrite the before-command reflection explanation', () => {
  const d = structuredClone(display);
  const original = reflectedPlacementChoice(facts, d, evidence);
  (d.projected!.point as [number, number])[1] = 55;
  assert.deepEqual((original.facts.display as ReflectionDisplayFacts).projected?.point, [0, 12]);
  const future = 'reflection-review:epoch:3:revision:33:frame:abc033';
  assert.equal(captureChoiceRationale({ ...original, evidence: [future] }, at), undefined);
});


test('orthogonal selection does not promise an unmeasured Space recipient', () => {
  const result = rendered({ ...facts, orthogonal: true, strategy: 'select_reflected_contributor', input: 'ACTION5', coveredAfter: null },
    { ...display, projected: null });
  assert.match(result.why, /Check whether Space transfers the selection to the horizontal line/);
  assert.match(result.check, /selection changes/);
  assert.match(result.check, /arrangement stays in place/);
  assert.match(result.check, /Identify the recipient of the selection after Space/);
  assert.doesNotMatch(result.check, /selection transfers to/);
});

type NativeReturnCase = { sequence: number; level: number; beforeRef: string; afterRef: string;
  facts: ReflectionChoiceFacts; first: NativeRows; second: NativeRows };
const returnCases = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-reflection-returns-874aeb06.json.gz', import.meta.url))).toString('utf8')) as {
  sourceSha: string; cases: NativeReturnCase[]; proofCases: NativeReturnCase[]; serializationCases: NativeReturnCase[] };
for (const sample of returnCases.cases) test(`native AR25 A${sample.sequence}: next Why explains a measured change without changing the chosen command`, async () => {
  const observe = async (frame_rows: NativeRows, revision: number, ref: string) => ({ ...await measureNativeObservation({ frame_rows,
    frame_hash: String(revision), level: sample.level, levels_completed: sample.level - 1,
    available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'], state: 'NOT_FINISHED' }, revision),
    observation_ref: ref });
  const before = await observe(sample.first, sample.sequence, sample.beforeRef);
  const after = await observe(sample.second, sample.sequence + 1, sample.afterRef);
  const family = createSicReflectedPlacement();
  family.restore!({ state: null, transfer: null, orthogonal: { epoch: before.level_epoch,
    world: sample.facts.before, controls: sample.facts.controls, evidence: [], stopped: false, confirmed: [], selections: [] } });
  const proposal = await family.propose(before, sample.first, [], 20);
  assert.ok(proposal);
  assert.equal(proposal.actions[0]!.action_ref, sample.facts.input);
  const command = proposal.actions[0]!;
  const checked = await family.after!(proposal, 0, before, after, sample.first, sample.second);
  assert.equal(checked.matched, true);
  const publicFrames = sample.sequence === 209 ? [] : [sample.second];
  const recorded = await family.record!(before, after, command, sample.first, sample.second, proposal, 0, publicFrames);
  const saved = family.state!();
  assert.doesNotThrow(() => retainNativeJson(saved));
  const next = await family.propose(after, sample.second, [], 20);
  assert.ok(next);
  const raw = (next.steps![0]!.resolutionExplanation as { choice: ReturnType<typeof reflectedPlacementChoice> }).choice;
  const choice = captureChoiceRationale(raw, { observationRef: sample.afterRef, sequence: sample.sequence,
    level: sample.level, stepIndex: 0 });
  assert.ok(choice);
  const text = renderSentence(choice.clause);
  const detail = choice.facts.display as unknown as ReflectionDisplayFacts;
  assert.equal(detail.returned?.observationRef, sample.afterRef);
  if (sample.sequence === 209) {
    assert.equal(next.actions[0]!.action_ref, 'ACTION2');
    assert.deepEqual(detail.returned?.targets, { before: 58, after: 60, revealed: [[22, 10], [25, 10]] });
    assert.match(text, /Action 209 revealed the marked cell at pixel \(23, 11\) and the marked cell at pixel \(26, 11\)/);
    assert.match(text, /count of the marked cells changed from 58 cells to 60 cells/);
    assert.equal(checked.seal_prefix, true, 'new visible targets already seal the native prefix');
    assert.ok(recorded.resolutionAnimation);
    const proof = cropObservedAnimation(recorded.resolutionAnimation, sample.first, [], sample.second);
    assert.ok(proof);
    assert.ok(proof.before.length > 1 && proof.after.length > 1, 'an old 16×1 line crop cannot show vertical movement');
    const [left, top, right, bottom] = recorded.resolutionAnimation.bounds;
    for (const [x, y] of [[1, 16], [1, 19], [22, 10], [25, 10]])
      assert.ok(left <= x! && x! <= right && top <= y! && y! <= bottom, 'retain old/new line and newly visible targets');
  } else {
    assert.equal(next.actions[0]!.action_ref, 'ACTION3');
    const wanted = sample.sequence === 132 ? [43, 13] : [22, 22];
    const actual = sample.sequence === 132 ? [52, 28] : [40, 40];
    assert.deepEqual(detail.returned?.selection?.requested.point, wanted);
    assert.deepEqual(detail.returned?.selection?.observed.point, actual);
    assert.match(text, /Action (132|225) showed that .* received the selection and .* did not receive the selection/);
    assert.ok(recorded.resolutionAnimation);
    const proof = cropObservedAnimation(recorded.resolutionAnimation, sample.first, publicFrames, sample.second);
    assert.ok(proof);
    const [left, top, right, bottom] = recorded.resolutionAnimation.bounds;
    for (const [x, y] of [wanted, actual]) assert.ok(left <= x! && x! <= right && top <= y! && y! <= bottom,
      'the selection comparison must include both the requested piece and the actual recipient');
  }
  // Explanation metadata is orthogonal to planning: restoring the same measured
  // state without that metadata must produce the identical actions and forecasts.
  const untouched = structuredClone(saved) as { orthogonal: { explanationReturn?: unknown } };
  delete untouched.orthogonal.explanationReturn;
  const baseline = createSicReflectedPlacement();
  baseline.restore!(untouched);
  const same = await baseline.propose(after, sample.second, [], 20);
  assert.ok(same);
  assert.deepEqual(next.actions, same.actions);
  assert.deepEqual(next.steps!.map(step => step.expected_after), same.steps!.map(step => step.expected_after));
  for (const step of next.steps!.slice(1)) {
    const subsequent = (step.resolutionExplanation as { choice: ReturnType<typeof reflectedPlacementChoice> }).choice;
    assert.equal((subsequent.facts.display as unknown as ReflectionDisplayFacts).returned, undefined);
  }
  const future = sample.afterRef.replace(/:revision:(\d+):/, (_match, value) => `:revision:${Number(value) + 1}:`);
  const invalid = reflectedPlacementChoice(sample.facts, { ...detail, returned: { ...detail.returned!, observationRef: future } }, [...raw.evidence, future]);
  assert.equal(captureChoiceRationale(invalid, { observationRef: sample.afterRef, sequence: sample.sequence, level: sample.level, stepIndex: 0 }), undefined);
});

const deltaCases = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-reflection-delta-127b6c07.json.gz', import.meta.url))).toString('utf8')) as {
  rows: { sequence: number; facts: ReflectionChoiceFacts & { display: ReflectionDisplayFacts }; evidence: string[];
    capturedAt: { observationRef: string; sequence: number; level: number; stepIndex: number } }[] };

test('native A19/A30/A70 distinguish two effect records for one button from two competing commands', () => {
  for (const sample of deltaCases.rows.filter(row => [19, 30, 70].includes(row.sequence))) {
    const value = reflectedPlacementChoice(sample.facts, sample.facts.display, sample.evidence);
    const captured = captureChoiceRationale(value, sample.capturedAt);
    assert.ok(captured);
    const why = renderSentence(captured.clause);
    assert.match(why, /measured displacement of the (horizontal|vertical) line of reflection.*ranks before the transferred displacement of the pieces/);
    assert.doesNotMatch(why, /priority of the role|among 2 compatible (controls|commands)/);
  }
  const sameRole = rendered({ ...facts, eligibleControls: [
    { role: 'axis', action: 'ACTION1', delta: [0, -1] }, { role: 'axis', action: 'ACTION2', delta: [0, -1] },
  ] });
  assert.match(sameRole.why, /Up ranks first among 2 compatible commands with the order of the commands/);
  assert.doesNotMatch(sameRole.why, /transferred displacement of the pieces/);
});

test('native equal-count exchanges name lost and other covered targets rather than preserving the same coverage', () => {
  for (const sample of deltaCases.rows.filter(row => row.facts.coveredBefore === row.facts.coveredAfter && row.facts.display.newTargetCount > 0)) {
    const value = reflectedPlacementChoice(sample.facts, sample.facts.display, sample.evidence);
    const captured = captureChoiceRationale(value, sample.capturedAt);
    assert.ok(captured);
    const why = renderSentence(captured.clause), n = sample.facts.display.newTargetCount;
    assert.match(why, /keeps the count of the covered cells unchanged/);
    assert.match(why, new RegExp('lose coverage of ' + n + ' marked cells'));
    assert.match(why, new RegExp('cover ' + n + ' other targets'));
    assert.doesNotMatch(why, /keeps the coverage unchanged/);
  }
  const noExchange = rendered({ ...facts, coveredBefore: 4, coveredAfter: 4 },
    { ...display, newTargetCount: 0, lostTargetCount: 0, newlyCoveredTarget: null });
  assert.match(noExchange.why, /count of the covered cells unchanged/);
  assert.doesNotMatch(noExchange.why, /lose coverage|other targets/);
});


for (const sample of returnCases.proofCases) test(`native AR25 A${sample.sequence}: acquired movement proof retains the piece, reflection, line and marked cells`, async () => {
  const observe = (frame_rows: NativeRows, revision: number) => measureNativeObservation({ frame_rows,
    frame_hash: String(revision), level: sample.level, levels_completed: sample.level - 1,
    available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'], state: 'NOT_FINISHED' }, revision);
  const before = await observe(sample.first, sample.sequence), after = await observe(sample.second, sample.sequence + 1);
  const family = createSicReflectedPlacement();
  const command = { action_ref: sample.facts.input, data: {} };
  const proposal = { status: 'proposed', kind: family.id, actions: [command], needId: 'native-proof-regression',
    local: { epoch: before.level_epoch, world: sample.facts.before, controls: sample.facts.controls,
      tested: [], evidence: [], stopped: false }, plan: { action: command, after: sample.facts.expected, attempt: 'native-proof-regression' } };
  const result = await family.record!(before, after, command, sample.first, sample.second, proposal, 0, []);
  assert.ok(result.resolutionAnimation);
  const proof = cropObservedAnimation(result.resolutionAnimation, sample.first, [], sample.second);
  assert.ok(proof);
  assert.ok(proof.before.length > 9 && proof.after.length > 9, 'the old one-row axis or fixed piece crop misses the causal comparison');
  assert.ok(result.resolutionAnimation.focus?.some(region => region.label === 'Measured marked cells'));
  assert.ok(result.resolutionAnimation.focus?.some(region => region.label === 'Line of reflection after the move'));
  const [left, top, right, bottom] = result.resolutionAnimation.bounds;
  for (const point of [(sample.facts as unknown as { display: ReflectionDisplayFacts }).display.selected?.point, (sample.facts as unknown as { display: ReflectionDisplayFacts }).display.projected?.point].filter(Boolean) as number[][])
    assert.ok(left <= point[0]! && point[0]! <= right && top <= point[1]! && point[1]! <= bottom);
});


for (const sample of returnCases.serializationCases) test(`native AR25 A${sample.sequence}: an ordinary orthogonal return is valid retained JSON without an explanation event`, async () => {
  const observe = (frame_rows: NativeRows, revision: number) => measureNativeObservation({ frame_rows,
    frame_hash: String(revision), level: sample.level, levels_completed: sample.level - 1,
    available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'], state: 'NOT_FINISHED' }, revision);
  const before = await observe(sample.first, sample.sequence), after = await observe(sample.second, sample.sequence + 1);
  const family = createSicReflectedPlacement();
  family.restore!({ state: null, transfer: null, orthogonal: { epoch: before.level_epoch,
    world: sample.facts.before, controls: sample.facts.controls, evidence: [], stopped: false, confirmed: [], selections: [] } });
  const proposal = await family.propose(before, sample.first, [], 20);
  assert.ok(proposal);
  assert.equal(proposal.actions[0]!.action_ref, 'ACTION2');
  const checked = await family.after!(proposal, 0, before, after, sample.first, sample.second);
  assert.equal(checked.matched, true);
  await family.record!(before, after, proposal.actions[0]!, sample.first, sample.second, proposal, 0, []);
  const saved = family.state!() as { orthogonal: { explanationReturn?: unknown } };
  assert.doesNotThrow(() => retainNativeJson(saved), 'the native persistence boundary must accept the whole family state');
  assert.equal(Object.hasOwn(saved.orthogonal, 'explanationReturn'), false);
});
