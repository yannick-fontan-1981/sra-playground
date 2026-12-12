import test from 'node:test';
import assert from 'node:assert/strict';
import { symbolContributionChoiceRationale } from '../src/sic/choice-symbol-contribution.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('the operation counts the available products before allocating them',()=>{
  const recipe={left_values:[1],right_values:[2,2]};
  const consumer={observationRef:'use',value:2,alternativeCopies:0,required:1,recipe:{left_values:[2],right_values:[3]}};
  const outputRequest={observationRef:'ask',value:2,box:[4,4,6,6]};
  const facts={instruction:'apply_indicated_transformation',transferred:true,target:[1,2],value:1,valueSource:'transaction_step',
    recipeInput:true,recipe,consumer,outputRequest};
  const read=(refs=['ask','use'])=>renderSentence(symbolContributionChoiceRationale(facts,refs).clause,
    ['#000000','#ff0000','#00ff00','#0000ff']);
  assert.match(read(),/2 green symbols can supply the open request and a later recipe/i);
  assert.doesNotMatch(read(),/A later recipe needs/);
  for(const evidence of [['ask'],['use'],[]]) assert.doesNotMatch(read(evidence),/can supply/);
  recipe.right_values.pop();
  assert.doesNotMatch(read(),/can supply/);
});

import { cuePreparationChoice } from '../src/sic/choice-cue-rationale.ts';
import { feedbackChoiceRationale } from '../src/sic/choice-feedback-trial-rationale.ts';

test('the demonstration does not count as a persistent click',()=>{
  const facts={kind:'reproduce',visible:false,remainingMarks:3,requiredMarks:4,openingRefs:[],
    landmarks:{panel:[1,2,3,4],cell:[2,2],goal:[1,2,3,4]}};
  const read=()=>renderSentence(cuePreparationChoice(facts,['before']).clause);
  assert.match(read(),/1 of 4 matching marks/);
  facts.remainingMarks=4;
  assert.doesNotMatch(read(),/of 4 matching marks/);
  facts.remainingMarks=5;
  assert.doesNotMatch(read(),/of 4 matching marks/);
});

test('feedback bounds require the exact filled trial and a reduction',()=>{
  const f={active:true,knownSubmission:false,command:'ACTION5',value:null,slots:3,prefix:[1,2,3],
    trial:[1,2,3],candidates:27,worstResidual:2};
  const read=()=>renderSentence(feedbackChoiceRationale(f,['before']).clause);
  assert.match(read(),/27 possible answers remain.*at most 2 remaining answers if/i);
  f.trial=[2,1,3];
  assert.doesNotMatch(read(),/at most/);
  f.trial=f.prefix;
  f.worstResidual=27;
  assert.doesNotMatch(read(),/at most/);
});
