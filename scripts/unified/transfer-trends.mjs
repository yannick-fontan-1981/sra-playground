import assert from 'node:assert/strict';
import {cadence,flux} from '../../src/gsa/factors/trends.mjs';
import {indices,modulo} from '../../src/gsa/factors/collections.mjs';

export function holdingTrials(){
  let runs=0,next=0,interior=0,checked=0,unknown=0;
  for(let width=2;width<=7;width++)for(const phase of indices(width))
    for(const rate of [-3,-1,1,2])for(const modulus of [5,7,17]){
      const sequence=indices(width*6-phase).map(i=>modulo(3+rate*Math.floor((i+phase)/width),modulus));
      for(const gap of [sequence.length-1,sequence.length-width,2*width-phase+1]){
        const input=gap===sequence.length-width?sequence.slice(0,gap+1):sequence;
        const p=cadence(input.with(gap,-77),gap,{numeric:true,modulus});
        runs++;
        if(!p){unknown++;continue}
        assert.deepEqual([p.duration,p.phase,p.wanted],[width,phase,sequence[gap]]);
        if(!p.witness.length)next++;
        if(gap<input.length-1)interior++;
        checked++;
      }
    }
  return {runs,checked,next,interior,unknown};
}
export function flowTrials(){
  let flows=0,isolated=0,constantSum=0,leaks=0;
  for(const rate of [1,2,4,7])for(let n=5;n<=11;n++)for(const reserve of [0,3])
    for(const invert of [false,true])for(const gap of [2,n-1]){
      const amounts=indices(n).map(k=>[(n-1-k)*rate+reserve,3+k*rate]);
      const [a,b]=[0,1].map(i=>amounts.map(pair=>pair[invert?1-i:i]));
      const p=flux(a.with(gap,0),b.with(gap,0),gap);
      assert.equal(p.rate,rate);assert.equal(p.from,Number(invert));
      assert.deepEqual(p.wanted,[a[gap],b[gap]]);
      flows++;
      const index=1,delta=a[index]?1:-1;
      const v=a.with(index,a[index]-delta);
      const altered=b.with(index,b[index]+delta);
      if(!flux(v,altered,gap))constantSum++;
      if(!flux(a,altered,gap))leaks++;
      for(const coupled of [false,true]){
        const x=p.experiment.attempt.slice();
        if(x[p.from]>=rate){x[p.from]-=rate;x[p.to]+=rate}
        else if(!coupled)x[p.to]+=rate;
        assert.deepEqual(x,coupled?p.experiment.coupled:p.experiment.independent);
        assert.notDeepEqual(x,coupled?p.experiment.independent:p.experiment.coupled);
        isolated++;
      }
    }
  return {flows,isolated,constantSum,leaks};
}
