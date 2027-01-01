import assert from 'node:assert/strict';
import test from 'node:test';
import {describe,observe,profile,predicates,residual} from '../../src/gsa/knowledge/common/service-interval.mjs';

function direct(series){
  const last=series.at(-1);
  return {available:last.length>0,continuous:series.every(t=>t.length>0),
    linked:series.every((t,j)=>t.some(x=>!j||series[j-1].includes(x))),
    constant:series[0].some(x=>series.every(t=>t.includes(x))),
    returns:series[0].some(x=>last.includes(x)),
    fresh:last.some(x=>!series[0].includes(x)),shared:series.some(t=>t.length>=2)};
}
const sets=[[],[7],[9],[7,9]];
function* tuples(list,n,prefix=[]){
  if(!n){yield prefix;return}
  for(const item of list)yield* tuples(list,n-1,[...prefix,item]);
}
test('all three-observation histories with two possible holders, including partially concealed facts',()=>{
  const observations=sets.flatMap(possible=>sets.filter(a=>a.every(i=>possible.includes(i))).map(certain=>({certain,possible})));
  let count=0;
  for(const n of [1,2,3])for(const series of tuples(observations,n)){
    const ways=series.reduce((all,{certain,possible})=>all.flatMap(previous=>sets
      .filter(v=>v.every(x=>possible.includes(x))&&certain.every(x=>v.includes(x)))
      .map(v=>[...previous,v])),[[]]).map(direct);
    const expected=Object.fromEntries(predicates.map(k=>[k,ways.every(v=>v[k]===ways[0][k])?ways[0][k]:null]));
    assert.deepEqual(profile(series),expected);
    count++;
  }
  assert.equal(count,819);
});
test('substituting a role does not establish permanent identity or overlap',()=>{
  assert.deepEqual(profile([[9],[7]]),{available:true,continuous:true,linked:false,constant:false,
    returns:false,fresh:true,shared:false});
  assert.deepEqual(profile([[9],[9,7],[7]]),{available:true,continuous:true,linked:true,constant:false,
    returns:false,fresh:true,shared:true});
  const interrupted=profile([[7],[],[7]]);
  assert(interrupted.returns&&!interrupted.constant&&!interrupted.continuous);
  const uncertain=profile([[9],{certain:[],possible:[9]},[9]]);
  assert(uncertain.available&&uncertain.returns);
  assert.equal(uncertain.continuous,null);
  assert.equal(uncertain.constant,null);
  assert.throws(()=>profile([[7,7]]));
  assert.throws(()=>profile([{certain:[7],possible:[]}]));
  assert.throws(()=>profile([]));
});
test('a requested residual preserves the ability to predict all one-step extensions',()=>{
  for(const need of predicates){
    const memory=new Map();
    for(const seq of tuples(sets,4)){
      const span=seq.reduce(observe,undefined);
      const key=JSON.stringify([seq[0],seq.at(-1),residual(span,[need])]);
      const predictions=sets.map(next=>describe(observe(span,next))[need]);
      if(memory.has(key))assert.deepEqual(memory.get(key),predictions);
      memory.set(key,predictions);
    }
  }
});
