import assert from 'node:assert/strict';
import test from 'node:test';
import { feedbackChoiceRationale, type FeedbackChoiceFacts } from '../src/sic/choice-feedback-trial-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

test('a single initial reading scopes the bound until submission, not the subsequent union', () => {
  const trial = [1,2,3];
  const initial: FeedbackChoiceFacts = {command:'ACTION5', active:true, knownSubmission:false, value:null,
    slots:3, prefix:trial, trial, candidates:64, worstResidual:5, feedbackRows:[]};
  const read = (override: Partial<FeedbackChoiceFacts>) => feedbackChoiceRationale({...initial,...override}, ['a'])!;
  for (const step of [{}, {command:'ACTION6',value:2,prefix:[1]}]) {
    const submitted = read(step);
    assert.ok(isReasoningClause(submitted.clause));
    assert.match(renderSentence(submitted.clause), /uses 1 rule for the positional marks.*predicts at most 5 remaining answers/);
    for (const feedbackRows of [undefined, [{ref:'a',marks:[1,1,2]}]]) {
      const different = read({...step,feedbackRows});
      assert.doesNotMatch(renderSentence(different.clause), /uses 1 rule/);
      assert.deepEqual(different.expected,submitted.expected);
    }
    assert.doesNotMatch(renderSentence(read({...step,worstResidual:undefined}).clause), /uses 1 rule|predicts at most/);
  }
  const reconsidered = read({command:'ACTION6',value:2,prefix:[],trial:[2,3,1],candidates:16,worstResidual:4,
    feedbackRows:[{ref:'a',marks:[1,1,2]}],feedbackRuleCount:10});
  assert.match(renderSentence(reconsidered.clause),/10 possible rules.*16 distinct answers remain.*at most 4/);
  assert.doesNotMatch(renderSentence(reconsidered.clause),/uses 1 rule|at most 5/);
});
