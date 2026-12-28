import {range,sum,unique,sorted,same,mod,turns,cap,measure,compare,unambiguous,
  components,manhattan,add,subtract,rotate,bounds,normalize,frequencies,everyPair,
  groupBy,walk,route,neighbors,mutual,closure,subsets,combinations,pairs,run} from './core.mjs';
import {jointRequest} from './settlement.mjs';

export const conditionality={
  5: function restrictedRequest(a,b,n,settings){
    const t=jointRequest(a,b,settings);
    if(t.access===false)return;
    return measure('Ordre réalisable sous les contraintes',t.value,1,
      {départ:t.opening,demandes:t.needed,ordreInverse:t.swapped});
  },
};
