import test from 'node:test';
import assert from 'node:assert/strict';
import {ContextLenses,lensPrior} from '../../src/gsa/factors/context-lenses.mjs';
import {askContext,questionCounts,checkQuestion} from '../../src/gsa/factors/context-question.mjs';
import {distinctBehaviors,reviseAlternatives} from '../../src/gsa/factors/context-revision.mjs';
import {compare} from '../../scripts/unified/context-revision.mjs';

const root=['container','C19','enclosure','marker','address'];
const reading=(position,surface)=>({path:[...root,position,surface,'one','pair','initial'],other:[]});
const menu=[{claims:[reading('inside','solid')]},{claims:[reading('edge','marked')]}];
const rows=[[root,1,['inside'],'local',4,0],[root,1,['edge'],'local',0,4],
  [root,2,['solid'],'local',0,3],[root,2,['marked'],'local',3,0]];
const bank=()=>new ContextLenses(lensPrior(rows));
test('a difference in position and surface can reverse the best experiment',()=>{
  const c=questionCounts(),model=bank();
  const q=askContext(model,menu,c,2,1,true);
  assert.equal(q.channel,'local');assert.equal(q.classes,2);
  assert.equal(q.gain,1);assert.equal(q.outcomes,2);
  assert.equal(c.opposing,1);
  const yes=reviseAlternatives(q,0,true),no=reviseAlternatives(q,0,false);
  assert.equal(yes.retained,1);assert.equal(yes.predictions[0].before,.5);
  assert.equal(yes.predictions[0].after,0);
  assert.equal(no.predictions[0].after,1);
  assert.equal(no.predictions[0].at,1);
  assert.equal(model.counts.size,0);
});
test('a disagreement without a reversed decision does not request another gesture',()=>{
  const lessons=[...rows.slice(0,3),[root,2,['marked'],'local',0,4]];
  const c=questionCounts();
  assert.equal(askContext(new ContextLenses(lensPrior(lessons)),menu,c),undefined);
  assert.equal(c.conflict,1);assert.equal(c.opposing,0);
});
test('ambiguous role bindings, equivalent descriptions and unaffordable tests are deferred',()=>{
  const c=questionCounts();
  assert.equal(askContext(bank(),[menu[0],menu[0]],c),undefined);
  assert.equal(askContext(bank(),[menu[0],{claims:[menu[1].claims[0],menu[1].claims[0]]}],c),undefined);
  assert.equal(askContext(bank(),menu,c,1),undefined);
  const priced=[{...menu[0],budget:{restore:2}},menu[1]];
  assert.equal(askContext(bank(),priced,c,2).at,1);
  assert.equal(c.ambiguous,1);assert.equal(c.equivalent,1);
});
test('an ignored proposal or unknown effect cannot teach the alternative',()=>{
  const c=questionCounts(),q=askContext(bank(),menu,c,2,1,true);
  assert.equal(checkQuestion(q,1,[{local:true}],c),undefined);
  assert.equal(c.interrupted,1);
  assert.equal(checkQuestion(q,0,[{finish:true}],c),undefined);
  assert.equal(c.invisible,1);assert.equal(c.resolved,0);
  assert.equal(checkQuestion(q,0,[{local:false}],c),false);
  assert.equal(c.resolved,1);
  assert.equal(reviseAlternatives(q,0,undefined),undefined);
  assert.equal(reviseAlternatives(q,2,false),undefined);
});
test('aliases do not amplify one explanation and missing measurements stay possible',()=>{
  const q={group:menu.map((t,at)=>({at,index:0,claim:t.claims[0]})),channel:'local',
    rows:[[true,false],[true,false],[false,true],[null,true]]};
  assert.equal(distinctBehaviors(q.rows).length,3);
  const n=reviseAlternatives(q,0,true);
  assert.equal(n.previous,3);assert.equal(n.retained,2);
  assert.equal(n.predictions[0].before,2/3);assert.equal(n.predictions[0].after,.5);
  assert.equal(reviseAlternatives({...q,rows:[[false,false]]},0,true),undefined);
});
test('the comparison separates corrected verdicts from harmless confidence changes',()=>{
  const c={measured:0,stable:0,improved:0,worse:0,decisive:0,obtained:0,
    corrected:0,damaged:0,before:0,after:0,limited:0,reader:0,missing:0};
  const e={before:.25,after:.75,limited:.5,reader:.5};
  compare(c,e,true);compare(c,e,false);compare(c,e,undefined);
  assert.equal(c.before,c.after);assert.equal(c.missing,1);
  assert.equal(c.corrected,1);assert.equal(c.damaged,1);
});
