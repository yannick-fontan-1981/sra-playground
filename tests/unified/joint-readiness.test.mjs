import test from 'node:test';
import assert from 'node:assert/strict';
import {connect,evaluate,review} from '../../scripts/unified/joint-readiness.mjs';

const entry=(i,changes={})=>({i,code:'x',level:1,remaining:3-i,methods:Object.fromEntries(
  ['free','given'].flatMap(arm=>['unconditional','both'].map(name=>[arm+'/'+name,
    {budget:true,id:'pair',initial:true,won:true,second:true,required:true,...changes}])) )});
const frame=(i,a,b)=>({i,signals:{1:{local:a},2:{local:b}}});
const views=[{code:'x',records:[frame(0,1,0),frame(1,1,1),frame(2,0,0)]}];
const signal='local/fixed';

test('before preparing, the following frame cannot cause a call',()=>{
  const both=[entry(0),entry(1)];
  const free=connect(both,views,'free'),given=connect(both,views,'given');
  assert.deepEqual(free.map(t=>t.facts.has(signal)),[false,true]);
  assert.deepEqual(given.map(t=>t.facts.has(signal)),[true,false]);
  assert.equal(evaluate(free,false,signal).first.correct,1);
  assert.equal(evaluate(given,false,signal).first.correct,0);
});
test('a conditional decision requires a paid, live, identical first operation',()=>{
  assert.throws(()=>connect([entry(0,{initial:false})],[],'given'));
  for(const change of [{blocked:true},{early:true},{budget:false}]){
    assert.equal(connect([entry(0,change)],[],'given').length,0);
  }
  assert.equal(connect([entry(0,{early:true,second:false})],views,'free').length,1);
  const corrupt=entry(0);corrupt.methods['given/both'].id='other';
  assert.throws(()=>connect([corrupt],views,'given'));
});
test('the first call is chosen per historical level after applying each gate',()=>{
  const a=entry(0,{won:false,second:false,required:false});
  delete a.methods['free/both'];
  const rows=connect([entry(1),a,{...entry(0),level:2}],views,'free');
  const t=review(rows,[signal]);
  assert.equal(t.base.unconditional.first.calls,2);
  assert.equal(t.base.unconditional.all.credit,2);
  assert.equal(t.base.unconditional.first.credit,1);
  assert.equal(t.base.both.first.credit,2);
  assert.equal(t.result[signal].unconditional.first.credit,1);
  assert.equal(t.result[signal].both.first.credit,1);
  assert.equal(t.result[signal].interaction,-1);
});
