// Auxiliary model of a temporary demand. The charge for a gap persists
// after deposit. A resource currently holding a separate access may be
// shared at other times. Never convert this suspicion into a hard veto.
import {marginal} from '../common/activation.mjs';

export function assessRoles({stock,charges,claims,required}){
  // Charge each physical object once even if several conditions refer to it.
  const relevant=new Set(required);
  const occupied=new Set(),useful=new Set();
  const holders=new Set(stock);
  for(const c of claims)for(const site of c.plates){
    if(!holders.has(site))continue;
    occupied.add(site);
    if(relevant.has(c))useful.add(site);
  }
  const spare=stock.length-new Set(charges).size;
  return {spare,active:occupied.size,engaged:useful.size,open:spare-occupied.size,
    free:spare-useful.size,necessary:required.length>0};
}

// The lower bound refers only to the relaxed walking model. Removing a
// route without increasing the bound does not prove the access useless.
export function consultation(g,state,need,claims,charges,ledger){
  const size=claims.reduce((n,c)=>n+c.linked.length+c.plates.length,0);
  if(!ledger.pay(2*size+claims.length+charges.length+state.crates.length+
     need.sites.length*g.count*(1+claims.length)))return;
  const projected=claims.map(c=>({plates:c.plates,gates:c.linked.filter(x=>!x.reversed).map(x=>x.i)}));
  const meter={pay:n=>ledger.pay(n),stats:{}};
  const picked=marginal(g,state,need,projected,meter,{});
  if(!picked)return;
  const summary=assessRoles({stock:state.crates,charges,claims:projected,required:picked});
  return {...summary,tests:meter.stats.marginal};
}

export function selectPressure(model,options){
  const watch=!options.ignoreOccupied;
  const route=!options.ignoreAlternative;
  const occupied=watch?(route?model.engaged:model.active):0;
  const relevant=!route||model.necessary;
  return {occupied,relevant,
    reserve:model.spare<=0,
    position:relevant&&model.spare-occupied<=0};
}
