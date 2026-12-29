import test from 'node:test';
import assert from 'node:assert/strict';
import {frameMap,expandFrames,gradeFrames,describeFrames,frameCounts} from '../../src/gsa/factors/contrast-frames.mjs';
import {indexExperiments,library,transfer,rankMeasurements} from '../../src/gsa/factors/variations/analogy.mjs';
import {verify} from '../../scripts/unified/variation-frames.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
const maps=[0,1,2,3].flatMap(m=>[frameMap(m,false),frameMap(m,true)]);
const series=[1,10,21,132];
const table=indexExperiments([{id:'axis',axis:'transformation',channels:[{field:'reading',series}]}]);
const empty=indexExperiments([]);

test('Only swaps and reversals that preserve the two-factor square are admitted',()=>{
  assert.equal(new Set(maps.map(t=>t.join())).size,8);
  for(const order of maps){
    assert.equal(new Set(order).size,4);
    for(let i=0;i<4;i++)assert.equal(order[i]^3,order[i^3]);
  }
});
test('The withheld reading is inaccessible in every reference frame, even under reversed polarity',()=>{
  for(const order of maps)for(const sign of [1,-1])for(let i=0;i<4;i++){
    const values=[];
    order.forEach((to,j)=>values[to]=500+2*series[j]*sign);
    const expected=values[i];
    Object.defineProperty(values,i,{get(){throw Error('Inspection of the fourth value')}});
    const r=expandFrames(()=>table,2,values,i,1000,[2]);
    assert(r.outcomes.signed.options.includes(expected));
    assert.equal(r.outcomes.together.options.length,new Set(r.outcomes.together.options).size);
    if(sign===1)assert(r.outcomes.square.options.includes(expected));
  }
});
test('Transport across scale and exchange together can supply a genuinely missing candidate',()=>{
  const values=[1,21,10,null];
  const r=expandFrames(n=>n===2?empty:table,2,values,3,160,[2,5,5]);
  assert(!r.outcomes.signed.options.includes(132));
  assert(!r.outcomes.scales.options.includes(132));
  assert(r.outcomes.together.options.includes(132));
  const counts=frameCounts();gradeFrames(counts,r,132);verify(describeFrames(counts));
  assert.equal(counts.togethernewAdded,1);
  const below=expandFrames(()=>table,2,values,3,131,[2]);
  assert(!below.outcomes.together.options.includes(132));
});
test('Original answers and cold ordering remain unchanged when all controls are measured',()=>{
  for(const values of [[1,1,3,null],[4,0,2,null],[1,4,2,null],[8,7,1,null]]){
    const baseline=transfer(library(3),values,3);
    const ranking=rankMeasurements(baseline,values,3);
    const result=expandFrames(library,3,values,3,Infinity,[2,3,4]);
    assert.deepEqual(result.outcomes.original.options,baseline.map(t=>t.value));
    assert.equal(result.outcomes.original.first,ranking[0].value);
  }
  assert(configuration('factoredframecomparisons').frameComparisons);
  assert(!configuration('factoredframecomparisonswithoutframecomparisons').frameComparisons);
});
