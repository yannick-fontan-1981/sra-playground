import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { cavityAccessChoice, type CavityAccessChoiceFacts } from '../src/sic/choice-motion-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { NativeBox } from '../src/logos-engine/v6-native-types.ts';

const corpus = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/candidate-f-sampled-quality-corpus.json.gz', import.meta.url))).toString());
const prior = corpus.games.find((game: { code: string }) => game.code === 'DC22').samples.find((row: { sequence: number }) => row.sequence === 389);
const evidence: string[] = prior.knownCitedEvidence;
const capturedAt = { observationRef: prior.decisionRef, sequence: prior.sequence, level: prior.level, stepIndex: 0 };
// Geometry below exercises the new language inputs. It is a unit fixture,
// never retroactively attributed to the F receipt (which did not retain boxes).
const comparison = (): CavityAccessChoiceFacts => ({ ...structuredClone(prior.facts), command: 'ACTION3', tracked: null,
  openings: Array.from({ length: 14 }, (_, i): NativeBox => [40, 6 + 4 * i, 40, 6 + 4 * i]), replayFrame: null });
const render = (facts: CavityAccessChoiceFacts) => {
  const draft = cavityAccessChoice(facts, evidence), captured = captureChoiceRationale(draft, capturedAt);
  assert.ok(captured, 'the captured premise must be valid before execution');
  const rebuilt = cavityAccessChoice(captured.facts as unknown as CavityAccessChoiceFacts, captured.evidence);
  assert.deepEqual(rebuilt, draft, 'the family reuses its captured frontier comparison, not a saved English string');
  return { draft, why: renderSentence(draft.clause), check: draft.expected && renderSentence(draft.expected) };
};

test('candidate openings keep their uncertain mechanical role and identify places to inspect', () => {
  const { why, check } = render(comparison());
  assert.match(why, /14 candidate openings/);
  assert.match(why, /pixel \(41, 7\).*pixel \(41, 11\).*pixel \(41, 15\)/);
  assert.match(why, /role of these openings remains unknown/);
  assert.match(why, /Left tests the entry of a matching piece/);
  assert.match(why, /Left may identify the controlled piece/);
  assert.doesNotMatch(why, /the controlled piece moves|destination|the tracked piece/);
  assert.match(check!, /crosses through.*stops in.*stays outside/);
  const moved = comparison(); moved.openings = [[4, 8, 6, 10]]; moved.slots = 1;
  const alternative = render(moved);
  assert.match(alternative.why, /1 candidate opening.*pixel \(6, 10\)/);
  assert.match(alternative.check!, /candidate opening at pixel \(6, 10\)/);
  assert.doesNotMatch(alternative.why, /14 candidate/);
});

test('a replay command prepares the retained probe instead of claiming to test the opening immediately', () => {
  const facts = comparison(); facts.command = 'ACTION4'; facts.frontier!.depth = 2; facts.replayFrame = 'known-frame';
  const { why, check } = render(facts);
  assert.match(why, /Right repeats the observed transition to prepare the test of Left/);
  assert.match(why, /test of Left requires 2 observed steps/);
  assert.doesNotMatch(why, /Right tests the entry/);
  assert.match(check!, /Check whether Right repeats the known arrangement/);
  assert.doesNotMatch(check!, /stops in.*opening/);
});

test('frontier counts and named control stay bound to the actual comparison', () => {
  const facts = comparison();
  facts.frontier!.comparison = { ...facts.frontier!.comparison, criterion: 'fewer_returns', witnessedReturns: 1, alternativeReturns: 3 };
  const { why } = render(facts);
  assert.match(why, /Left ranks first before Right because 1 test is less than 3 tests/);
  assert.doesNotMatch(why, /have no recorded test/);
  const sourceFrontier = inputChoiceRationale(facts.frontier!.comparison, 0, null, undefined, evidence);
  assert.deepEqual(cavityAccessChoice(facts, evidence, sourceFrontier), cavityAccessChoice(facts, evidence));
});

test('measured and timed stops preserve their different coordinate contracts', () => {
  const base: CavityAccessChoiceFacts = { ...comparison(), slots: 0, frontier: undefined, revised: false,
    openings: [[8, 22, 10, 24]], tracked: { box: [1, 2, 3, 4], ink: 2 }, command: 'ACTION4', distance: 3 };
  const measured = render({ ...base, strategy: 'follow_measured_slide', geometry: { open_cavity_predicted_first_stop: [22, 8] } });
  const timed = render({ ...base, strategy: 'follow_timed_slide', temporal: { stop: [8, 22], distance: 3, action: 'ACTION4' } });
  assert.match(measured.why, /measured direction and the observed surface support.*projected route/);
  assert.match(timed.why, /2 compatible hypotheses agree on the projected stop at pixel \(10, 24\)/);
  for (const rendered of [measured, timed]) {
    assert.match(rendered.why, /3 remaining commands/);
    assert.match(rendered.check!, /tracked piece at pixel \(3, 4\) stops at pixel \(10, 24\)/);
    assert.doesNotMatch(rendered.check!, /pixel \(23, 9\)/);
  }
  assert.match(timed.check!, /next position of the obstacle/);
  assert.doesNotMatch(measured.check!, /next position of the obstacle/);
});

test('an unresolved control measures identity and resting position without manufacturing a controlled piece', () => {
  const facts: CavityAccessChoiceFacts = { ...comparison(), strategy: 'learn_slide_control', command: 'ACTION2', slots: 0,
    openings: [], frontier: undefined, priorTests: 2, firstTests: 0, unmeasured: 2 };
  const { why, check } = render(facts);
  assert.match(why, /2 earlier tests did not establish the slide of Down/);
  assert.match(why, /identify the controlled piece and the stop/);
  assert.match(check!, /matching pieces and the resting positions between the current board and the next return/);
  assert.doesNotMatch(why, /the controlled piece moves/);
  const phase = render({ ...facts, strategy: 'compare_direction_after_motion', priorTests: 0 });
  assert.match(phase.why, /Down measures the stop.*after the movement of the obstacle/);
  assert.doesNotMatch(phase.why, /tests the entry.*candidate opening/);
});

test('area centres and tied probes leave entry hypothetical after a repeated arrangement', () => {
  const facts = comparison();
  facts.slots = 2;
  facts.openings = [[8, 0, 10, 2], [1, 3, 5, 7]];
  const { why } = render(facts);
  assert.match(why, /2 possible openings.*pixel \(10, 2\).*pixel \(4, 6\).*repeated the known arrangement/);
  assert.match(why, /Left and Right have no recorded test.*ranks Left first.*Check whether Left moves a matching piece into a candidate opening/);
  facts.frontier!.comparison = { ...facts.frontier!.comparison, otherInputs: 3 };
  assert.doesNotMatch(render(facts).why, /2 possible openings/);
});

test('two pairs of matching sides may nominate the same visible opening', () => {
  const facts = comparison();
  facts.slots = 3;
  facts.openings = [[8, 0, 10, 2], [8, 0, 10, 2], [1, 3, 5, 7]];
  const { why } = render(facts);
  assert.match(why, /2 possible openings.*pixel \(10, 2\) and pixel \(4, 6\)/);
  assert.match(why, /matching borders do not establish a passage/i);
  assert.equal(facts.openings.length, 3);
});
