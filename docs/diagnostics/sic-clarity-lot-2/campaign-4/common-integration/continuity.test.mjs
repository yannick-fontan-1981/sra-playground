import assert from 'node:assert/strict';
import test from 'node:test';
import { continuityReason } from '../../../../../src/sic/clarity-continuity.ts';
import { captureChoiceRationale, choiceReasonClause } from '../../../../../src/sic/choice-rationale.ts';
import { panelChoice } from '../../../../../src/sic/choice-panel-rationales.ts';
import { action, noun, renderSentence, sentences } from '../../../../../src/sic/reasoning-english.ts';
import { framedTrial } from '../../../../../src/sic/clarity-continuity-return.ts';

const beforeRef='trial:epoch:3:revision:22:frame:aaaaaaaaaaaaaaaa';
const afterRef='trial:epoch:3:revision:23:frame:bbbbbbbbbbbbbbbb';
const previousRef='trial:epoch:2:revision:19:frame:cccccccccccccccc';
const capturedAt={level:3,sequence:21,observationRef:beforeRef,stepIndex:0};
const comparison={criterion:'encounter_order',probe:'ACTION6:8,10',alternative:'ACTION6:15,2',
  witnessedReturns:2,alternativeReturns:2,otherInputs:4};
const data={criterion:'input.encounter_order.larger_shape',capturedAt,
  facts:{depth:0,comparison,target:{shape:{area:18,color:2}},peer:{shape:{area:16,color:1}}}};
const sentence=(v)=>renderSentence(continuityReason(v));

test('Use the area comparison only for equally tested candidates from the current board',()=>{
  const text=sentence(data);
  assert.match(text,/pixel \(9, 11\).*pixel \(16, 3\).*2 recorded tests each.*18 pixels exceed 16 pixels/);
  for(const patch of [{depth:1},{comparison:{...comparison,witnessedReturns:1}},
    {peer:{shape:{area:18}}},{target:{repeated:true,shape:{area:22}}}]){
    assert.equal(continuityReason({...data,facts:{...data.facts,...patch}}),undefined);
  }
});
test('A supported continuation still precedes the reason for trying the next control',()=>{
  const guarded={...data,continuation:{action:18,matched:true,observationRef:beforeRef,guard:'test'}};
  assert.match(renderSentence(choiceReasonClause(guarded)),/^The return of action 18 supported.*Check whether/);
});
test('A panel hit uses the chosen pixel, not the upper-left corner of the button',()=>{
  const cert=panelChoice({phase:'test_panel_control',target:[3,9,7,12],
    command:{action_ref:'ACTION6',data:{x:5,y:10}},source:{panelKeys:['ACTION6:5,10'],attempted:[]}},[beforeRef]);
  const bound=captureChoiceRationale(cert,capturedAt);
  assert.match(renderSentence(bound.clause),/pixel \(6, 11\)/);
  assert.match(renderSentence(bound.expected),/around pixel \(6, 11\).*elsewhere/);
});
test('Unchanged pieces and filled frames do not certify completion',()=>{
  const rooms=[{from:[1,4],to:[1,4],frame:[1,4]},{from:[4,2],to:[4,2],frame:[5,2]}];
  const obs={schema:'sic.framed-trial.v1',beforeRef,afterRef,rooms};
  const render=r=>renderSentence(framedTrial(data,r,afterRef));
  assert.match(render(obs),/Both tracked pieces.*1 of 2 framed positions was occupied.*pixel \(6, 3\)/);
  const full=render({...obs,rooms:[rooms[0],{...rooms[1],frame:rooms[1].to}]});
  assert.match(full,/Both framed positions were occupied/);
  assert.doesNotMatch(full,/complete|success|won/i);
  for(const patch of [{afterRef:beforeRef},{beforeRef:afterRef},{rooms:[rooms[0],rooms[0]]},
    {rooms:[{...rooms[1],to:[5,2]}]},{rooms:[{...rooms[1],frame:null}]}]){
    assert.equal(framedTrial(data,{...obs,...patch},afterRef),undefined);
  }
});
test('An upper bound cannot be called a tie, and zero alternatives can be an early winning cutoff',()=>{
  const facts={reason:'prepare',cell:[2,1],lineLength:5,preparation:{depth:3,score:11,
    alternatives:[{cell:[2,2],score:11,bound:'at_most'}]}};
  const c={criterion:'column_detail.prepare',facts};
  const text=sentence(c);
  assert.match(text,/row 3, column 2.*at most 11 points/);
  assert.doesNotMatch(text,/tie|completion/);
  assert.match(sentence({...c,facts:{...facts,preparation:{depth:3,score:100000,alternatives:[]}}}),
    /model predicts.*complete the line/);
  assert.equal(continuityReason({...c,facts:{...facts,preparation:{...facts.preparation,score:3}}}),undefined);
});
test('Do not confuse the average over futures with a forecast sum',()=>{
  const facts={measured:true,rank:[5,7],alternativeRank:[5,6.5],grammarDependency:['average_of_forecasts'],
    display:{selectedStart:'ACTION1',alternativeStart:'ACTION3',continued:false}};
  const c={criterion:'queued_detail.prepare_named_order',facts,
    clause:sentences(action('tie',{subject:noun('plan',{plural:true})}),action('rank',{subject:noun('plan')}))};
  assert.match(sentence(c),/average of 7 cells.*average of 6.5 cells/);
  for(const change of [{horizon:{}},{measured:false},{rank:[6,7]},{rank:[5,6.5]}]){
    assert.equal(continuityReason({...c,facts:{...facts,...change}}),undefined);
  }
});
test('A previous arrival must cite an earlier level and the same command',()=>{
  const preview={basis:'observed_in_previous_level',command:'ACTION5',from:[8,10],indicated:[20,10],
    witness:{after:previousRef,epoch:2,command:'ACTION5'}};
  const c={criterion:'prepared.recheck_witnessed_preview',capturedAt,evidence:[previousRef],facts:{preview}};
  assert.match(sentence(c),/level 2 with Space.*pixel \(5, 6\).*pixel \(11, 6\)/);
  assert.equal(continuityReason({...c,evidence:[]}),undefined);
  for(const patch of [{command:'ACTION3'},{witness:{...preview.witness,epoch:3}}]){
    assert.equal(continuityReason({...c,facts:{preview:{...preview,...patch}}}),undefined);
  }
});
