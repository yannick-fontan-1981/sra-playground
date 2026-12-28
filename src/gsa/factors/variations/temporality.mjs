import {range,sum,unique,sorted,same,mod,turns,cap,measure,compare,unambiguous,
  components,manhattan,add,subtract,rotate,bounds,normalize,frequencies,everyPair,
  groupBy,walk,route,neighbors,mutual,closure,subsets,combinations,pairs,run} from './core.mjs';
import {reservation,handover} from './settlement.mjs';

export const temporality={
  6: function temporaryReservation(a,b,n,settings){
    const t=reservation(a,b,settings);
    return measure('Droit du réservataire à la livraison',t.value,1,
      t.log.map(t=>t.claims));
  },
  55: function continuousService(a,b,n,settings){
    const t=handover(a,b,settings);
    return measure('Service sans interruption',t.log.map(x=>x.right),t.log.map(()=>true),
      {occupations:t.log.map(x=>x.occupants),actifAuTerme:t.atEnd});
  },
};
