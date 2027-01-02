// Exclusion from the set of participants also changes what can
// explain a remote appearance. Do not relax unrelated invariants.
import {reassess} from '../atlas/membership-models.mjs';
import {describe} from './reachable.mjs';

export function contingentMarks(g,s,site,flags={}){
  const cue=g.cells[site],hue=cue?.center;
  if(hue==null||g.tones.includes(hue)||!g.conditions.some(t=>
      t.plates.includes(site)&&!t.linked.length))return [];
  const matches=[];
  for(const p of s.threats){
    const cell=g.cells[p],v=cell?.ends?.[0];
    if(p===site||!cell||cell.center!==hue||cell.corner!==hue)continue;
    if(!flags.hueOnly&&(v==null||v===g.floor||v===hue||v===g.border||
       !cell.ends.every(c=>c===v)||!cell.vertices.every(c=>c===hue)||
       !g.step.slice(1).some(d=>g.cells[d[p]]?.flat&&g.cells[d[p]].center===v)))continue;
    if(g.gates.some(t=>t.i===p)||g.conditions.some(c=>c.plates.includes(p)))continue;
    matches.push(p);
  }
  return matches;
}

export function reassignment(options){
  return function reconsider(x,t,image,menu,cost){
    if(t.stop||t.link||!t.measured||t.released?.length!==1)return;
    const {m}=x,{g,state}=m;
    if(!state.threats.length||!cost.assess(0,2+g.conditions.length+
        state.threats.length*(7+g.conditions.length+g.gates.length)))return;
    const shifted=contingentMarks(g,state,t.released[0],options);
    if(!shifted.length)return;
    const choice=t.transfer={status:'candidate',site:t.released[0],shifted};
    // Preserve the incumbent intact. Accept the counterfactual only if
    // the entire difference is exhausted by a relation grounded anew.
    if(!cost.assess(1,image.w*image.h+5*g.count)){
      choice.status='incomplete';return;
    }
    const retained=state.threats.filter(i=>!shifted.includes(i));
    const hypothesis={g,state:{...state,threats:retained},surface:m.surface,live:m.live};
    const review=reassess(hypothesis,t.released,image,menu,g.cells);
    if(!review||!shifted.every(i=>review.evidence.targets.includes(i)&&
        review.model.g.gates.some(v=>v.i===i&&(v.submerged||options.hueOnly)))){
      choice.status='unexplained';return;
    }
    const next=review.model,report=describe(next);
    if(!report){choice.status='inexpressible';return}
    choice.targets=review.evidence.targets;choice.status='projected';
    if(options.withheld)return;
    next.version=Math.max(m.version+1,next.version);
    x.m=next;x.report=report;
    report.appearance=structuredClone(x.appearance);
    t.actual=report.state;t.link=review.evidence;
    choice.status='conjecture';
  };
}

// A feasible walking hypothesis spends a carrier once per missing
// support, even when two beneficiaries will cross the same support.
// A substitute keeping an access open must not be spent as well.
// Losing this account only demotes the route. Exchange or a different
// corridor can make a rejected walking assignment unnecessary.
export function relief(g,x,need,ctx,ledger,options={}){
  const {state}=x;
  if(need.task.law.sample!=null||!need.walk||!state.crates.length)return;
  if(!options.anyDeposit&&!g.conditions.some(c=>c.linked.length))return;
  if(!ledger.pay(need.sites.length*g.count+g.conditions.length))return;
  const paths=need.sites.map(p=>need.walk.to(p));
  if(paths.some(t=>!t))return;
  const charges=[...new Set(paths.flatMap(t=>t.charges))];
  if(!charges.length||charges.length>state.crates.length)return;
  // The first optional consumption cannot make this schedule short
  // while the reserve exceeds the number of distinct unpaid supports.
  // This is a reason to postpone a ranking term, never a proof of
  // viability or a reason to suppress the planner's own checks.
  if(options.deferSpare){
    const spare=state.crates.length-charges.length;
    const due=spare<1;
    ledger.stats.margin={stock:state.crates.length,distinct:charges.length,spare,due};
    if(!due&&!options.inspectSpare)return;
  }
  const corridor=new Set(paths.flatMap(t=>t.walk));
  const claims=g.conditions.filter(c=>c.linked.some(t=>corridor.has(t.i)&&!t.reversed)&&
    c.plates.some(p=>!need.sites.includes(p)));
  if(!claims.length&&!options.anyDeposit)return;
  const plates=[...new Set(claims.flatMap(c=>c.plates))];
  if(!ledger.pay(1+plates.length*g.count))return;
  const leading=[...new Set(plates.flatMap(p=>need.walk.to(p)?.charges??[]))];
  const stats=ledger.stats.replacement={charges,plates,leading,checks:0,risks:0,near:0,distinct:0};
  const dist=(p,q)=>Math.abs(p%g.w-q%g.w)+Math.abs(Math.floor(p/g.w)-Math.floor(q/g.w));
  const cache=new Map();
  return (z,base)=>{
    if(!ledger.pay(1))return base;
    const id=z.bridges.join()+'|'+z.crates.length;
    let pressure=cache.get(id);
    if(!pressure){
      if(!ledger.pay(1+charges.length+leading.length))return base;
      const missing=charges.filter(p=>!z.bridges.includes(p));
      pressure={deficit:missing.length>z.crates.length,local:leading.every(p=>z.bridges.includes(p))};
      cache.set(id,pressure);
      stats.distinct++;
    }
    stats.checks++;
    if(pressure.deficit){
      stats.risks++;
      stats.first??={after:z.bridges.slice(),free:z.crates.length,
        unmet:charges.filter(p=>!z.bridges.includes(p)),at:stats.checks};
    }
    let price=pressure.deficit&&!options.ignoreReservation?g.count+1:0;
    if(plates.length&&(pressure.local||options.earlyRelief)){
      const movable=z.mirrors.concat(z.crates);
      if(movable.length){
        if(!ledger.pay(plates.length*movable.length))return base;
        stats.near++;
        let distance=0;
        for(const p of plates)distance+=Math.min(...movable.map(q=>dist(p,q)));
        if(!options.onlyReservation)price+=distance;
      }
    }
    return options.observeRelief||options.deferSpare&&!ledger.stats.margin.due?base:base+price;
  };
}

// The same baseline is already included by both ranking functions.
// An infinite distance carries no finite difference. In particular,
// an unreachable state cannot become preferred because of arithmetic.
export function retainEstimates(ledger,earlier,extra,options={}){
  const linked=ledger.stats.concurrence={checks:0,first:0,second:0,both:0,opposed:0};
  return (z,base)=>{
    const left=options.reversePrices?extra:earlier,right=options.reversePrices?earlier:extra;
    const a=left(z,base),b=right(z,base);
    const old=options.reversePrices?b:a,addition=options.reversePrices?a:b;
    linked.checks++;
    linked.first+=Number(old!==base);
    linked.second+=Number(addition!==base);
    linked.both+=Number(addition!==base&&old!==base);
    linked.opposed+=Number((old-base)*(addition-base)<0);
    if(options.muteEarlier)return addition;
    return Number.isFinite(base)?old+(addition-base):old;
  };
}
