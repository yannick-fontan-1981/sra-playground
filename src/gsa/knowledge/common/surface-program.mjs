import {geometry} from './surface-facts.mjs';
import {examine} from './motion-bounds.mjs';
import {checkRoute,meter,search} from './surface-search.mjs';

export function realize(items,ctx,settings){
  const x=items[0].relation,{previous,cost,memo}=ctx;
  const ledger=meter(cost),{stats}=ledger;
  const {encountered,...shape}=x.pool;
  const signature=JSON.stringify([x.places.length,shape]);
  const result={offers:[],attempts:[stats]};
  if(!ledger.pay(signature.length))return result;
  if(memo.ground?.signature!==signature){
    if(!ledger.pay(7*x.places.length))return result;
    memo.ground={signature,g:geometry(x)};
  }
  const g=memo.ground.g;
  if(x.laws.some(row=>!row.length||row.length>30))return {...result,lack:'unknown-capability-domain'};
  let offer;
  if(!settings.noContinuation&&previous?.legs?.[0]?.after){
    offer=checkRoute(g,x,previous.legs,items,ctx,ledger,settings);
    stats.resumed=!!offer;
  }
  if(!offer&&!stats.cut){
    const need=examine(x,g,items,cost,ledger,settings);
    if(!need)return {...result,lack:'unknown-demand'};
    const legs=search(g,x,need,ctx,ledger,settings);
    if(legs)offer=checkRoute(g,x,legs,items,ctx,ledger,settings);
  }
  if(offer&&cost.available>=4&&cost.open())
    result.offers.push({...offer,revalidated:stats.resumed});
  if(!result.offers.length)result.lack='unrealized-mobility';
  return result;
}
