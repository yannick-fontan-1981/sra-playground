import assert from 'node:assert/strict';
import {arena} from './transfer-registers.mjs';
import {obstructionTest,closingTest} from '../../src/gsa/factors/response-timing.mjs';
import {fragileSuffix} from '../../src/gsa/factors/ordered-interventions.mjs';
import {initialState} from '../../src/gsa/factors/instructions.mjs';

export function deadlineTrials(){
  let obstructions=0,harmless=0,matched=0,insufficient=0,stock=0,early=0;
  for(const swap of [false,true])for(const dx of [-1,1])for(const dy of [-1,1])for(const ink of [3,11,23])
    for(const scale of [1,2,3])for(const order of [false,true]){
      const v=(x,y)=>swap?[dy*y*scale,dx*x*scale]:[dx*x*scale,dy*y*scale];
      const steps=[v(-1,0),v(1,0),v(0,1),v(0,-1)];
      let points=Array.from({length:15},(_,j)=>v(j%5,Math.floor(j/5)));
      if(order)points=points.reverse();
      const field=arena(points,[v(2,0),v(0,0)],[[ink],[ink+1,ink+2]],{ink,steps,risks:[v(1,2)]});
      field.capacity=1;
      const r=obstructionTest(field,initialState(field));
      assert.deepEqual(r.first.map(k=>points[k]),[v(0,1),v(1,1)]);
      assert.equal(r.second[0],-1);assert.deepEqual(points[r.second[1]],v(2,2));
      obstructions++;
      assert(!obstructionTest({...field,risks:new Set()},initialState(field)));harmless++;
    }
  for(const n of [1,2,3,5,8,12])for(const d of [[1,0],[0,1],[-1,-1],[1,-1]])
    for(const ink of [0,10,28]){
      const p=i=>d.map(v=>v*i),points=Array.from({length:n+2},(_,i)=>p(i-1));
      const field=arena(points,[p(0),p(-1)],[[ink+2],[ink]],{steps:[d,p(-1)],ink,risks:[p(n)]});
      field.capacity=n+1;
      const pair=closingTest(field,initialState(field));
      assert(pair&&pair.prior.length===n&&pair.unsafe.word.at(-1)===ink);
      matched++;
      assert(!closingTest({...field,capacity:n},initialState(field)));insufficient++;
    }
  // After a delivery, consuming the last unit of a reserve can still
  // invalidate a batch. An immediate credit makes this impossible.
  for(let n=1;n<=32;n++)for(const unit of [1,2,5]){
    const options={accepted:x=>x>0,step:(x,t)=>x+t,key:x=>x,controls:()=>[0,-unit]};
    const threshold=fragileSuffix(n*unit,options,n);
    assert.equal(threshold.word.length,n-1);assert.equal(threshold.unsafe,-unit);stock++;
    assert(!fragileSuffix(n*unit,{...options,controls:()=>[]},n));early++;
  }
  return {obstructions,harmless,matched,insufficient,stock,early};
}
