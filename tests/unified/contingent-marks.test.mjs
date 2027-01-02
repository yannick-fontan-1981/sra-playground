import test from 'node:test';
import assert from 'node:assert/strict';
import {contingentMarks,reassignment,relief} from '../../src/gsa/knowledge/common/contingent-marks.mjs';
import {verifyPricing} from '../../scripts/unified/transmission/room.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {paired,contrast,contingency} from '../../scripts/unified/transmission/contingency.mjs';
import {validateLessons} from '../../src/gsa/knowledge/common/extended-lessons.mjs';

function scene(){
  const a=Array(4).fill(5),b=Array(4).fill(2);
  const g={conditions:[{plates:[0],linked:[]}],gates:[],cells:[
    {center:5},{center:5,corner:5,ends:b,vertices:a},{center:2,flat:true}],
    step:[[],[-1,2,-1]],tones:[4],floor:6,border:9};
  return {g,s:{threats:[1]}};
}

test('similar colour alone cannot move an independent object to the access hypothesis',()=>{
  const {g,s}=scene();
  assert.deepEqual(contingentMarks(g,s,0),[1]);
  g.cells[2].flat=false;
  assert.deepEqual(contingentMarks(g,s,0),[]);
  assert.deepEqual(contingentMarks(g,s,0,{hueOnly:true}),[1]);
  g.cells[2].flat=true;
  g.conditions.push({plates:[1],linked:[]});
  assert.deepEqual(contingentMarks(g,s,0),[]);
  g.conditions.pop();
  g.tones.push(5);
  assert.deepEqual(contingentMarks(g,s,0),[]);
});

test('a missing observation or unaffordable projection leaves the incumbent intact',()=>{
  const {g,s}=scene(),x={m:{g,state:s}},copy=structuredClone(x);
  const test=reassignment({}),t={released:[0]},price={assess:n=>!n};
  test(x,t,{},[],price);
  assert.equal(t.transfer,undefined);
  test(x,Object.assign(t,{measured:true}),{w:4,h:3},[],price);
  assert.equal(t.transfer.status,'incomplete');
  assert.deepEqual(x,copy);
});

function survey(options={},supply=[4,8],cap=Infinity,away=false){
  const g={w:5,count:25,conditions:[{plates:[6],linked:[{i:away?2:10}]}]};
  const routes={6:{charges:[11]},18:{walk:[9,11,10,15,18],charges:[11,15]},
    19:{walk:[9,11,10,15,19],charges:[11,15]}};
  const need={sites:[18,19],task:{law:{}},walk:{to:p=>routes[p]}};
  let bill=0;
  const ledger={stats:{},pay:n=>(bill+=n)<=cap};
  const evaluate=relief(g,{state:{crates:supply}},need,{},ledger,options);
  return {evaluate,stats:ledger.stats,bill:()=>bill};
}

test('joint consumption counts a shared crossing once and distinguishes its identity',()=>{
  const {evaluate,stats}=survey();
  assert.deepEqual(stats.replacement.charges,[11,15]);
  const covered={crates:[1],mirrors:[6],bridges:[11]};
  assert.equal(evaluate(covered,4),4);
  assert.equal(evaluate({...covered,bridges:[3]},4),30);
  assert.equal(stats.replacement.risks,1);
  assert.deepEqual(stats.replacement.first.unmet,[11,15]);
  assert.equal(evaluate({...covered,bridges:[3],crates:[1,7]},4),4);
  assert.equal(evaluate({...covered,crates:[],bridges:[11,15]},4),4);
  assert.equal(survey({},[2]).evaluate,undefined);
  assert.equal(survey({},[1,6],Infinity,true).evaluate,undefined);
});

test('a mobile can relieve a carrier only once the site is accessible to the project',()=>{
  const state={crates:[4],mirrors:[7],bridges:[11]};
  assert.equal(survey().evaluate(state,2),3);
  assert.equal(survey({onlyReservation:true}).evaluate(state,2),2);
  assert.equal(survey().evaluate({...state,crates:[4,5],bridges:[]},2),2);
  assert.equal(survey({earlyRelief:true}).evaluate({...state,crates:[4,5],bridges:[]},2),3);
});

test('withholding the ranking contribution preserves costs and the diagnosed shortage',()=>{
  const live=survey(),muted=survey({observeRelief:true});
  for(const sample of [{crates:[1],mirrors:[],bridges:[12]},
      {crates:[3],mirrors:[5],bridges:[11]},{crates:[],mirrors:[6],bridges:[11]}]){
    live.evaluate(sample,3);
    assert.equal(muted.evaluate(sample,3),3);
    assert.deepEqual(live.stats,muted.stats);
    assert.equal(live.bill(),muted.bill());
  }
  assert.equal(survey({},[1,2],1).evaluate,undefined);
});

test('the paired student receives only its canonical contract and accounting remains sealed',async()=>{
  assert.equal(contingency.length,69);
  assert.deepEqual(paired.active,contrast.combined);
  assert.deepEqual(paired.previous,contrast.previous);
  assert.deepEqual(validateLessons(contingency),contingency);
  const {receipt}=await detached('term-inquiry');
  verifyPricing(receipt);
  const fake=structuredClone(receipt);
  fake['gsa/knowledge/common/surface-inquiry.mjs'].hash='other';
  assert.throws(()=>verifyPricing(fake));
});
