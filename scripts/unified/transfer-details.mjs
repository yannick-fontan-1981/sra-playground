import assert from 'node:assert/strict';
import {FeatureRemovals} from '../../src/gsa/factors/counterparts.mjs';
// Records with correlated fields, optional duplicates, absent positives,
// and competitors at Hamming distances one and two. No grid assumptions.
export function detailTrials(){
  let samples=0,cuts=0,ties=0,critical=0,absent=0,unchanged=0;
  const seen=new Set();
  for(const size of [2,4,7,9,17,37,73])for(let seed=0;seed<48;seed++){
    const ref=Array.from({length:size},(_,i)=>(i*7+seed)%5);
    const items=[];
    if(seed%4!==0)items.push(ref.slice());
    if(seed%4===3)items.push(ref.slice());
    const n=2+seed%16;
    for(let j=0;j<n;j++){
      const t=ref.slice(),k=(seed*11+j*j)%size;
      t[k]+=1;
      if((j+seed)%3===0)t[(k+1)%size]+=2;
      items.push(t);
    }
    const trial=new FeatureRemovals(size);
    for(const [id,t]of items.entries())trial.add(id,t.flatMap((v,j)=>v===ref[j]?[]:[j]));
    const summary=trial.evaluate();
    if(summary.baseline.length>1)ties++;
    if(!summary.baseline.length)absent++;
    const essential=[];
    for(let i=0;i<size;i++){
      const matches=items.flatMap((t,id)=>t.every((v,k)=>k===i||v===ref[k])?[id]:[]);
      assert.equal(summary.counts[i],matches.length);
      const add=matches.filter(id=>!summary.baseline.includes(id));
      assert.deepEqual(summary.newMatches.find(t=>t.feature===i)?.extra??[],add);
      if(summary.baseline.length===1&&add.length){essential.push(i);critical++;seen.add(i)}
      if(!add.length)unchanged++;
      cuts++;
    }
    assert.deepEqual(summary.essential,essential);
    samples++;
  }
  return {samples,cuts,ties,critical,absent,unchanged,positions:seen.size};
}
