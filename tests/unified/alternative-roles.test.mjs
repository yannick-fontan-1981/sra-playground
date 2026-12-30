import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readings,probabilities,shortlist} from '../../src/gsa/factors/alternative-roles.mjs';
import {exercise} from '../../scripts/unified/hedge-roles.mjs';
import {dimensions} from '../../src/gsa/factors/recipient-model.mjs';
test('two views keep one shared command and one genuinely different proposal',()=>{
  const a=readings([3,1,2],[0,5,1]);
  assert.deepEqual(shortlist(a,3,[2,1,0]),[0,1,2]);
  const b=readings([3,1,2],[5,3,1]);
  assert.deepEqual(shortlist(b,5,[2,1,0]),[0,1,2]);
  assert.equal(a.posterior.reduce((u,v)=>u+v,0),1);
  assert.deepEqual(probabilities([1e4,1e4]),[.5,.5]);
  assert.throws(()=>readings([1,2],[1]));
});
test('first choice ties are decided independently from the index of the demonstrated action',()=>{
  const a=readings([1,1],[0,1]);
  assert.deepEqual(shortlist(a,1,[0,1]),[0]);
  assert.deepEqual(shortlist(a,1,[0,1],true),[1]);
  const t={record:{kind:'point.point',base:[],end:[],change:[]}};
  const run=label=>exercise({options:[t,t],label},new Float64Array(dimensions),
    {repeats:16,limits:[1,2]},()=>.75);
  const x=run(1),y=run(0);
  assert.equal(x.scores.reserve[0]+y.scores.reserve[0],1);
  assert.equal(x.scores.reserve[1],1);
  assert.equal(run(-1).scores.union[1],0);
  assert.deepEqual(x.scores.observed,[.5,1]);
});
