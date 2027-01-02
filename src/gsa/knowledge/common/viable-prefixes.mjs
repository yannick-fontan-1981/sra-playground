// Receding horizon. A projected arrival is valuable for the future
// choices it keeps available, even if no destination has been identified.
// Other bodies can move. Estimate exposure independently of path length.
import {unit} from '../../factors/scene.mjs';
import {shift} from './receiving-sites.mjs';

const distance=(p,q,w)=>Math.abs(p%w-q%w)+Math.abs(Math.floor(p/w)-Math.floor(q/w));
export function passage(ref,view,law,source,d,unavailable=new Set()){
  const {cols:w,rows:h,limits:[a,b,c,e]}=ref;
  let p=source,outside=false;
  const track=[];
  for(let k=0;k<law.range;k++){
    const t=shift({w,h},p,...unit[d]);
    if(t<0||unavailable.has(t)||!view.vacant.has(t)&&
      !(law.free&&t===view.body))break;
    const x=t%w,y=Math.floor(t/w);
    outside=!law.unbounded&&(x<a||x>c||y<b||y>e);
    if(outside&&track.length){outside=false;break}
    p=t;
    track.push(t);
    if(outside)break;
  }
  return track.length?{d,p,track,outside}:undefined;
}

function pressure(view,p,w){
  let risk=0;
  for(const q of view.peers){
    const r=distance(p,q,w);
    // Approaching along one axis needs no turn. This ranking is supplied.
    const axial=p%w===q%w||Math.floor(p/w)===Math.floor(q/w);
    risk+=(axial?2:1)/(r*r);
  }
  return risk;
}
export function evaluate(ref,view,law,step){
  const risk=law.caution?pressure(view,step.p,ref.cols):0;
  // A projected future with one more opportunity cannot be worth less
  // than the same prefix cut short. A negative step reward would favour
  // a dead end as a way of avoiding every later risk.
  const survival=1/(1+risk*(1+1/view.stock));
  return {risk,value:survival*(step.outside ? .25 : 1)};
}

export function continuations(ref,view,law,directions,ctx,g,refused){
  const {cost,remaining}=ctx;
  const {budget}=cost;
  const stats={developed:0,transitions:0,depth:0};
  if(!remaining||!budget.search||!budget.walks||cost.available<3||
    !g.spend('formed',directions.length,1))return;
  const attempts=Math.max(1,Math.min(budget.walks,view.left));
  const allowance=Math.floor(Math.min(budget.search,budget.edges/(directions.length*(law.range+2)))/attempts);
  if(!allowance)return;
  // Estimate a fully enumerable depth from the remaining allowance.
  const degree=Math.max(2,directions.length-Number(!law.free));
  const depth=Math.min(remaining,law.duration,Math.max(1,Math.floor(Math.log(allowance)/Math.log(degree))));
  budget.walks--;
  const occupied=new Set(),prices=new Map();
  let cut=false;
  const score=step=>{
    if(!prices.has(step.p)){
      if(!cost.assess(0,1+(law.caution?view.peers.length:0))){cut=true;return}
      prices.set(step.p,evaluate(ref,view,law,step));
    }
    return prices.get(step.p);
  };
  function expand(p,n){
    if(!n||cut)return [];
    if(stats.developed>=allowance||!budget.search||
       !cost.assess(0,directions.length*(law.range+2))){cut=true;return []}
    budget.search--;stats.developed++;
    stats.depth=Math.max(stats.depth,depth-n+1);
    const next=[];
    for(const d of directions){
      if(n===depth&&refused?.has(d))continue;
      stats.transitions++;
      const step=passage(ref,view,law,p,d,occupied);
      if(!step)continue;
      const current=score(step);
      if(!current)return [];
      if(!law.free)for(const i of step.track)occupied.add(i);
      const later=step.outside?[]:expand(step.p,n-1);
      if(!law.free)for(const i of step.track)occupied.delete(i);
      if(cut)return [];
      const suffix=later[0];
      const value=current.value*(1+(suffix?.value??0));
      next.push({...step,risk:current.risk,value,
        path:[d,...suffix?.path??[]],choices:later.length});
    }
    next.sort((a,b)=>b.value-a.value||b.choices-a.choices);
    return next;
  }
  const candidates=expand(view.body,depth);
  return {stats:{...stats,cut},candidates:cut?[]:candidates};
}
