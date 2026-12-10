import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldChoiceRationale, type FieldChoiceFacts } from '../src/sic/choice-field-rationale.ts';
import { captureChoiceRationale, choiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { action, count, isReasoningClause, noun, renderSentence } from '../src/sic/reasoning-english.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import type { NativeResolution } from '../src/sic/native-resolution.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

const ref = (n: number, session = 'field') => `${session}:epoch:1:revision:${n}:frame:0123456789abcdef`;
const at = { observationRef: ref(4), sequence: 3, level: 1, stepIndex: 0 };
const palette = ['#000000', '#0000ff', '#ff0000', '#ff8000'];
const facts: FieldChoiceFacts = { box: [10, 12, 15, 17], actual: 1, expected: null, intermediate: false,
  sourcePoints: [[3, 3], [3, 11]], allowed: [2], excludesActual: false, samples: [],
  alternatives: [{ address: '18,12', sources: 1 }], evidence: [ref(4)] };
const render = (value: FieldChoiceFacts) => renderSentence(fieldChoiceRationale(value).clause, palette);

test('field choice distinguishes an unknown effect, replication and a reusable successor', () => {
  const one = { address: '0,0', from: 1, to: 2, ref: ref(2) };
  const two = { address: '8,0', from: 1, to: 2, ref: ref(3) };
  const unknown = fieldChoiceRationale(facts);
  const replication = fieldChoiceRationale({ ...facts, samples: [one], evidence: [ref(4), ref(2)] });
  const reused = fieldChoiceRationale({ ...facts, expected: 2, samples: [one, two], evidence: [ref(4), ref(2), ref(3)] });
  assert.equal(unknown.criterion, 'field.measure_unknown_cell_effect');
  assert.equal(replication.criterion, 'field.replicate_single_cell_effect');
  assert.equal(reused.criterion, 'field.reuse_observed_cell_rewrite');
  assert.match(renderSentence(unknown.clause, palette), /effect of this click is unknown.*identify the next color/);
  assert.match(renderSentence(replication.clause, palette), /earlier click changed a blue cell to red.*same change at 2 distinct cells/);
  assert.match(renderSentence(reused.clause, palette), /Clicks at 2 distinct cells changed blue cells to red.*satisfy 2 requirements/);
  assert.ok([unknown, replication, reused].every(choice => isReasoningClause(choice.clause)));
});

test('the actual selector ordering changes the reason when evidence counts cease to break the tie', () => {
  const unequal = render(facts);
  const tied = render({ ...facts, alternatives: [{ address: '18,12', sources: 2 }] });
  assert.match(unequal, /because 2 patterns give requirements for this cell, while 1 pattern gives requirements for the next candidate/);
  assert.doesNotMatch(unequal, /examples exceed|conflicting requirements|unmatched requirements/);
  assert.match(tied, /leftmost cell first.*uppermost row resolves/);
  assert.doesNotMatch(unequal, /leftmost cell first.*uppermost row resolves/);
  assert.notEqual(unequal, tied);
});

test('a known intermediate color requires another rewrite instead of asserting a match', () => {
  const samples = [{ address: '0,0', from: 1, to: 3, ref: ref(2) }, { address: '8,0', from: 1, to: 3, ref: ref(3) }];
  const intermediate = fieldChoiceRationale({ ...facts, expected: 3, intermediate: true, samples, evidence: [ref(2), ref(3), ref(4)] });
  const direct = fieldChoiceRationale({ ...facts, expected: 3, allowed: [3], samples, evidence: [ref(2), ref(3), ref(4)] });
  assert.equal(intermediate.criterion, 'field.known_intermediate_rewrite');
  assert.match(renderSentence(intermediate.clause, palette), /next change is unknown/);
  assert.doesNotMatch(renderSentence(intermediate.clause, palette), /uses the confirmed change to satisfy/);
  assert.match(renderSentence(direct.clause, palette), /uses the confirmed change to satisfy/);
});
test('an intermediate successor distinguishes a fully measured route from an unknown next effect',()=>{
  const shared={...facts,expected:3,intermediate:true,samples:[{address:'0,0',from:1,to:3},{address:'8,0',from:1,to:3}]};
  const open=render({...shared,successorPath:{values:[1,3],reachesAllowed:false}});
  const complete=render({...shared,successorPath:{values:[1,3,2],reachesAllowed:true}});
  assert.match(open,/This click should change the selected cell to orange.*next change is unknown/);
  assert.match(open,/SIC can test the next click to find the allowed color/);
  assert.match(complete,/measured sequence with 2 cell rewrites can reach red/);
  assert.doesNotMatch(complete,/next change is unknown/);
  assert.notEqual(open,complete);
});

test('group repair remains a probe until the measured effect is reusable', () => {
  const binary = { marked: true, effect: 'marked', changes: [{ from: 1, to: 2 }, { from: 2, to: 1 }],
    constraintCount: 9, mismatchesBefore: 5, mismatchesAfter: 3, selectedControls: ['1,1', '2,2'], omittedControlMismatches: 2,
    comparison: { freeDimensions: 1, assignmentsCompared: 2, selectedClicks: 2, comparedClickCounts: [2, 4] } };
  const unmeasured = fieldChoiceRationale({ ...facts, binary });
  const measured = fieldChoiceRationale({ ...facts, binary, expected: 2 });
  assert.equal(unmeasured.criterion, 'field.group_effect_probe');
  assert.equal(measured.criterion, 'field.group_repair');
  assert.match(renderSentence(unmeasured.clause, palette), /effect of this click is unknown/);
  assert.match(renderSentence(unmeasured.clause, palette), /verify the predicted change of 2 cells/);
  assert.match(renderSentence(measured.clause, palette), /This click should reduce the mismatches from 5 cells to 3 cells/);
  assert.match(renderSentence(measured.clause, palette), /This click belongs to the earlier repair plan of 2 clicks, and this plan can satisfy all 9 requirements/);
  assert.match(renderSentence(measured.clause, palette), /2 cells would remain unmatched without this click/);
  assert.match(renderSentence(measured.clause, palette), /uses the fewest clicks among 2 compared combinations/);
  assert.notEqual(renderSentence(unmeasured.clause), renderSentence(measured.clause));
  const preparatory = render({ ...facts, binary: { ...binary, mismatchesBefore: 3, mismatchesAfter: 5 }, expected: 2 });
  assert.match(preparatory, /should increase the mismatches temporarily from 3 cells to 5 cells/);
  assert.doesNotMatch(preparatory, /should reduce/);
  const only = render({ ...facts, binary: { ...binary,
    comparison: { ...binary.comparison, freeDimensions: 0, assignmentsCompared: 1, comparedClickCounts: [2] } }, expected: 2 });
  assert.doesNotMatch(only, /ranks first/);
});

test('an emitted certificate is explicit JSON and rejects a non-finite measurement without breaking the native ledger', () => {
  const choice = fieldChoiceRationale(facts);
  assert.deepEqual(choice, JSON.parse(JSON.stringify(choice)));
  const invalid = choiceRationale('fixture', action('show', { subject: count('candidate', 2) }),
    { candidates: Infinity }, [ref(4)]);
  assert.equal(invalid.invalid, 'non_finite_argument');
  assert.deepEqual(invalid, JSON.parse(JSON.stringify(invalid)));
  assert.equal(captureChoiceRationale(invalid, at), undefined);
});

test('only earlier same-session observations can support the choice', () => {
  const good = fieldChoiceRationale(facts);
  assert.ok(captureChoiceRationale(good, at));
  assert.equal(captureChoiceRationale({ ...good, evidence: [ref(5)] }, at), undefined);
  assert.equal(captureChoiceRationale({ ...good, evidence: [ref(3, 'foreign')] }, at), undefined);
  assert.equal(captureChoiceRationale({ ...good, clause: { kind: 'sentences', clauses: [] } }, at), undefined);
  assert.equal(captureChoiceRationale({ ...good, clause: { kind: 'action', verb: 'invented' } }, at), undefined);
});

test('the current return cannot rewrite the pre-command reason', () => {
  const choice = captureChoiceRationale(fieldChoiceRationale(facts), at)!;
  const plan = { resolutionEvidence: { choice, observations: [], alternatives: [] } } as unknown as NativeResolution;
  const receipt: DirectionalReturn = { sessionId: 'field', sequence: 4, command: 6, clickPosition: [13, 15], fromLevel: 1, toLevel: 1,
    changes: { totalPixels: 6, regionCount: 1, samples: [] }, translation: null, stationary: null,
    nativeCheck: { family: 'sic_reconcile_observed_fields', matched: true, reason: 'local_rewrite', observationRef: ref(5) } };
  const accepted = projectResolutionReasoning(receipt, plan, false)!;
  const refuted = projectResolutionReasoning({ ...receipt, changes: { totalPixels: 0, regionCount: 0, samples: [] },
    nativeCheck: { ...receipt.nativeCheck!, matched: false, reason: 'cell_or_example_changed' } }, plan, false)!;
  assert.deepEqual(accepted.why, refuted.why);
  assert.notDeepEqual(accepted.finding, refuted.finding);
});

test('continuation cites the already observed return and rejects a contradicted premise', () => {
  const prior = { action: 3, observationRef: ref(4), matched: true, reason: 'cell_and_surroundings_match', guard: 'current_cell_and_example_bound' };
  const choice = captureChoiceRationale(fieldChoiceRationale(facts), { ...at, stepIndex: 1 }, prior)!;
  assert.match(renderSentence(choiceReasonClause(choice), palette), /^The return of action 3 supported the prediction\./);
  assert.equal(captureChoiceRationale(fieldChoiceRationale(facts), { ...at, stepIndex: 1 }, { ...prior, matched: false }), undefined);
  assert.equal(captureChoiceRationale(fieldChoiceRationale(facts), { ...at, stepIndex: 1 }, { ...prior, observationRef: ref(5) }), undefined);
});
