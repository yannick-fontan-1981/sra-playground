import assert from 'node:assert/strict';
import {crossingLaws} from '../../src/gsa/factors/crossing-laws.mjs';
import {modulo,sorted} from '../../src/gsa/factors/collections.mjs';

export function crossingTrials(){
  let cases=0,rejected=0,nonidentifiable=0,moving=0,asymmetric=0,around=0;
  for(const size of [undefined,7,8,11,17])for(const at of [0,3,6])
    for(const va of [-3,-1,1,2])for(const vb of [-2,-1,1,3]){
      const wrap=x=>size?modulo(x,size):x;
      const origin=t=>[wrap(at+t*va),wrap(at+t*vb)];
      if([-2,-1].some(k=>origin(k)[0]===origin(k)[1]))continue;
      const generators=[
        t=>origin(t),t=>origin(t).reverse(),t=>origin(-t),()=>[at],
        t=>[wrap(at+t*va)],t=>[wrap(at+t*vb)]
      ];
      for(const labeled of [false,true])for(const [k,generate]of generators.entries()){
        const m=crossingLaws(origin(-2),origin(-1),at,{size,labeled});
        const display=t=>{
          const v=generate(t);
          if(v[0]===v[1])return [v[0]];
          return labeled?v:sorted(v);
        };
        const x=m.test([4,3,2,1],display,5);
        assert(x.live.length);assert.deepEqual(x.wanted,display(5));
        assert.equal(x.tested[0].t,1);
        if(x.live.length>1){assert(!labeled);nonidentifiable++}
        if(k>3)moving++;
        if(va!==-vb)asymmetric++;
        if(size)around++;
        const censored=m.test([1,2],()=>undefined,3);
        assert.equal(censored.wanted,null);assert(!censored.contradiction);
        if(m.test([1],()=>[at+27,at+71],3).contradiction)rejected++;
        cases++;
      }
    }
  return {cases,rejected,nonidentifiable,moving,asymmetric,around};
}
