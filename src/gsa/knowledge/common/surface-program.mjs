import {remote} from './remote-pressure.mjs';
import {indirect} from './secondary-motion.mjs';
import {towards,exercised,marginal} from './activation.mjs';
import {bridge} from './crossing-realization.mjs';
import {prepareInput} from './prepared-input.mjs';
import {generate} from './generated-effects.mjs';
import {prescribed} from './prescribed-effects.mjs';
import {maintain} from './access-cuts.mjs';
import {regions} from './regional-access.mjs';
import {geometry} from './surface-facts.mjs';
import {reaches,examine} from './motion-bounds.mjs';
import {checkRoute,meter,search,explore} from './surface-search.mjs';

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

const same=(a,b)=>a?.length===b.length&&a.every((v,i)=>v===b[i]);
// Compare the typed fields, including every length, in their original
// units. The public packet has a closed schema. No probabilistic hash,
// identity by screen name or previous move is involved.
export function fields(size,pool){
  const h=[size,pool.w,pool.simultaneous,pool.gates.length];
  function list(values){
    h.push(values?.length??-1);
    if(values)for(const p of values)h.push(p);
  }
  for(const t of pool.gates)h.push(t.i,t.open,t.dir,t.reversed,t.submerged,t.layered);
  h.push(pool.conditions.length);
  for(const c of pool.conditions){list(c.plates);list(c.gates);h.push(c.op)}
  h.push(pool.reflectors.length);
  for(const t of pool.reflectors){h.push(t.incline);list(t.directions)}
  list(pool.disproved);
  return h;
}
export function surfaceGraph(x,memo,ledger,settings){
  const {encountered,interference,tested,...shape}=x.pool;
  const {walls,water}=shape;
  const encoded=()=>JSON.stringify([x.places.length,shape]);
  const signature=settings.arrays?fields(x.places.length,shape):encoded();
  const count=settings.arrays?signature.length+2+walls.length+water.length:signature.length;
  const price=settings.arrays&&settings.oldTariff?encoded().length:count;
  if(!ledger.pay(price))return;
  const previous=memo.ground;
  const matches=previous&&(settings.arrays?Array.isArray(previous.signature)&&
    same(previous.signature,signature)&&same(previous.walls,walls)&&same(previous.water,water):
    previous.signature===signature);
  if(matches)return previous.g;
  if(!ledger.pay(7*x.places.length))return;
  memo.ground={signature,g:geometry(x),...settings.arrays&&{walls:walls.slice(),water:water.slice()}};
  return memo.ground.g;
}

// When a complete realization failed inside a fair share, ask what
// exercising a still unmeasured bottleneck would change. There is no
// claim that supplementary effects actually exist or will be useful.
function activate(g,x,need,items,ctx,settings,stats){
  if(need.task.law.sample!=null||ctx.cost.budget.walks<2||
    !ctx.cost.budget.investigations||ctx.remaining<2)return;
  const all=items.map(t=>t.law.activate).filter(Boolean);
  if(!all.length)return;
  const part=meter(ctx.cost,true);
  let due=all.filter(a=>stats.services?.obligations.some(o=>
    !o.open&&a.gates.some(p=>o.sites.includes(p))));
  if(!due.length&&settings.marginal){
    const awarded=marginal(g,x.state,need,all,part,settings);
    stats.influence=part.stats.marginal;
    if(awarded&&!settings.omitMarginal)due=awarded;
  }
  if(part.stats.cut)stats.influenceCut=part.stats.cut;
  if(!due.length)return;
  const deferred=settings.obligations?.(g,x,need,ctx,part,'simultaneous');
  if(deferred){
    stats.deferredActivation=deferred;
    return;
  }
  const plates=[...new Set(due.flatMap(c=>c.plates))];
  const sites=[...new Set(due.flatMap(c=>c.gates))];
  if(!part.open())return;
  const rank=towards(g,plates,need.sites,part,settings);
  const partial={accept:z=>due.every(c=>exercised(g,z,c))};
  const met=z=>reaches(z,need.sites)||settings.earlyMilestone&&partial.accept(z);
  const full=rank&&explore(g,x,x.laws,ctx,part,settings,rank,met,null,partial);
  const candidate=full??partial.first;
  const achieved=candidate&&reaches(candidate.state,need.sites);
  const valid=achieved||!settings.noMilestone&&candidate&&candidate.legs.length<ctx.remaining;
  stats.activation={plates,sites,length:candidate?.legs.length??0,
    complete:!!achieved,firstSeen:partial.first?.legs.length??null,
    allowed:!!valid,...part.stats};
  stats.expanded+=part.stats.expanded;
  stats.transitions+=part.stats.transitions;
  if(valid)return candidate.legs;
}

export function realize(items,ctx,settings){
  const x=items[0].relation,{previous,cost,memo}=ctx;
  const ledger=meter(cost),{stats}=ledger;
  const result={offers:[],attempts:[stats]};
  const g=surfaceGraph(x,memo,ledger,settings);
  if(!g)return result;
  if(x.laws.some(row=>!row.length||row.length>30))return {...result,lack:'unknown-capability-domain'};
  let offer;
  if(!settings.noContinuation&&previous?.legs?.[0]?.after){
    offer=checkRoute(g,x,previous.legs,items,ctx,ledger,settings);
    stats.resumed=!!offer;
  }
  if(!offer&&!stats.cut){
    let bind;
    const wait=settings.composition&&settings.deferBinding?fn=>{bind=fn}:null;
    const need=examine(x,g,items,cost,ledger,settings,wait);
    if(!need)return {...result,lack:'unknown-demand'};
    const investigate=need.task.law.sample!=null;
    // A fixed hazard already defeats every relaxed walking assignment.
    // Keep the experiment and defer the alternative until the next reading.
    if(settings.defer&&need.demand.interference&&investigate)stats.deferred='incompatible-walking';
    if(settings.parallel&&investigate&&!stats.deferred){
      const alternative=compete(g,x,items,ctx,settings,stats);
      if(alternative)result.offers.push(alternative);
    }
    const joint=settings.composition&&!stats.cut&&settings.composition(g,x,need,ctx,ledger);
    if(bind){
      if(!joint&&!stats.cut)bind();
      if(stats.cooperation)stats.cooperation.binding=joint?'unused':stats.cut?'cut':'restored';
    }
    const plan=joint||settings.remote&&remote(g,x,need,ctx,ledger,settings);
    const early=settings.afterOrdinary&&settings.services&&!plan&&maintain(g,x,need,ctx,ledger,settings);
    const other=plan||early||settings.indirect&&indirect(g,x,need,ctx,ledger,settings);
    const prepared=other||!settings.afterOrdinary&&settings.services&&maintain(g,x,need,ctx,ledger,settings);
    const sequence=prepared||(settings.split&&regions(g,x,need,ctx,ledger,settings));
    const supply=sequence||settings.transport&&bridge(g,x,need,ctx,ledger,settings);
    const derived=!supply&&settings.methods&&generate(g,x,need,ctx,ledger,settings,
      settings.givenLink?prescribed:null);
    const entry=supply||derived||settings.prepareInput&&prepareInput(g,x,need,ctx,ledger,settings);
    const stage=entry||settings.activateCuts&&!stats.cut&&activate(g,x,need,items,ctx,settings,stats);
    const legs=stage||search(g,x,need,ctx,ledger,settings);
    if(legs)offer=checkRoute(g,x,legs,items,ctx,ledger,settings);
    if(derived&&offer)offer.assembled=true;
    if(!legs&&!stats.cut&&need.further&&cost.budget.walks&&cost.budget.investigations){
      const {task,sites}=need.further;
      const request={task,sites,demand:{barriers:[]}};
      const test=search(g,x,request,ctx,ledger,settings);
      const candidate=test&&checkRoute(g,x,test,items,ctx,ledger,settings);
      stats.investigation.reopened={sites,steps:test?.length??0,offered:!!candidate};
      if(!settings.observeMissing)offer=candidate;
    }
  }
  if(offer&&cost.available>=4&&cost.open())
    result.offers.push({...offer,revalidated:stats.resumed});
  if(!result.offers.length)result.lack='unrealized-mobility';
  return result;
}
