import test from 'node:test';
import assert from 'node:assert/strict';
import { symbolContributionChoiceRationale } from '../src/sic/choice-symbol-contribution.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

test('one product cannot supply a request and a recipe at the same time',()=>{
  const recipe={left_values:[1],right_values:[2,2]};
  const consumer={observationRef:'use',value:2,alternativeCopies:0,required:1,recipe:{left_values:[2],right_values:[3]}};
  const outputRequest={observationRef:'ask',value:2,box:[4,4,6,6]};
  const facts={instruction:'select_indicated_symbol',transferred:true,target:[1,2],value:1,valueSource:'transaction_step',
    recipeInput:true,recipe,consumer,outputRequest};
  const read=(refs=['ask','use'])=>renderSentence(symbolContributionChoiceRationale(facts,refs).clause,
    ['#000000','#ff0000','#00ff00','#0000ff']);
  assert.match(read(),/can supply the open request and a later recipe/);
  for(const evidence of [['ask'],['use'],[]]) assert.doesNotMatch(read(evidence),/can supply/);
  recipe.right_values.pop();
  assert.doesNotMatch(read(),/can supply/);
});
