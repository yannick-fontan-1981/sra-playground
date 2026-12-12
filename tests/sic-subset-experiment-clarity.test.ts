import assert from 'node:assert/strict';
import test from 'node:test';
import { composeSubsetExperimentReturn, readSubsetExperimentReturn, type SubsetExperimentReturn } from '../src/sic/subset-experiment-clarity.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const before = 'subset:epoch:1:revision:1:frame:aaa', after = 'subset:epoch:1:revision:2:frame:bbb';
const base = { schema: 'sic.subset-experiment-return.v1' as const, beforeRef: before, afterRef: after,
  point: [4, 5] as const, total: 8, candidatesBefore: 8, candidatesAfter: 8, completedLevel: null };
const navigation = (): SubsetExperimentReturn => ({ ...base, phase: 'navigation',
  navigation: { visibleBefore: 8, visibleAfter: 6, newlyVisible: 0 } });
const feedback = (): SubsetExperimentReturn => ({ ...base, phase: 'feedback', candidatesAfter: 6,
  feedback: { response: 'LOCAL', firstGroup: 2, example: [10, 11], matchesChosenGroup: true, modelRefuted: false,
    firstFrame: null, lastFrame: 2, onlyCandidate: null } });

test('navigation changes visible scope without pretending that candidates were eliminated', () => {
  const f = navigation(), text = renderSentence(composeSubsetExperimentReturn(f));
  assert.ok(isReasoningClause(composeSubsetExperimentReturn(f)));
  assert.match(text, /pixel \(5, 6\).*from 8 cells to 6 cells/);
  assert.match(text, /kept all 8 candidates/);
  assert.match(text, /can use.*change the view/);
  assert.equal(readSubsetExperimentReturn({ ...f, candidatesAfter: 6 }, before, after), undefined);
});
test('conditional local feedback retains the outside group and does not present the hypothesis as a law', () => {
  const f = feedback(), text = renderSentence(composeSubsetExperimentReturn(f));
  assert.match(text, /response stayed within 2 initial cells/);
  assert.match(text, /6 of 8 candidates remain outside.*if 1 cell produces/);
  assert.doesNotMatch(text, /completed|must/);
  const moved = renderSentence(composeSubsetExperimentReturn({ ...navigation(), point: [13, 17] }));
  assert.match(moved, /pixel \(14, 18\)/);
});
test('global feedback retains animation order and the only remaining test location', () => {
  const f: SubsetExperimentReturn = { ...feedback(), candidatesAfter: 1,
    feedback: { response: 'GLOBAL', firstGroup: 1, example: [10, 11], matchesChosenGroup: true, modelRefuted: false,
      firstFrame: 2, lastFrame: 8, onlyCandidate: [10, 11] } };
  const text = renderSentence(composeSubsetExperimentReturn(f));
  assert.match(text, /1 cell responded in frame 2/);
  assert.match(text, /All 8 cells responded by frame 8/);
  assert.match(text, /keeps 1 of 8 candidates within.*if/);
  assert.match(text, /can test.*pixel \(11, 12\)/);
  const won = renderSentence(composeSubsetExperimentReturn({ ...f, completedLevel: 1 }));
  assert.match(won, /completed level 1/);
  assert.doesNotMatch(won, /can test/);
  assert.equal(readSubsetExperimentReturn({ ...f, feedback: { ...f.feedback!, firstFrame: 9 } }, before, after), undefined);
});
test('contradicted model keeps all candidates and a mismatched group is explicit', () => {
  const f: SubsetExperimentReturn = { ...feedback(), candidatesAfter: 8,
    feedback: { ...feedback().feedback!, modelRefuted: true, matchesChosenGroup: false } };
  const text = renderSentence(composeSubsetExperimentReturn(f));
  assert.match(text, /initial group did not match the selected group/);
  assert.match(text, /response contradicted the current hypothesis/);
  assert.match(text, /keeps 8 candidates/);
  assert.equal(readSubsetExperimentReturn({ ...f, candidatesAfter: 1 }, before, after), undefined);
});
test('foreign return anchors and impossible counts cannot supply an observation', () => {
  const f = feedback();
  assert.equal(readSubsetExperimentReturn(f, after, before), undefined);
  assert.equal(readSubsetExperimentReturn({ ...f, candidatesAfter: 9 }, before, after), undefined);
  assert.equal(readSubsetExperimentReturn({ ...f, feedback: { ...f.feedback!, firstGroup: 0 } }, before, after), undefined);
  assert.equal(readSubsetExperimentReturn(f, before, after), f);
});

import { scopeChoiceRationale, type ScopeOptionFacts } from '../src/sic/choice-scope-rationale.ts';
test('test order is read from the eligible cells, never inferred from one address', () => {
  const option = (x:number,y:number):ScopeOptionFacts => ({
    point:[x,y], group:[x], inside:1, outside:1, worstRemaining:1, mode:'candidate'
  });
  const explain = (compared:ScopeOptionFacts[]) => renderSentence(scopeChoiceRationale({
    basis:'first_candidate', objective:'find_global_response_member', hypothesis:'one_member_causes_global_response',
    selected:compared[0]!, compared, possible:[0,1], focus:[0,1], totalSites:8, knownSplits:0
  }, [before])!.clause);
  assert.match(explain([option(1,0),option(0,1)]),/first untested cell at pixel \(2, 1\).*row-then-column order/);
  assert.match(explain([option(1,0),option(0,1)]), /No available group tests divide the remaining candidates in the current view, so SIC tests/);
  assert.doesNotMatch(explain([option(0,1),option(1,0)]),/row-then-column/);
  assert.doesNotMatch(explain([option(1,0)]),/row-then-column/);
});
test('only matching feedback at the submitted point identifies the selected cell', () => {
  const f: SubsetExperimentReturn = { ...feedback(), candidatesAfter:1, feedback:{ response:'GLOBAL',
    firstFrame:2, lastFrame:4, firstGroup:1, example:[4,5], matchesChosenGroup:true, modelRefuted:false, onlyCandidate:[4,5] } };
  const text=renderSentence(composeSubsetExperimentReturn(f));
  assert.match(text,/selected cell at pixel \(5, 6\) responded in frame 2.*by frame 4.*if a single cell triggers a board-wide response/);
  assert.doesNotMatch(renderSentence(composeSubsetExperimentReturn({...f,point:[5,4]})),/selected cell/);
});

test('a local single-cell reply is tied to the selected pixel and conditional count', () => {
  const f = feedback();
  const reply = { ...f.feedback!, firstGroup: 1, example: f.point };
  const render = (b: typeof reply) => renderSentence(composeSubsetExperimentReturn({ ...f, feedback: b, candidatesAfter: 7 }));
  assert.equal(render(reply), 'The response stayed within the selected cell at pixel (5, 6). 7 of 8 candidates remain if a single cell triggers a board-wide response.');
  assert.match(render({ ...reply, example: [6, 3] }), /initial group/);
  assert.match(render({ ...reply, modelRefuted: true }), /contradicted/);
});

test('a single-cell forecast needs membership and a valid partition, independently of the previous reply', () => {
  const inspect = (group: number[], outside: number) => {
    const selected: ScopeOptionFacts = { point:[7,3], group, inside:1, outside, worstRemaining:outside, mode:'candidate' };
    return scopeChoiceRationale({
      basis:'first_candidate', objective:'find_global_response_member', hypothesis:'one_member_causes_global_response',
      selected, compared:[selected], possible:[1,2,5], focus:[1,2,5], totalSites:9, knownSplits:0
    }, [before])!;
  };
  const first = inspect([2], 2);
  assert.match(renderSentence(first.clause), /single-trigger hypothesis leaves 3 candidates/);
  assert.doesNotMatch(renderSentence(first.clause), /earlier|local response/);
  assert.match(renderSentence(first.expected!), /all 9 cells respond or the cell at pixel \(8, 4\) responds alone\. A local reply would leave 2 of 3 candidates under the single-trigger hypothesis\. Check whether the game advances\./);
  for (const ambiguous of [inspect([0], 2), inspect([1,2], 2), inspect([2], 3)])
    assert.doesNotMatch(renderSentence(ambiguous.expected!), /local reply would leave/);
});
