import assert from 'node:assert/strict';
import test from 'node:test';
import { cycleMismatches } from '../src/sic/visual-pattern.ts';
import { visualPatternChoiceRationale } from '../src/sic/choice-visual-pattern.ts';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { transportContactChoice } from '../src/sic/choice-access-rationales.ts';
import { explainTransportOccupation } from '../src/sic/transport-occupation-clarity.ts';

const ref = (n:number) => 'transfers:epoch:1:revision:'+n+':frame:abc';

test('only a retained law with a visible matching reference can rule out a card', () => {
  const cards = [[[1,0]],[[2,0]],[[1,0]],[[0,0]]], options = [[[1,0]],[[2,0]],[[0,2]]];
  const cycle = {period:2,support_ranks:[0,1,2]};
  const laws = {color_laws:[{law:'finite_cyclic_value',...cycle}],geometry_laws:[{model:'mask_cycle',...cycle}]};
  const exclusions = cycleMismatches(cards,3,options,1,0,laws);
  assert.deepEqual(exclusions,[{rank:1,dimension:'color',reference:2},{rank:3,dimension:'shape',reference:2}]);
  assert.deepEqual(cycleMismatches(cards,3,options,1,0,{}),[]);
  assert.deepEqual(cycleMismatches(cards,3,options,1,0,{color_laws:[{law:'finite_cyclic_value',period:2,support_ranks:[3]}]}),[]);
  assert.deepEqual(cycleMismatches(cards,3,options,0,0,{color_laws:laws.color_laws}),[]);
  const row = (n:number,y:number) => Array.from({length:n},(_,i)=>[i*6,y,i*6+4,y+4] as const);
  const cardBoxes=row(4,0), optionBoxes=row(3,12);
  const reason = visualPatternChoiceRationale({ exclusions, laws, options:3, missing:3, optionBoxes,
    option:optionBoxes[1]!,click:[8,14],cards:cardBoxes,target:cardBoxes[3]! }, [ref(4)]);
  const why=renderSentence(reason.clause);
  assert.match(why,/first option from the left does not match the color of the second card/);
  assert.match(why,/third option from the left does not match the shape of the second card/);
  assert.doesNotMatch(why,/second option from the left does not match/);
});

test('a direct exploratory click distinguishes a local change from a remote one, a preparation does not', () => {
  const choice = {probe:'ACTION6:4,7',alternative:'ACTION6:9,5',criterion:'encounter_order' as const,
    witnessedReturns:0,alternativeReturns:0,otherInputs:2,nearestAlternatives:[]};
  const targets = new Map([[choice.probe,{marker:false,repeated:true,shape:{area:4,color:2}}]]);
  const explain=(depth:number)=>renderSentence(inputChoiceRationale(choice,depth,null,targets,[ref(4)])!.clause);
  assert.match(explain(0),/whether Click can change .*shape at pixel \(5, 8\) or affect a different region.*test order/);
  assert.doesNotMatch(explain(1),/shape|different region/);
});

test('an earlier completion warrants a projected endpoint, never a measured contact in the new scene', () => {
  const trial = {op:'ACTION1',from:[12,20],to:[12,14],site:[12,14],goal:[12,14],distance:1,
    witness:{before:ref(1),after:ref(2),at:[2,8]}};
  const explain = () => preparedChoiceRationale({terminalContact:trial,a:trial.op,b:trial.op,phase:'seekTerminalContact',refs:[]} as any,0,[ref(4)])!;
  const current = {observationRef:ref(4),sequence:4,level:2,stepIndex:0};
  const choice = captureChoiceRationale(explain(),current)!;
  assert.match(renderSentence(choice.clause),/projected destination matched .*pixel \(2, 5\).*Up should move .*pixel \(7, 11\).*pixel \(7, 8\)/);
  assert.doesNotMatch(renderSentence(choice.clause),/actor reached|piece reached/);
  trial.witness.after=ref(6);
  assert.equal(captureChoiceRationale(explain(),current),undefined);
  trial.witness.after=ref(2); trial.site=[9,9];
  assert.doesNotMatch(renderSentence(explain().clause),/Up should move/);
});

test('check the whole set only when a push would cover the last mark', () => {
  const stance=[0,1],from=[1,1],to=[2,1],fixed=[3,2];
  function check(last:boolean) {
    const futureSite=last ? to : [3,1];
    const base=transportContactChoice({push:true,occupied:1,projected:last?2:1,targets:2,nextPush:true,movesToPush:0,
      shortest:last?1:4,onlyStart:false,learned:true,vacates:false,stance,from,to,futureSite},[ref(1)]);
    return renderSentence(explainTransportOccupation(base,
      {before:[stance,[from,fixed]],predicted:[from,[fixed,to]],push:true},[fixed,futureSite]).expected!);
  }
  assert.match(check(true),/whether both marks are occupied after the push/);
  assert.doesNotMatch(check(false),/both marks/);
});
