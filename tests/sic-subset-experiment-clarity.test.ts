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
  assert.match(text, /response reached all 8 cells from 1 cell at frame 8/);
  assert.match(text, /1 of 8 candidates remains within.*if/);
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
