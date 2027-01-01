import {maintain} from './access-cuts.mjs';
import {regions} from './regional-access.mjs';
import {geometry} from './surface-facts.mjs';
import {examine} from './motion-bounds.mjs';
import {checkRoute,meter,search} from './surface-search.mjs';

// Reserve one fair search share for a possible combined project. Do
// not spend the remaining walks or use the untested contact as a success.
function compete(g,x,items,ctx,settings,stats){
  const {cost}=ctx;
  if(cost.budget.walks<2||cost.available<12)return;
  const ledger=meter(cost,true);
  const other=examine(x,g,items,cost,ledger,{...settings,noSampling:true});
  const legs=other&&!ledger.stats.cut&&search(g,x,other,ctx,ledger,settings);
  const offer=legs&&checkRoute(g,x,legs,items,ctx,ledger,settings);
  const {expanded,transitions,constraints,demand,specialization,cut}=ledger.stats;
  stats.competing={expanded,transitions,constraints,demand,specialization,cut,
    offered:!!offer,contacts:offer?.basis.filter(t=>t.contact).map(t=>t.contact)??[]};
  stats.expanded+=expanded;
  stats.transitions+=transitions;
  stats.constraints+=constraints;
  if(offer&&cost.available>=6&&cost.open()&&!settings.withhold)return offer;
}

export function realize(items,ctx,settings){
  const x=items[0].relation,{previous,cost,memo}=ctx;
  const ledger=meter(cost),{stats}=ledger;
  const {encountered,interference,...shape}=x.pool;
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
    const investigate=need.task.law.sample!=null;
    // A fixed hazard already defeats every relaxed walking assignment.
    // Keep the experiment and defer the alternative until the next reading.
    if(settings.defer&&need.demand.interference&&investigate)stats.deferred='incompatible-walking';
    if(settings.parallel&&investigate&&!stats.deferred){
      const alternative=compete(g,x,items,ctx,settings,stats);
      if(alternative)result.offers.push(alternative);
    }
    const prepared=settings.services&&maintain(g,x,need,ctx,ledger,settings);
    const sequence=prepared||(settings.split&&regions(g,x,need,ctx,ledger,settings));
    const legs=sequence||search(g,x,need,ctx,ledger,settings);
    if(legs)offer=checkRoute(g,x,legs,items,ctx,ledger,settings);
  }
  if(offer&&cost.available>=4&&cost.open())
    result.offers.push({...offer,revalidated:stats.resumed});
  if(!result.offers.length)result.lack='unrealized-mobility';
  return result;
}
