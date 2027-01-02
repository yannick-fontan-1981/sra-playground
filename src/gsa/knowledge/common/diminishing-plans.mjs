// Each transition discharges one occupied role. This strict descent
// bounds the horizon, including temporary increases in disagreement.
// The cost of re-establishing the current focus is part of the plan.
import {interactions,advance,discrepancy} from './oriented-interactions.mjs';

const signature=s=>s.active+'|'+s.units.map(t=>t.site+'/'+t.color+'/'+(t.distinct??'')+'/'+(t.capacity??1)).sort().join(';');
export function bound(goal,s,change){
  if(goal.exact)return Math.max(0,s.units.length-goal.exact.length);
  const bad=discrepancy(goal,s);
  return change?Math.ceil(bad/2):bad;
}
export function solve(variant,start,goal,cost,remaining,options={}){
  const {rules,routes}=variant;
  const stats={opened:0,tested:0,hit:0,charge:0,solutions:0,pruned:0,cut:false};
  let best;
  const memo=new Map();
  const reserve=options.reserve??0;
  const canChange=rules.materials.size>0;
  function pay(n){
    if(cost.budget.edges<reserve+n){stats.cut=true;return false}
    cost.budget.edges-=n;
    stats.charge+=n;
    return true;
  }
  if(!cost.budget.walks||!pay(1)){
    stats.cut=true;return {stats};
  }
  cost.budget.walks--;
  const steps=[];
  function visit(s,price){
    if(stats.cut||!pay(s.units.length*3+2))return;
    if(!discrepancy(goal,s)){
      if(s.units.length){
        stats.solutions++;
        if(!best||best.price>price)best={price,steps:steps.slice()};
      }
      return;
    }
    const boundPrice=()=>Math.min(remaining,(best?.price??Infinity)-1);
    if(s.units.length<2||s.units.length<(goal.exact?.length??0)||
       rules.keep&&goal.exact&&s.units.length!==goal.exact.length||
       rules.keep&&!canChange||
       price+bound(goal,s,canChange)>boundPrice()){stats.pruned++;return}
    const state=signature(s);
    if(memo.get(state)<=price){stats.hit++;return}
    memo.set(state,price);
    if(!cost.budget.search){stats.cut=true;return}
    stats.opened++;
    cost.budget.search--;
    const successors=interactions(routes,s,rules,pay);
    if(!successors||!pay(successors.length*3))return;
    if(options.reverse)successors.reverse();
    const candidates=options.focus===false?successors:
      successors.filter(t=>t.focus).concat(successors.filter(t=>!t.focus));
    for(const edge of candidates){
      const nextPrice=price+(edge.focus?1:2);
      if(nextPrice>boundPrice())continue;
      if(!pay(2+s.units.length))return;
      stats.tested++;
      const next=advance(s,edge);
      steps.push(edge);
      visit(next,nextPrice);
      steps.pop();
      if(stats.cut||options.first&&best)return;
    }
  }
  visit(start,0);
  return {stats,best};
}
