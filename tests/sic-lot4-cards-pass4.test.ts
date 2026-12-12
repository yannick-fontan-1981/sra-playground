import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogueFinding } from '../src/sic/catalogue-and-rotation-return.ts';
import { deliveryChoiceRationale } from '../src/sic/choice-oriented-delivery-rationale.ts';
import { framedStepChoice } from '../src/sic/framed-step-clarity.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const action = { action_ref: 'ACTION4', data:{} };
const make = (palette, x, n) => ({palette, origin:[x,4], options:Array.from({length:n},(_,card)=>({card,above:0}))});
const palette = ['#000000','#ff0000','#00ff00'];

test('Exclusions by shape sum the actual lost options, ignoring a forecast for a later view',()=>{
  const subjects=[make(1,3,4),make(2,5,3)];
  const choice={criterion:'catalogue.joint.test_projected_shift', capturedAt:{observationRef:'a'},
    facts:{subjects,choice:{kind:'move',action,palette:1,preview:{gain:9}}}};
  const f={schema:'sic.catalogue-return.v1',comparable:true,officialProgress:false,mode:'joint',
    strategy:'move',comparison:'catalogue_translation_compared_for_all_subjects',beforeRef:'a',afterRef:'b',
    command:action,activeBefore:1,activeAfter:1,palette:1,fieldBefore:[0,0,9,9],fieldAfter:[0,0,9,9],
    beforeCandidates:subjects,afterCandidates:[make(1,4,2),make(2,5,2)],measuredStepAfter:1,predicted:{gain:9}};
  const read=()=>catalogueFinding({command:4,nativeCheck:{observationRef:'b',observationFacts:f}},choice);
  assert.ok(isReasoningClause(read()));
  assert.match(renderSentence(read(),palette),/3 possible arrangements for 2 shapes.*2 red cards and 1 green card/);
  f.afterCandidates=[make(1,4,3),make(2,5,3)];
  assert.match(renderSentence(read(),palette),/3 red cards fit the new view/);
  f.afterCandidates[0]=make(1,4,1);
  assert.match(renderSentence(read(),palette),/1 red card fits the new view/);
  f.afterCandidates[1].options[1].card=0;
  assert.equal(read(),undefined);
});

test('A comparable view may leave all alternatives open',()=>{
  const cards=[{point:[3,4]},{point:[5,4]}];
  const choice={criterion:'catalogue.single.seek_distinguishing_view', capturedAt:{observationRef:'a'},
    facts:{selected:{candidates:[0,1],command:action},display:{cards,palette:1}}};
  const f={schema:'sic.catalogue-return.v1',comparable:true,officialProgress:false,mode:'single',
    strategy:'seek_distinguishing_view',beforeRef:'a',afterRef:'b',command:action,activeBefore:1,activeAfter:1,
    fieldBefore:[0,0,9,9],fieldAfter:[0,0,9,9],beforeCandidates:[0,1],afterCandidates:[0,1],
    backgroundsAfter:[0],exposedBackgrounds:[0]};
  const read=()=>catalogueFinding({command:4,nativeCheck:{observationRef:'b',observationFacts:f}},choice);
  assert.match(renderSentence(read(),palette),/exposed the black background.*excluded no cards.*2 red cards fit/);
  f.exposedBackgrounds=[];
  assert.doesNotMatch(renderSentence(read(),palette),/exposed/);
  f.backgroundsAfter=[];
  assert.equal(read(),undefined);
});

test('A translation test measures both possible anchors and tests whether the stride repeats',()=>{
  const result=framedStepChoice({purpose:'control',input:'ACTION1',model:{pair:{sites:[[2,3],[7,2]]}}});
  assert.match(renderSentence(result.expected),/pixel \(3, 4\).*pixel \(8, 3\).*displacement.*size of the step stays unchanged/);
});

test('A carrier can vacate a cell for its own load',()=>{
  const q={command:'ACTION3',intent:'motion',index:0,pose:[4,3],face:[1,0],held:[5,3],
    targets:[[1,3]],pending:[[1,3]],prediction:{pose:[3,3],face:[1,0],cargo:[4,3]},
    delivery:{part:[5,3],receiver:[1,3],approach:null,actions:5,count:1,alternatives:[]}};
  const why=()=>renderSentence(deliveryChoiceRationale(q,['before']).clause);
  assert.match(why(),/carrier should move to row 4, column 4, so the held piece can move to row 4, column 5/);
  q.prediction.cargo=[6,3];
  assert.doesNotMatch(why(),/so the held piece/);
});
