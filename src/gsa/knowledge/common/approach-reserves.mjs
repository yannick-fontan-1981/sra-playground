// A possible supply beyond a barrier must be discounted by what has
// to remain in service there. Compare continuation margins, not raw stock.
// A predicted deficit is a reason to defer, never a proof of impossibility.
import {accountFor} from './supply.mjs';

export function margins(free,offers,options={}){
  const available=offers.filter(t=>Number.isFinite(t.cost));
  return available.map(item=>{
    const {region,cost,supply,due}=item;
    const later=available.filter(t=>t.region!==region);
    const next=later.length?Math.min(...later.map(t=>t.cost)):0;
    const released=options.noRenewal?0:supply;
    const held=options.noReservation?0:due;
    const after=free-cost+released-held;
    return {site:item.site,region,cost,supply,due,after,next,margin:after-next};
  });
}

// Equivalent arithmetic without constructing a set of viable scenarios.
// This control deliberately retains the same geometry and the same budget.
function directMargins(free,offers,options){
  const rows=[];
  for(const t of offers){
    if(!Number.isFinite(t.cost))continue;
    let next=Infinity;
    for(const u of offers)if(u.region!==t.region&&Number.isFinite(u.cost))next=Math.min(next,u.cost);
    if(!Number.isFinite(next))next=0;
    let stock=free;
    if(!options.noRenewal)stock+=t.supply;
    stock-=t.cost;
    if(!options.noReservation)stock-=t.due;
    rows.push({...t,after:stock,next,margin:stock-next});
  }
  return rows;
}

// Bind again whenever a conversion modifies connectivity. Cache the
// geometry, never the population nor the previous operator's location.
export function provisioning(g,blocked,targets,ledger,options,proof){
  const pool=new Map();
  const site={...g,wall:blocked};
  const charge=g.count+4*g.wall.reduce((n,t,i)=>n+Number(!blocked[i]),0);
  return (state,key,work)=>{
    const actor=state.agents[state.turn];
    if(!pool.has(key)){
      if(!ledger.pay(charge))return;
      pool.set(key,accountFor(site,state).regions);
    }
    const regions=pool.get(key),here=regions[actor];
    if(!ledger.pay(state.crates.length+targets.length+work.length))return;
    const accessible=p=>options.broadStock||here>=0&&regions[p]===here;
    const count=(list,r)=>list.reduce((n,i)=>n+Number(regions[i]===r),0);
    const free=count(state.crates,here)-count(targets,here);
    const distant=work.filter(t=>regions[t.p]!==here);
    const candidates=distant.map(({n:cost,p:site})=>{
      const region=regions[site];
      return {site,region,cost,supply:count(state.crates,region),due:count(targets,region)};
    });
    const due=(options.direct?directMargins:margins)(free,candidates,options);
    const viable=due.filter(t=>t.margin>=0);
    const active=!options.noOutlook&&!work.some(t=>t.n===0)&&due.length>1;
    const keep=active&&viable.length?work.filter(t=>viable.some(o=>o.site===t.p)):work;
    const stage=Math.min(...keep.map(t=>t.n));
    const deferred=active&&!viable.length?due.length:0;
    const focus=keep.filter(t=>t.n===stage);
    if(!proof.firstBalance)proof.firstBalance={free,due,focus:focus.map(t=>t.p),deferred};
    return {focus,deferred,accessible};
  };
}