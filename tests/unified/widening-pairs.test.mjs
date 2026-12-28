import test from 'node:test';
import assert from 'node:assert/strict';
import {factorial,interaction,population,recipients} from '../../src/gsa/factors/factorial.mjs';
import {planTrials,substitute,checkTrials} from '../../scripts/unified/widening-pairs.mjs';

test('all 81 two-factor tables agree with the independent indicator calculation',()=>{
  for(let i=0;i<81;i++){
    const rows=[0,1,2,3].map(p=>[Math.floor(i/3**p)%3]);
    const a=factorial(rows);
    const effect=population(rows).some(x=>x.contrast);
    assert.equal(!!a.dependent.length,effect);
    const renamed=rows.map(([k])=>[[20,8,5][k]]);
    assert.deepEqual(a,factorial(renamed));
  }
});
test('spatially separate effects, conserved totals and non-additive success are distinct',()=>{
  const a=factorial([[2,4],[2,3],[1,4],[1,3]]);
  assert.deepEqual(a.dependent,[]);assert.deepEqual(a.onlyFirst,[0]);assert.deepEqual(a.onlySecond,[1]);
  const b=[[1,2],[2,1],[2,1],[1,2]];
  assert.deepEqual(factorial(b).dependent,[0,1]);
  assert(population(b).every(t=>t.contrast===0));
  assert.equal(interaction([3,2,2,1]),0);
  assert.equal(interaction([1,0,0,0]),1);
  assert.equal(interaction([0,0,1,0]),-1);
  assert.equal(interaction([1,null,0,0]),undefined);
  assert.equal(factorial([[0],[1],[],[1]]),undefined);
  assert.deepEqual(factorial([[null],[0],[1],[2]]).missing,[0]);
});
test('a recipient responding under each direction can still depend on the initial selection',()=>{
  const result=recipients([[2,1],[2,3,1],[1],[1,3,4]]);
  assert.deepEqual(result.constant,[1]);assert.deepEqual(result.byChoice,[2]);
  assert.deepEqual(result.byAction,[3]);assert.deepEqual(result.dependent,[4]);
  assert.equal(recipients([[0],[1],null,[]]),undefined);
});
test('only adjacent decisions in the same scene can form an intervention',()=>{
  const trace={events:[{d:6},{d:1,credit:true},{d:2},{d:2},{d:'undo'},{d:2,credit:true}]};
  const record=trace.events.map((_,i)=>({units:[i],verdict:'supported'}));
  const trials=planTrials({trace,record});
  assert.deepEqual(trials.map(p=>p.i),[0,2]);
  assert(trials[0].reasons.includes('recipient'));
  assert(!trials[1].reasons.includes('recipient'));
  assert.equal(substitute({menu:[1,2,4],d:1}).action,4);
  assert.equal(substitute({menu:[1,7],d:1}),undefined);
  assert.throws(()=>checkTrials({code:'?',cases:[]}));
});
