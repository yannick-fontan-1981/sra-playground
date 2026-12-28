import {range,sum,unique,sorted,same,mod,turns,cap,measure,compare,unambiguous,
  components,manhattan,add,subtract,rotate,bounds,normalize,frequencies,everyPair,
  groupBy,walk,route,neighbors,mutual,closure,subsets,combinations,pairs,run} from './core.mjs';
import {repair} from './settlement.mjs';

export const inversion={
  48: function reverseWork(a,b,n,settings){
    const r=repair(a,b,settings);
    if(r.access===false)return;
    const target=[r.opening[0],r.applied[1]];
    return measure('Réglage restauré et contribution acquise',r.restored,target,{action:r.applied,retours:r.reversed});
  },
};
