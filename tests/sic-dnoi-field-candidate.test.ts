import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fieldRepairChoice } from '../src/sic/choice-spatial-rationales.ts';
import { createSicFieldRepair } from '../src/sic/field-repair.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { FieldRepairFacts } from '../src/sic/choice-spatial-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { measureNativeObservation, ObservedInputDomain } from '../src/logos-engine/v6-native-observer.ts';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/sic-dnoi-field-candidate-f.json', import.meta.url), 'utf8'));
// Public DNOI palette from the b209 native receipt; matches the retained F color names.
const palette: string[] = fixture.renderPalette;
const sample = (sequence: number) => fixture.samples.find((row: { sequence: number }) => row.sequence === sequence);
function rendered(sequence: number, mutate?: (facts: FieldRepairFacts) => void) {
  const row = sample(sequence), facts: FieldRepairFacts = structuredClone(row.facts);
  mutate?.(facts);
  const source = fieldRepairChoice(facts, row.knownCitedEvidence);
  const captured = captureChoiceRationale(source, { observationRef: row.decisionRef, sequence: row.sequence - 1, level: row.level, stepIndex: 0 });
  assert.ok(captured?.expected);
  return { source, captured, why: renderSentence(captured.clause, palette), check: renderSentence(captured.expected, palette) };
}

test('F A1 choice locates the current color, predicted color and actual source; Check is independent', () => {
  const row = rendered(1);
  assert.match(row.why, /^All 5 supported patterns predict red for the yellow cell at pixel \(24, 4\)\./);
  assert.match(row.why, /The unchanged cell at pixel \(36, 4\) shows red\./);
  assert.deepEqual(row.source.facts.candidates, [{point:[23,3],support:1},{point:[47,9],support:1}]);
  assert.match(row.why, /Column-then-row order ranks this cell first among 2 tied repairs\./);
  assert.match(row.why, /Check whether this click restores the correspondence in place\./);
  assert.match(row.check, /cell at pixel \(24, 4\) changes in place from yellow to red/);
  assert.match(row.check, /rest of the pattern stays unchanged/);
  assert.equal(row.source.facts.effectSupportScope.independentReturns, 0);
});

test('F A12 keeps the already observed rewrite separate from generalized reuse and excludes edited sources', () => {
  const row = rendered(12);
  assert.match(row.why, /^All 4 supported patterns predict orange for the yellow cell at pixel \(45, 23\)/);
  assert.match(row.why, /15 orange matching cells include the unchanged cells at pixel \(9, 11\) and pixel \(9, 23\)/);
  assert.match(row.why, /1 earlier click changed a yellow cell in place/);
  assert.equal(row.source.facts.unchangedSources, true);
  assert.equal(row.source.facts.continuation, true);
  assert.equal(row.source.facts.effectKnown, false);
  assert.deepEqual(row.source.facts.effectSupportScope, {initialColor:11,independentReturns:1,matchingTargetReturns:1,requiredIndependentReturns:2});
  const sources = row.source.facts.sources as FieldRepairFacts['sources'];
  const rewrites = row.source.facts.priorRewrites as FieldRepairFacts['priorRewrites'];
  assert.ok(sources.every(s=>s.value===12 && !rewrites.some(r=>r.address===s.point.join(','))));
  assert.match(row.why, /Check whether this click restores the correspondence in place/);
  assert.doesNotMatch(rendered(12, f=>{f.unchangedSources=false;}).why, /include the unchanged cells/);
  assert.doesNotMatch(row.why, /Use the observed cell rewrite/);
  assert.match(row.check, /yellow to orange/);
});

test('F A59 mixed target colors support a shared initial color, without claiming four cyan returns', () => {
  const row = rendered(59);
  assert.match(row.why, /4 independent returns supported.*from blue/);
  assert.match(row.why, /2 of 4 independent returns showed cyan/);
  assert.doesNotMatch(row.why, /all 4.*cyan/);
  assert.match(row.check, /blue to cyan/);
  assert.deepEqual(row.source.facts.effectSupportScope, { initialColor: 9, independentReturns: 4,
    matchingTargetReturns: 2, requiredIndependentReturns: 2 });
});

test('F L6 entry A48 remains a new local test with no returned support', () => {
  const row = rendered(48);
  assert.equal(row.source.criterion, 'field-repair.model-consensus-and-independent-rewrite.v1');
  assert.doesNotMatch(row.why, /independent returns supported|Use the observed cell rewrite/);
  assert.match(row.check, /red to cyan/);
});

test('a mismatching source color is not presented as a supporting red source', () => {
  const row = rendered(1, facts => { (facts.sources as { point: number[]; value: number }[])[0]!.value = 9; });
  assert.doesNotMatch(row.why, /pixel \(36, 4\).*red/);
  assert.match(row.check, /yellow to red/);
});

test('the choice freezes facts and rejects later evidence', () => {
  const row = sample(1), facts: FieldRepairFacts = structuredClone(row.facts);
  const source = fieldRepairChoice(facts, row.knownCitedEvidence);
  (facts.point as number[])[0] = 60;
  assert.deepEqual(source.facts.point, [23, 3]);
  assert.equal(captureChoiceRationale({ ...source, evidence: [row.decisionRef.replace(':revision:1:', ':revision:2:')] },
    { observationRef: row.decisionRef, sequence: 0, level: 1, stepIndex: 0 }), undefined);
});

test('the shared producer emits an independent Check and retains the native color/site scope of effect support', async () => {
  const source = JSON.parse(readFileSync(new URL('./fixtures/v6-field-reference.json', import.meta.url), 'utf8'));
  const packet = source.cases.find((row: { game: string }) => row.game === 'DNOI').initial.public;
  const observation = await measureNativeObservation(packet, 7, 'dnoi-common-candidate-scope');
  const family = createSicFieldRepair(source.policy), domain = new ObservedInputDomain(4096);
  const inputs = domain.candidates(observation), original = await family.propose(observation, packet.frame_rows, inputs, 16);
  assert.ok(original);
  assert.equal(original.steps![0]!.resolutionExplanation!.choice!.criterion, 'field-repair.model-consensus-and-independent-rewrite.v1');
  assert.ok(original.steps![0]!.resolutionExplanation!.choice!.expected);
  const initial = original.repair.before, expected = original.repair.expected;
  const ref = (revision: number) => observation.observation_ref.replace(':revision:7:', ':revision:' + revision + ':');
  const first = { point: [1, 1], before: initial, expected, ref: ref(5) };
  const other = { point: [2, 1], before: initial, expected: expected + 1, ref: ref(6) };
  const cases = [
    { known: [first, other], expected: true, why: 'same initial color and two distinct sites, one matching target' },
    { known: [first, { ...other, before: initial + 1 }], expected: false, why: 'a different initial color is outside this evidence class' },
    { known: [first, { ...other, point: first.point }], expected: false, why: 'the second return repeats the same site' },
    { known: [first, { ...other, ref: first.ref }], expected: false, why: 'the second site repeats the same return reference' },
    { known: [{ ...first, expected: expected + 1 }, other], expected: false, why: 'no retained return has the current expected color' },
  ];
  for (const item of cases) {
    family.restore({ level: observation.level_epoch, attempts: [], known: item.known });
    const proposal = await family.propose(observation, packet.frame_rows, inputs, 16);
    assert.ok(proposal);
    assert.deepEqual(proposal.actions[0], original.actions[0], item.why);
    assert.equal(proposal.steps![0]!.resolutionExplanation!.choice!.facts.effectKnown, item.expected, item.why);
  }
});
