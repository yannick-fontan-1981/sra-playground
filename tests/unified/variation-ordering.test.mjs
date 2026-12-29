import test from 'node:test';
import assert from 'node:assert/strict';
import {rankMeasurements,elementary,indexExperiments,transfer,library} from '../../src/gsa/factors/variations/analogy.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {MaterialAnalogies,arbitrationCounts} from '../../src/gsa/factors/variations/situations.mjs';

const forecasts=(rows,known,options)=>rankMeasurements(transfer(indexExperiments(rows),known,3,options),known,3,options)
  .map(t=>[t.value,t.prior]);
const source=(axis,series)=>({axis,channels:[{field:'reading',series}]});
test('even a hundred copies of one reading cannot overpower a distinct question',()=>{
  const one=source('a',[0,1,1,0]),two=source('b',[0,1,1,2]),three=source('b',[0,1,1,1]);
  const expected=forecasts([one,two,three],[0,1,1]);
  assert.deepEqual(forecasts([two,three,...Array(100).fill(one)],[0,1,1]),expected);
  assert.deepEqual(forecasts([one,two,...Array(20).fill(three)],[0,1,1]),expected);
  assert.deepEqual(expected,[[1,.5],[0,1/3],[2,1/6]]);
});
test('a novel quantity competes at cold start before feedback without using the missing value',()=>{
  assert.deepEqual(elementary([0,1,2],3),{median:1,additive:3,simple:3});
  const run=known=>rankMeasurements(transfer(library(2),known,3),known,3);
  const answer=run([0,1,2,null]);
  assert.equal(answer[0].value,3);
  assert.deepEqual(run([0,1,2,843]).map(t=>t.value),answer.map(t=>t.value));
  assert(!forecasts([source('a',[0,1,2,4])],[0,1,2],{maximum:2}).length);
  assert.equal(forecasts([source('a',[0,1,2,4])],[0,1,2])[0][0],3);
});
test('a validated effect can overturn the new prior without changing the previous policy',()=>{
  const create=ordering=>{
    const q=new MaterialAnalogies(undefined,undefined,undefined,undefined,ordering);
    for(const [cell,value] of [0,1,2].entries())q.record({name:'roles',cell},value,'ref'+cell);
    return q;
  };
  const test={name:'roles',cell:3},a=create(arbitrationCounts()),b=create();
  const prior=a.imagine(test,100),control=b.imagine(test,100);
  assert.equal(prior.projections[0].value,3);
  assert.equal(control.projections[0].value,2);
  const alternative=prior.projections.find(t=>t.value===1);
  a.lessons.set(alternative.key,{hit:3,n:3});
  a.lessons.set(prior.projections[0].key,{hit:0,n:3});
  const reconsidered=a.imagine(test,100);
  assert.equal(reconsidered.projections[0].value,1);
  assert.deepEqual(configuration('factoredorderedanalogieswithoutorderedanalogies'),configuration('factoredlikeness'));
});
