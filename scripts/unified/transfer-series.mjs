import assert from 'node:assert/strict';
import {growth,perturbation} from '../../src/gsa/factors/field-tests.mjs';
import {compositionRule,combineFields,conclusion} from '../../src/gsa/factors/phrases.mjs';
import {sameSequence,indices} from '../../src/gsa/factors/collections.mjs';

function tile(a,b,points){
  const tokens=indices(a*b).map(j=>Number(points.includes(j)));
  return {patch:{a,b,tokens},colors:[1],mass:points.length};
}
export function siteSeries(){
  let cases=0,improved=0,lost=0,ruled=0,kept=0,unclear=0;
  for(const width of [2,3,4,5])for(const height of [3,4])
    for(const dx of [1,2])for(const dy of [1,3])for(const reflect of [1,-1])
      for(const swap of [true,false])for(const skip of [0,1]){
        const w=width*dx+2,h=height*dy+2,a=swap?h:w,b=swap?w:h;
        const points=[];
        for(let row=0;row<height;row++)for(let col=0;col<width;col++){
          const x=1+dx*(reflect===1?col:width-1-col),y=1+row*dy;
          points.push(swap?x*a+y:y*a+x);
        }
        const n=2*width+skip;
        const history=points.slice(0,n).map((_,i)=>tile(a,b,points.slice(0,i+1)));
        const forecast=growth(history);assert.equal(forecast.index,points[n]);
        const actual=tile(a,b,points.slice(0,n+1));
        const misplaced=tile(a,b,[...points.slice(0,n),0]);
        const missing=tile(a,b,[0,...points.slice(1,n+1)]);
        const options=swap?[actual,misplaced,missing]:[misplaced,missing,actual],answer=options.indexOf(actual);
        const before=conclusion(history,options)?.index,after=conclusion(history,options,{fieldTests:true})?.index;
        if(before!==answer&&after===answer)improved++;
        if(before===answer&&after!==answer)lost++;
        if(after===answer)kept++;
        const moved=history.with(n-1,missing);
        if(!growth(moved))ruled++;
        const truncated=history.slice(0,width+1);
        if(!growth(truncated))unclear++;
        cases++;
      }
  return {cases,improved,lost,kept,ruled,unclear};
}

// Construct two indistinguishable processes, then actually intervene on
// the most recent pair of inputs. The label is never given to the learner.
export function equivalentRules(){
  let pairs=0,checked=0,split=0,failures=0;
  for(let h=0;h<16;h++)for(const n of [4,7,13,23,47])for(let shift=0;shift<4;shift++){
    const x=indices(n).map(i=>Math.floor((i+shift)%4/2)),y=indices(n).map(i=>(i+shift)%2);
    const apply=(a,b)=>a.map((u,i)=>(h>>(2*u+b[i]))&1);
    const z=apply(x,y);
    if(!sameSequence(apply(y,z),x)||!sameSequence(apply(z,x),y))continue;
    const series=[x,y,z,x,y];
    const law=compositionRule(series);
    if(!law)continue;
    const test=perturbation(series,3,law.table,combineFields);
    pairs++;assert.equal(test.status,'open');assert.deepEqual(test.common,z);
    if(!test.probe)continue;
    const {term,index,to,composed,unchanged}=test.probe;
    const edit=series.with(term,series[term].with(index,to));
    for(const useMemory of [true,false]){
      const seen=useMemory?edit[2]:apply(edit[3],edit[4]);
      checked++;
      if(!sameSequence(seen,useMemory?unchanged:composed))failures++;
      if(!sameSequence(seen,useMemory?composed:unchanged))split++;
    }
  }
  return {pairs,checked,split,failures};
}
