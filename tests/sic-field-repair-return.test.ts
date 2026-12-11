import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { fieldRepairStep } from '../src/sic/choice-field-repair-step.ts';
import { fieldRepairReturn } from '../src/sic/field-repair-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';

function packet(action: number) {
  const path = '../docs/diagnostics/sic-clarity-lot-3/evidence-e88dfd/SYME/action-' + action + '.json.gz';
  return JSON.parse(gunzipSync(readFileSync(new URL(path, import.meta.url))).toString());
}
function example(action: number) {
  const p = packet(action);
  const { capturedAt, continuation, facts, evidence, receipt, proposal, palette, completed } = p;
  const { stepIndex } = capturedAt;
  const start = stepIndex ? packet(action - stepIndex) : p;
  // A later confirmed step is never available at the time of the original choice.
  assert.equal(start.decisionRef, proposal.binding.observation_ref);
  const earlier = (proposal.route ?? []).slice(0, stepIndex).map(({point,before,expected}) => ({point,before,expected}));
  const raw = fieldRepairStep(facts, evidence, { ref: start.decisionRef, rows: start.before.frame,
    command: proposal.actions[stepIndex], size: facts.modelInputs.fields[0].size, palette, earlier });
  const choice = captureChoiceRationale(raw, capturedAt, continuation);
  assert.ok(choice?.expected);
  const boards = { before: p.before.frame, after: p.after.frame, frames: p.after.frames };
  const show = (clause: any) => resolutionSentence(clause, palette, choice);
  const plan: any = { family: receipt.nativeCheck.family, resolutionEvidence: { choice } };
  const reasoning = projectResolutionReasoning(receipt, plan, completed, boards)!;
  const finding = show(reasoning.finding);
  assert.ok(reasoning.findingCoversObservation && finding);
  return { receipt, choice, boards, show, finding, why: show(reasoning.why)!, check: show(reasoning.expected)! };
}

test('previous public returns locate the cell in the displayed coordinates and report the whole recoloring', () => {
  for (const n of [1,2,3,4,5,22,23,24,25,26,27,28,30,31,32,70,71,72,77,78]) {
    const { why, check, finding, choice } = example(n);
    const location = 'pixel (' + choice.facts.point.map(v => v + 1).join(', ') + ')';
    assert.ok(why.includes(location) && check.includes(location) && finding.includes(location));
    assert.match(check, /changes in place from .* to .* and the rest of the pattern stays unchanged/);
    assert.match(finding, /Frame 2 .*the cell at pixel .*changed from .* to .*\. The rest of the pattern stayed unchanged/);
    if (n !== 78) assert.match(finding, /3 pixels changed outside the pattern/);
    else assert.match(finding, /from green to blue.*completed level 6/);
    assert.doesNotMatch(why, /agree the |differs the |the equal support/);
  }
});

test('a prefix does not transfer the initial certainty to a new output color', () => {
  for (const [n, root, step] of [[26,false,true],[27,false,false],[31,true,false],[71,true,false],[78,false,false]] as const) {
    const { choice, why } = example(n);
    assert.equal(choice.facts.effectKnown, root);
    assert.equal(choice.facts.stepEffectKnown, step);
    assert.equal(why.includes('This click tests'), !step);
  }
  for (const n of [27, 31, 71]) assert.match(example(n).why, /Before this repair plan,/);
  assert.doesNotMatch(example(1).why, /Before this repair plan,/);
  assert.match(example(27).why, /unchanged cell at pixel \(45, 27\) is blue.*yellow cell at pixel \(17, 31\)/);
  assert.match(example(78).why, /3 retained models predict blue.*6 earlier clicks produced no blue/);
});

test('counterexamples distinguish a change within the field, a partial fill and a peripheral change', () => {
  const { receipt, choice, boards, show } = example(1);
  const project = () => fieldRepairReturn(receipt, choice, false, boards);
  boards.after[0][0] ^= 1;
  assert.match(show(project())!, /4 pixels changed outside the pattern/);
  boards.after[3][5] ^= 1;
  assert.equal(project(), undefined);
  boards.after[3][5] ^= 1;
  boards.after[33][5] ^= 1;
  assert.equal(project(), undefined);
});

test('a completion, a later scene, a neighboring click or another return cannot certify the prediction', () => {
  const { receipt, choice, boards } = example(78);
  const project = (frames = boards.frames) => fieldRepairReturn(receipt, choice, true, { ...boards, frames });
  assert.equal(project([]), undefined);
  assert.equal(project([boards.frames[0]]), undefined);
  assert.equal(project([boards.before.map(row => row.map(ink => ink ^ 1)), boards.frames[1]]), undefined);
  receipt.clickPosition[0]++;
  assert.equal(project(), undefined);
  receipt.clickPosition[0]--;
  receipt.nativeCheck.observationRef = choice.capturedAt.observationRef;
  assert.equal(project(), undefined);
});
