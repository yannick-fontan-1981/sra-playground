import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { measureNativeObservation, ObservedInputDomain } from '../src/logos-engine/v6-native-observer.ts';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { fieldRepairStep } from '../src/sic/choice-field-repair-step.ts';
import { createSicFieldRepair } from '../src/sic/field-repair.ts';

const palette = ['#ffffff', '#1E93FF', '#FFDC00', '#F93C31', '#FF851B'];
const ref = (n: number) => 'field-test:epoch:1:revision:' + n + ':frame:deadbeef';
const trial = (n: number, ink: number) => ({ address: n + ',2', expected: ink, actual: ink,
  hypotheses: ['observed_local_rewrite'], ref: ref(n) });
function sample() {
  return {
    facts: { point: [1, 0], before: 2, expected: 1, fits: 1, support: 1, sources: [{ point: [3, 0], value: 1 }],
      candidates: [{ point: [1, 0], support: 1 }, { point: [2, 0], support: 1 }],
      modelInputs: { policy: {}, fields: [{ size: [1, 1], values: [['0,0', 3], ['1,0', 2], ['2,0', 2], ['3,0', 1]] }] },
      priorRewrites: [trial(2, 3), trial(3, 3)], effectKnown: true, continuation: true, unchangedSources: true },
    snapshot: { ref: ref(4), command: { action_ref: 'ACTION6', data: { x: 1, y: 0 } },
      rows: [[2, 2, 2, 1]], earlier: [{ point: [0, 0], expected: 3, before: 2 }], palette, size: [1, 1] },
    evidence: [ref(4), ref(2), ref(3)],
  };
}
type Sample = ReturnType<typeof sample>;
function render({ facts, evidence, snapshot }: Sample) {
  const raw = fieldRepairStep(facts, evidence, snapshot);
  assert.ok(raw);
  const captured = captureChoiceRationale(raw, { observationRef: ref(5), sequence: 4, level: 1, stepIndex: 1 },
    { action: 4, observationRef: ref(5), matched: true, guard: 'current_repair_target_bound', reason: 'local_correspondence_restored' });
  assert.ok(captured?.expected);
  const why = resolutionSentence(choiceReasonClause(captured), palette, captured);
  const check = resolutionSentence(captured.expected, palette, captured);
  assert.ok(why && check);
  return { why, check, raw };
}
test('a prefix may predict red before a blue trial without treating the previous forecast as a new measurement', () => {
  const { why, check, raw } = render(sample());
  assert.equal(raw.facts.stepEffectKnown, false);
  assert.equal(raw.facts.effectKnown, true);
  assert.match(why, /action 4 supported the prediction.*predicted red at pixel \(1, 1\)/);
  assert.match(why, /unchanged cell at pixel \(4, 1\) is blue/);
  assert.match(why, /Before this repair plan, 2 clicks changed yellow cells to red/);
  assert.match(why, /This click tests/);
  assert.match(check, /pixel \(2, 1\) changes in place from yellow to blue and the rest of the pattern stays unchanged/);
});
test('two independent supporting returns including this color allow reuse despite a different initial target', () => {
  const s = sample();
  s.facts.priorRewrites = [trial(2, 1), trial(3, 1)];
  s.facts.effectKnown = false;
  const v = render(s);
  assert.equal(v.raw.facts.stepEffectKnown, true);
  assert.match(v.why, /Before this repair plan, 2 clicks changed yellow cells to blue.*Use the measured change/);
  assert.doesNotMatch(v.why, /This click tests/);
});
test('three intact sources can predict a color that previous clicks did not establish', () => {
  const s = sample();
  s.facts.priorRewrites[1] = trial(3, 4);
  s.snapshot.rows.push([1, 0, 1, 0]);
  s.facts.modelInputs.fields[0].values.push(['0,1', 1], ['2,1', 1]);
  s.facts.sources.push({ point: [0, 1], value: 1 }, { point: [2, 1], value: 1 });
  s.facts.support = 3;
  s.facts.candidates = [{ point: [1, 0], support: 3 }];
  const v = render(s);
  assert.match(v.why, /pixel \(4, 1\), pixel \(1, 2\), and pixel \(3, 2\) are blue/);
  assert.match(v.why, /Before this repair plan, 2 clicks produced no blue cells from yellow cells/);
  assert.doesNotMatch(v.why, /tied repairs/);
});
const changes: [string, (s: Sample) => void][] = [
  ['no supporting cell', s => { s.facts.sources = []; }],
  ['source rewritten by the prefix', s => {
    s.snapshot.earlier[0].point = [3, 0];
    s.snapshot.earlier[0].expected = 1;
    s.snapshot.rows[0][3] = 2;
    s.facts.effectKnown = false;
  }],
  ['source color no longer visible', s => { s.snapshot.rows[0][3] = 3; }],
  ['source absent from projection', s => { s.facts.modelInputs.fields[0].values.pop(); }],
  ['another tied cell comes first', s => { s.facts.candidates[1].point = [0, 0]; }],
  ['neighboring click', s => { s.snapshot.command.data.x = 2; }],
  ['missing proof', s => { s.evidence.pop(); }],
  ['later return', s => { s.facts.priorRewrites[0].ref = s.evidence[1] = ref(6); }],
  ['foreign return', s => { s.facts.priorRewrites[0].ref = s.evidence[1] = ref(2).replace('field-test','foreign'); }],
  ['same site twice', s => { s.facts.priorRewrites[1].address = s.facts.priorRewrites[0].address; }],
  ['contradicted rewrite', s => { s.facts.priorRewrites[0].actual = 4; }],
  ['indistinguishable color names', s => { s.snapshot.palette = [...palette]; s.snapshot.palette[1] = palette[2]; }],
];
for (const [name, alter] of changes) test('withhold the candidate on ' + name, () => {
  const s = sample();
  alter(s);
  assert.equal(fieldRepairStep(s.facts, s.evidence, s.snapshot), undefined);
});

const fixture = JSON.parse(await readFile(new URL('./fixtures/v6-field-reference.json', import.meta.url), 'utf8'));
for (const game of ['SYME', 'DNOI']) test('native first decision on the public ' + game + ' fixture', async () => {
  const packet = structuredClone(fixture.cases.find(c => c.game === game).initial.public);
  const obs = await measureNativeObservation(packet, 7, 'field-step-' + game);
  const proposal = await createSicFieldRepair(fixture.policy).propose(obs, packet.frame_rows, new ObservedInputDomain(4096).candidates(obs), 50);
  assert.ok(proposal);
  const source = proposal.steps[0].resolutionExplanation.choice;
  assert.deepEqual(source.facts.point, proposal.repair.point);
  assert.deepEqual(source.facts.click, [proposal.actions[0].data.x, proposal.actions[0].data.y]);
  assert.equal(source.facts.stepEffectKnown, false);
  const capture = captureChoiceRationale(source, { observationRef: obs.observation_ref, sequence: 6, level: packet.level, stepIndex: 0 });
  assert.ok(capture?.expected);
  assert.match(resolutionSentence(capture.clause, [], capture)!, /Column-then-row order ranks this cell first among \d+ tied repairs/);
  assert.ok(resolutionSentence(capture.expected, [], capture)?.includes('pixel (' + proposal.repair.point.map(v => v + 1).join(', ') + ')'));
});
test('the native gate rejects a changed source between two edits of a prepared prefix', async () => {
  const packet = structuredClone(fixture.cases.find(c => c.game === 'SYME').initial.public);
  const initial = await measureNativeObservation(packet, 7, 'prefix-source');
  const family = createSicFieldRepair(fixture.policy);
  const domain = new ObservedInputDomain(4096);
  const first = await family.propose(initial, packet.frame_rows, domain.candidates(initial), 50);
  assert.ok(first);
  family.restore({ level: initial.level_epoch, attempts: [], known: [
    { point: [1,1], before: first.repair.before, expected: first.repair.expected,
      ref: initial.observation_ref.replace(':revision:7:', ':revision:6:') },
  ] });
  const plan = await family.propose(initial, packet.frame_rows, domain.candidates(initial), 50);
  assert.ok(plan?.route?.[1] && plan.steps[1].resolutionExplanation.choice.expected);
  const [x,y] = plan.repair.point;
  const [w,h] = plan.repair.size;
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) packet.frame_rows[y + dy][x + dx] = plan.repair.expected;
  const current = await measureNativeObservation(packet, 8, 'prefix-source');
  assert.equal((await family.before(plan, 1, packet, current)).admitted, true);
  const [sx,sy] = plan.route[1].sources[0].point;
  packet.frame_rows[sy][sx] = plan.route[1].before;
  const altered = await measureNativeObservation(packet, 8, 'prefix-source');
  assert.equal((await family.before(plan, 1, packet, altered)).admitted, false);
});
test('mixed prior colors count only the matching target for this step', () => {
  const s = sample();
  s.facts.priorRewrites[1] = trial(3, 1);
  const { why, raw } = render(s);
  assert.match(why, /Before this repair plan, 1 of 2 clicks changed a yellow cell to blue/);
  assert.equal(raw.facts.stepEffectKnown, true);
  assert.deepEqual(raw.facts.effectSupportScope, { initialColor: 2, independentReturns: 2,
    matchingTargetReturns: 1, requiredIndependentReturns: 2 });
});
