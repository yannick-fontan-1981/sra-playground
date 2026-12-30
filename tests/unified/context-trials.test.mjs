import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {ContextTrials,trialCounts} from '../../src/gsa/factors/context-trials.mjs';
import {ProjectedContext,lensCounts} from '../../src/gsa/factors/projected-context.mjs';
import {askContext} from '../../src/gsa/factors/context-question.mjs';
import {interpret} from '../../src/gsa/factors/meaning-choice.mjs';
const root=['container','C19','enclosure','marker','address'];
const other=[{kind:'round',p:[3,4]}],subject={p:[7,5]};
const source={path:[...root,'inside','solid','one','pair','initial'],other,subject};
const target={...source,path:[...root,'edge','marked','one','pair','initial']};
const rows=[[root,1,['inside'],'local',4,0],[root,1,['edge'],'local',0,4],
  [root,2,['solid'],'local',0,3],[root,2,['marked'],'local',3,0]];
function setup(enabled=true){
  const reader=new ProjectedContext(rows,lensCounts(),'learnt');
  const c=trialCounts(),trials=new ContextTrials(reader,c,enabled);
  const menu=[{claims:[source]},{claims:[target]}];
  const inquiry=askContext(reader.ledger,menu,trials.questions,2,0,true);
  return {trials,reader,c,menu,session:{inquiry,index:0,from:2}};
}
const outcome=(claim,values)=>({path:claim.path,claim,values});
test('commit a test without feedback and learn only when the selected action has a readable effect',()=>{
  const {trials,c,session}=setup();
  assert.equal(c.saved,0);
  trials.observe([outcome(source,{finish:true})],session);
  assert.equal(c.saved,0);assert.equal(c.unseen,1);
  trials.observe([outcome(source,{local:true})],session);
  assert.equal(c.saved,1);
  assert.equal(trials.forecast(target,'local').after,0);
  assert.equal(trials.forecast(target,'finish'),undefined);
  assert.equal(trials.forecast(source,'local'),undefined);
});
test('the same relationship survives translation but not movement of only one participant',()=>{
  const {trials,c,session,reader}=setup();
  trials.observe([outcome(source,{local:false})],session);
  const shifted={...target,other:[{kind:'round',p:[4,5]}],subject:{p:[8,6]}};
  const altered={...shifted,subject};
  const prior=reader.expect(target.path,'local');
  assert.equal(trials.apply(altered,prior),prior);
  const next=trials.apply(shifted,prior);
  assert.equal(next.probability,1);assert.equal(next.correction.from,2);
  trials.observe([outcome(altered,{local:false})]);
  assert.equal(c.measured,0);
  trials.observe([outcome(shifted,{finish:true})]);
  assert.equal(c.measured,0);
  trials.observe([outcome(shifted,{local:true})]);
  assert.equal(c.measured,1);assert.equal(c.conditionalLoss,0);assert.equal(c.supported,1);
  assert.equal(trials.forecast(target,'local'),undefined);
  assert.equal(reader.ledger.counts.size,0);
});
test('read-only comparisons can detect a changed rank while leaving the base forecast unchanged',()=>{
  const {trials,c,session,reader,menu}=setup(false);
  trials.observe([outcome(source,{local:false})],session);
  const prior=reader.expect(target.path,'local');
  assert.equal(trials.apply(target,prior),prior);
  trials.rank(menu,interpret);
  assert.equal(c.ranked,1);assert.equal(c.reranked,1);
  assert.equal(c.applied,0);
  trials.observe([outcome(target,{local:false})]);
  assert.equal(c.worse,1);assert.equal(c.contradicted,1);
});
test('the observer has no right to choose an action or replace an existing plan',()=>{
  const a=configuration('factoredwatchcontext'),b=configuration('factoredrevisecontext');
  assert.ok(a.contextTrials&&b.contextTrials&&a.contextLenses);
  assert.equal(a.applyContext,false);
  assert.equal(b.applyContext,true);
  const {trials,c}=setup();
  const current={p:{},c:{d:1},claims:[source]};
  assert.equal(trials.prepare({},current,[{command:{d:1}}],7,x=>x,false,interpret),undefined);
  assert.equal(c.frames,1);assert.equal(c.protected,1);
  assert.equal(c.excluded,1);assert.equal(c.informative,0);
});
