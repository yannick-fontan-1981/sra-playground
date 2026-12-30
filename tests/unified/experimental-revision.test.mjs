import {test} from 'node:test';
import assert from 'node:assert/strict';
import {answerTest,inventTest,representatives,extraOffers} from '../../src/gsa/factors/experimental-revision.mjs';
import {check} from '../../scripts/unified/effect-of-answer.mjs';

const p={left:'up/permission',mode:'single'};
const offer=(name,x)=>({values:[name],forecasts:x.map(v=>new Map(v?[[p.left,2]]:[]))});
const cube=Array.from({length:8},(_,j)=>[!!(j&1),!!(j&2),!!(j&4)]);
test('an extra operation cannot repeat an offered input or consult a hidden law',()=>{
  const row=matrix=>({matrix:[matrix]});
  const initial=[0],values=[[0,0],[1,0],[0,1],[1,1]];
  const rules=[row([1,0]),row([1,1]),row([0,1]),row([0,1]),row([1]),{...row([1,2]),bias:[3]}];
  const held=representatives('projection',{initial,values,rules});
  assert.equal(held.length,3);
  const models=held.slice(0,2).map(t=>t.law);
  const extras=extraOffers('projection',values,initial,models);
  assert(extras.length>1);
  const keys=new Set(values.map(x=>JSON.stringify(x)));
  for(const t of extras){
    const key=JSON.stringify(t.values);
    assert(!keys.has(key));keys.add(key);
    assert.equal(t.forecasts.length,2);
  }
  assert.throws(()=>extraOffers('projection',values,initial,[]));
});
test('an unanswered probe returns the prior, even in a dispute',()=>{
  const j=4,received=cube.flatMap(([x,y],i)=>i===j?[]:[x===y]);
  const row=offer('new',cube[j]);
  const q=inventTest(cube,j,received,p,[row,row],1);
  assert.equal(q.revised,true);assert.equal(q.prior,false);
  assert.equal(q.disputes,1);
  assert(q.select.nearest);assert.equal(q.select.fresh,undefined);
  assert.deepEqual(answerTest(q,q.select.first,null),{vote:false,refit:false});
  assert.equal(answerTest(q,q.select.first,true).vote,true);
  assert.equal(answerTest(q,q.select.first,false).vote,false);
  assert.throws(()=>answerTest(q,q.select.first,'yes'));
  assert.throws(()=>inventTest(cube,j,received,p,[row],0));
  assert.throws(()=>inventTest(cube,j,received,p,[offer('bad',[true])]));
  assert.equal(inventTest(cube,j,received.map(()=>false),p,[row]),undefined);
});
test('simulating both possible answers forecasts a change before receiving any answer',()=>{
  const j=4,prior=cube.flatMap(([x,y],i)=>i===j?[]:[x===y]);
  const q=inventTest(cube,j,prior,p,[offer('new',cube[j])]);
  const response=q.select.changes;
  assert(response);
  assert.notEqual(answerTest(q,response,false).refit,answerTest(q,response,true).refit);
  assert.equal(!!q.select.distinct,false);
});
test('a shuffled answer preserves each group marginal and excludes constant cells',()=>{
  const event={id:'x',key:'x',formula:'a',prior:false,challenger:true,testPrior:false,first:false};
  const all=[true,false,true,false].map(answer=>({...event,answer,correct:answer,vote:answer}));
  const result=check(all.concat({...all[0],id:'y'}));
  assert.equal(result.right,5);assert.equal(result.problems,1);
  assert.equal(result.bySource.varied,4);
  assert.equal(result.bySource.mean,3);assert.equal(result.bySource.gap,2);
});
