import test from 'node:test';
import assert from 'node:assert/strict';
import { comparisonFinding } from '../src/sic/comparison-finding.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';
import type { CapturedChoiceRationale } from '../src/sic/choice-rationale.ts';
import type { Experiment } from '../src/sic/preparation-experiments.ts';

const beforeRef = 'run:epoch:1:revision:3:frame:aaa', afterRef = 'run:epoch:1:revision:4:frame:bbb';
const capturedAt = { observationRef:beforeRef, sequence:2, level:1 };
test('the paired trial is compared only after the bound supported return', () => {
  const experiment = { a:'ACTION1', b:'ACTION2', phase:'control', refs:[], rule:'probe' } as unknown as Experiment;
  const why = preparedChoiceRationale(experiment, 0, [beforeRef])!;
  assert.match(renderSentence(why.clause), /Down without Up.*Up changes the effect of Down/);
  assert.match(renderSentence(why.expected!), /Use Down without Up to check whether a piece moves or a mark changes/);
  const choice = { ...why, capturedAt } as CapturedChoiceRationale;
  const data = { schema:'sic.preparation-contrast.v1', outcome:'differential', beforeRef, afterRef, preparation:experiment.a, probe:experiment.b };
  const read = (facts: typeof data) => comparisonFinding({ command:2, sequence:3, fromLevel:1, toLevel:1,
    nativeCheck:{ observationRef:afterRef, family:'sic_test_prepared_effects', experimentVerdict:'supported',
      observationFacts:facts } } as unknown as DirectionalReturn, choice, false);
  assert.match(renderSentence(read(data)!), /Down differed.*Down after Up/);
  assert.equal(read({ ...data, preparation:'ACTION3' }), undefined);
  assert.equal(read({ ...data, afterRef:beforeRef }), undefined);
});

test('changed openings are located on the settled board and entry remains unconfirmed', () => {
  const choice = { criterion:'cavity-access.measured-stop-or-contrasting-control.v1', capturedAt,
    facts:{ command:'ACTION1', strategy:'compare_access_to_slot', slots:2, openings:[[0,0,0,0],[2,0,2,0]] } } as unknown as CapturedChoiceRationale;
  const receipt = { command:1, sequence:3, fromLevel:1, toLevel:1, nativeCheck:{ family:'sic_cavity_access',
    experimentVerdict:'undecided', observationRef:afterRef, observationFacts:{ schema:'sic.opening-comparison.v1',
      beforeRef, afterRef, command:'ACTION1', repeated:true, sameBoard:false } } } as unknown as DirectionalReturn;
  const read = (after:number[][]) => comparisonFinding(receipt,choice,false,{ before:[[1,2,3]],after });
  assert.match(renderSentence(read([[1,2,4]])!), /1 candidate opening changed.*pixel \(3, 1\).*1 candidate opening stayed unchanged.*unconfirmed/);
  const twice = { ...choice, facts: { ...choice.facts, slots: 4,
    openings: [[0,0,0,0],[2,0,2,0],[2,0,2,0],[0,0,0,0]] } };
  const deduplicated = comparisonFinding(receipt, twice, false, { before:[[1,2,3]], after:[[1,2,4]] });
  assert.deepEqual(deduplicated, read([[1,2,4]]));
  assert.equal(read([[1,2,3]]), undefined);
  assert.equal(read([[1,2]]), undefined);
});

test('direction comparison cites the untested direction and retains the board checks', () => {
  const why = inputChoiceRationale({ probe:'ACTION4', alternative:'ACTION3', criterion:'fewer_returns',
    witnessedReturns:0, alternativeReturns:2, otherInputs:3,
    nearestAlternatives:['ACTION3','ACTION2','ACTION1'].map(action => ({action,returns:2,deferred:false})) },
    0, null, new Map([['ACTION4',{ marker:false, repeated:false }]]), [beforeRef])!;
  assert.match(renderSentence(why.clause), /Left has 2 recorded tests.*Right has no recorded test.*moves a visible shape/);
  assert.match(renderSentence(why.expected!), /appearance.*animation.*settled board.*available commands change/);
});

test('a single settled frame cannot prove entry even when two opposing axes identify the site', () => {
  const choice = { criterion:'cavity-access.measured-stop-or-contrasting-control.v1', capturedAt,
    facts:{ command:'ACTION1', strategy:'compare_access_to_slot', slots:3, openings:[[0,0,0,0],[2,0,2,0],[2,0,2,0]] } } as unknown as CapturedChoiceRationale;
  const read = (sameBoard:boolean, repeated:boolean, after:number[][], frames?:number[][][]) =>
    comparisonFinding({ command:1, sequence:3, fromLevel:1, toLevel:1, nativeCheck:{ family:'sic_cavity_access',
      experimentVerdict:'undecided', observationRef:afterRef, observationFacts:{ schema:'sic.opening-comparison.v1',
        beforeRef, afterRef, command:'ACTION1', repeated, sameBoard } } } as unknown as DirectionalReturn,
      choice,false,{ before:[[1,2,3]],after,frames });
  const changed = [[1,2,4]], unchanged = [[1,2,3]];
  assert.match(renderSentence(read(false,false,changed,[changed])!), /1 candidate opening changed.*1 candidate opening stayed unchanged.*single frame did not confirm/);
  assert.match(renderSentence(read(true,true,unchanged,[unchanged])!), /2 candidate openings stayed unchanged.*earlier arrangement.*single frame did not confirm/);
  assert.equal(read(true,true,changed,[changed]), undefined);
  assert.equal(read(false,false,changed), undefined);
  assert.equal(read(false,false,changed,[unchanged]), undefined);
  assert.equal(read(false,false,changed,[unchanged,changed]), undefined);
});
