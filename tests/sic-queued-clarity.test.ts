import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { queuedGroupChoice, type QueuedGroupDisplay, type QueuedGroupFacts } from '../src/sic/choice-queued-group-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicQueuedPlacement } from '../src/sic/queued-placement.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
const current = 'queue-review:epoch:1:revision:8:frame:abc008';
const earlier = 'queue-review:epoch:1:revision:7:frame:abc007';
const evidence = [current, earlier];
const at = { observationRef: current, sequence: 7, level: 1, stepIndex: 0 };
const palette = ['#000000', '#FF0000', '#00FF00'];
const f: QueuedGroupFacts = { phase: 'prepare', control: 'translate', ambiguity: 0, eligibleProbes: 0,
  measured: true, rules: 2, clearingRules: 2, rank: [8, 16, -3], alternativeRank: [5, 10, -2],
  horizon: { projected: 8, groups: 2 }, currentColumn: 3, nextColumn: 2, placementColumn: 1,
  beforeValues: [1, 2, 1], afterValues: [1, 2, 1] };
const d: QueuedGroupDisplay = { input: 'ACTION3', rows: [0, 1, 2], continued: false,
  selectedStart: 'ACTION3', selectedCommands: 3, alternativeStart: 'ACTION4', alternativeCommands: 2,
  lookedAheadGroups: 2, immediateClears: [], landing: [] };
function render(facts = f, display = d) {
  const original = queuedGroupChoice(facts, display, evidence), captured = captureChoiceRationale(original, at);
  assert.ok(captured); assert.ok(captured.expected);
  return { original, captured, why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
}

test('the initial queue experiment identifies its input, group and column before any effect is known', () => {
  const row = render({ ...f, phase: 'probe', control: null, rank: [], alternativeRank: null, horizon: null,
    eligibleProbes: 5, measured: false, nextColumn: null, afterValues: null }, { ...d, input: 'ACTION1' });
  assert.match(row.why, /Up ranks first among 5 unmeasured controls/);
  assert.match(row.why, /group of 3 cells at row 1, column 4/);
  assert.match(row.check, /column at row 1, column 4/);
  assert.match(row.check, /order of the group/);
  assert.match(row.check, /settled cells after Up/);
  assert.doesNotMatch(row.check, /reach|clear/);
  assert.doesNotMatch(row.why, /selected placement/);
  assert.notEqual(row.original.criterion, 'queued-placement.robust-clears-and-probe-order.v1');
});

test('an ambiguous reordering stays a test rather than an invented unique order', () => {
  const row = render({ ...f, phase: 'probe', control: 'reorder', ambiguity: 2, eligibleProbes: 1,
    measured: false, rank: [], alternativeRank: null, nextColumn: null, afterValues: null });
  assert.match(row.why, /2 different orders fit the earlier returns/);
  assert.match(row.why, /distinguish the compatible orders/);
  assert.doesNotMatch(row.check, /is red|is green/);
});

test('a translation prepares the future column while Check only promises this step and fixed settled cells', () => {
  const row = render();
  assert.match(row.why, /Left moves the group of 3 cells at row 1, column 4 to the column at row 1, column 3/);
  assert.match(row.why, /selected placement in the column at row 1, column 2/);
  assert.match(row.why, /lowest forecast.*removal of 8 cells over 2 visible groups/);
  assert.match(row.why, /competing plan with Right.*removal of 5 cells/);
  assert.match(row.check, /column at row 1, column 3/);
  assert.match(row.check, /order.*stays unchanged/);
  assert.match(row.check, /settled cells stay in place/);
  assert.doesNotMatch(row.check, /row 1, column 2|clear|landing/);
});

test('a reordering Check identifies each color position and retains the settled field', () => {
  const row = render({ ...f, control: 'reorder', nextColumn: 3, afterValues: [2, 1, 1] }, { ...d, input: 'ACTION1' });
  assert.match(row.check, /cell at row 1, column 4 is green/);
  assert.match(row.check, /cell at row 2, column 4 is red/);
  assert.match(row.check, /cell at row 3, column 4 is red/);
  assert.match(row.check, /settled cells stay in place/);
  assert.doesNotMatch(row.check, /landing/);
});

test('a receipt Check separates the observed landing animation from later clear forecasts', () => {
  const row = render({ ...f, phase: 'receive', control: 'receive', currentColumn: 1, nextColumn: null,
    placementColumn: 1, afterValues: null, horizon: { projected: 8, groups: 1 } },
  { ...d, input: 'ACTION2', continued: true, immediateClears: [8],
    landing: [{ cell: [1, 9], color: 1 }, { cell: [1, 10], color: 2 }, { cell: [1, 11], color: 1 }] });
  assert.match(row.why, /Down continues the selected placement/);
  assert.match(row.check, /landing at row 10, column 2 during the animation/);
  assert.match(row.check, /cell at row 11, column 2 is green before the clear/);
  assert.match(row.check, /8 occupied cells should clear/);
  assert.doesNotMatch(row.check, /settled cells stay in place/);
  assert.doesNotMatch(row.why, /competing plan/);
});

test('a command-count tie break names the competing start and uses actual command counts', () => {
  const row = render({ ...f, alternativeRank: [8, 16, -5] }, { ...d, alternativeCommands: 5 });
  assert.match(row.why, /forecasts tie/);
  assert.match(row.why, /selected placement.*requires 3 commands/);
  assert.match(row.why, /competing plan with Right requires 5 commands/);
});

test('a mean forecast is not mislabeled as a sum or exposed as an unexplained cell score', () => {
  const row = render({ ...f, horizon: null, rank: [8, 8.5, -3], alternativeRank: [8, 8.25, -3] });
  assert.deepEqual(row.original.facts.grammarDependency, ['average_of_forecasts']);
  assert.doesNotMatch(row.why, /8\.5|8\.25|sum/);
});

test('later caller changes cannot rewrite captured queue colors and future evidence is refused', () => {
  const facts = structuredClone(f), display = structuredClone(d), value = queuedGroupChoice(facts, display, evidence);
  (facts.beforeValues as number[])[0] = 9;
  (display.rows as number[])[0] = 9;
  assert.equal((value.facts.beforeValues as number[])[0], 1);
  assert.equal((value.facts.display as unknown as QueuedGroupDisplay).rows[0], 0);
  const future = 'queue-review:epoch:1:revision:9:frame:abc009';
  assert.equal(captureChoiceRationale({ ...value, evidence: [future] }, at), undefined);
});

test('native first public queue frame produces a named experiment and an independent Check', async () => {
  const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-queued-control-transfer-public.json.gz', import.meta.url))).toString());
  const source = fixture.calibration[0].before, frame = source.frame;
  const available = source.availableActionIds.map((n: number) => 'ACTION' + n);
  const observation = await measureNativeObservation({ frame_rows: frame, frame_hash: 'abcd01', level: source.level,
    levels_completed: source.levelsCompleted, state: source.state, available_action_refs: available }, 1);
  const family = createSicQueuedPlacement();
  const proposal = await family.propose(observation, frame, available.map((action_ref: string) => ({ action_ref, data: {} })), 16);
  assert.ok(proposal);
  assert.equal(proposal.actions[0]?.action_ref, 'ACTION1');
  const raw = (proposal.steps![0]!.resolutionExplanation as { choice: ReturnType<typeof queuedGroupChoice> }).choice;
  const captured = captureChoiceRationale(raw, { observationRef: observation.observation_ref, sequence: 0, level: 1, stepIndex: 0 });
  assert.ok(captured?.expected);
  assert.match(renderSentence(captured.clause), /group of 3 cells at row 1, column 4/);
  assert.match(renderSentence(captured.expected), /settled cells after Up/);
});
