import test from 'node:test';
import assert from 'node:assert/strict';
import {matchRight,scoring} from '../../scripts/unified/contrast-results.mjs';
import {ports} from '../../scripts/unified/affinity-inventory.mjs';
import {firstRejected} from '../../scripts/unified/binding-break.mjs';

test('equal budget at the first right withdrawal includes prior monitoring costs and the forecast',()=>{
  const a={seed:9,opening:'o',events:[{proof:{command:{d:2},forecasts:['probe']}},
    {proof:{command:{d:1},cost:{n:2},forecasts:['shift']},before:{n:4}}]};
  const b=structuredClone(a);
  const p=b.events.at(-1).proof;
  delete p.command;p.lack='choice-right-withheld';
  assert(matchRight(a,b,1));
  for(const t of [{cost:{n:1}},{forecasts:['mark']}]){
    const bad=structuredClone(b);Object.assign(bad.events.at(-1).proof,t);
    assert.throws(()=>matchRight(a,bad,1));
  }
  const change=structuredClone(b);change.events[0].proof.command.d=1;
  assert.throws(()=>matchRight(a,change,1));
  assert.equal(scoring([[],[]]).any,0);
});
test('the examination retains provenance, a tie and a constant answer as different reasons',()=>{
  const pairs=(a,b)=>[a,b].flatMap(([v,w],key)=>[v,w].map((y,origin)=>({origin,key,y})));
  assert.equal(firstRejected(pairs([1,0],[1,0])),'tie');
  assert.equal(firstRejected(pairs([1,1],[1,1])),'constant');
  const unique=pairs([1,1],[0,0]).map(x=>x.key?{...x,origin:0}:x);
  assert.equal(firstRejected(unique.slice(0,3),true),'no-economy');
  assert.equal(firstRejected(unique),'one-origin');
  assert.equal(firstRejected(unique,true),'qualified');
  assert.equal(firstRejected(pairs([1,1],[0,0])),'qualified');
});
test('ports count producers other than self and distinguish a named term from a shared type',()=>{
  const x={id:'x',effect:{type:'s'},output:'a'},y={...x,id:'y',output:'b'};
  const count=ports({rules:[x,y]});
  assert.deepEqual(count(x,{name:'a',type:'s'}),{term:0,type:1});
  assert.deepEqual(count(x,{name:'b',type:'s'}),{term:1,type:1});
});
