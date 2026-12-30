// A recurrent sign on a control may refer to a remote collection.
// The sign names a local variable. Neither its hue, location, multiplicity
// nor any particular number of parallel channels is prescribed.
import {by,contains,midpoint} from './scene.mjs';
import {externalScale} from './quantity.mjs';
import {capacityPlan,compareRoutes,signedChannels} from './capacity-routes.mjs';
import {opportunity} from './opportunity.mjs';
import {consistentMaps,displace} from './permutation.mjs';
import {fillPlan,increment,different} from './interventions.mjs';

const same=(a,b)=>a.join()===b.join();
const form=h=>[h.channel,h.law,h.single?'once':'count',...h.binding?[h.binding]:[],...h.debit!=null?['debit',h.debit]:[]];
const cost=plans=>Math.min(...plans.map(t=>t.path.length));
// Compare like-sized enclosures. A collection can have one place per
// symbol or several. Exclude readings in which a control is also one of
// the variables. A visual match alone is never enough to direct a click.
function* readings(s,work){
  for(const cells of s.cells.values()){
    const bins=cells.filter(t=>t.encloses.length);
    const groups=by(bins,t=>t.color);
    if(groups.size<2)continue;
    const keys=[...groups.keys()];
    for(const batch of s.cells.values()){
      if(cells===batch||batch.length<2)continue;
      if(work&&(work.left-=batch.length)<0)return;
      const family=batch.filter(t=>t.encloses.length&&t.encloses.every(u=>groups.has(u.color)!==!!work));
      if(family.length<2)continue;
      if(work&&(work.left-=bins.length*family.length)<0)return;
      const controls=[...by(family,t=>t.container?.i??t.i).values()];
      const grouped=controls.length>1&&controls.every(g=>g.length===controls[0].length);
      if(family.some(t=>bins.some(u=>contains(t.bbox,u.p)||contains(u.bbox,t.p))))continue;
      const marks=new Set(family.flatMap(t=>t.encloses.map(u=>u.color)));
      if(marks.size===keys.length)yield {bins,keys,groups,...work&&{alphabet:[...marks]},controls:grouped?controls:family.map(t=>[t])};
    }
  }
}
function volume(rows,[x,y,r,b],color){
  let n=0;
  for(let i=y;i<=b;i++)for(let j=x;j<=r;j++)n+=Number(rows[i][j]===color);
  return n;
}
function names(group){
  // Ordering only gives the alternative readings local names. The
  // observed effect chooses among channels, including after reflection.
  const channels=group.slice().sort((a,b)=>a.x-b.x||a.y-b.y)
    .map(t=>t.encloses.map(u=>({color:u.color,box:u.bbox})));
  const box=group.length===1?group[0].bbox:group[0].container.bbox;
  return {box,channels};
}
function candidates(controls,keys,options){
  const out=[];
  for(let channel=0;channel<controls[0].channels.length;channel++){
    const amounts=controls.map(x=>keys.map(k=>x.channels[channel].filter(m=>m.color===k).length));
    const multiple=amounts.some(t=>t.some(x=>x>1));
    for(const law of options.noRollover?['clip']:['cycle','clip']){
      if(!options.noMultiplicity||!multiple)out.push({channel,law,amounts});
      if(multiple)out.push({channel,law,single:true,amounts:amounts.map(t=>t.map(x=>+!!x))});
    }
  }
  return out;
}
function inventory(s,{keys,groups,controls:parts,bins,alphabet},options){
  const controls=parts.map(names);
  const capacity=keys.map(k=>groups.get(k).length);
  const base=Math.min(...bins.map(t=>volume(s.rows,t.bbox,t.color)));
  const slots=keys.map(k=>groups.get(k).map(t=>t.bbox));
  // A minimum-ink surround is only an initial reference. Refuse to
  // classify a lost surround as a known empty cell.
  function read(n){
    const now=slots.map((g,i)=>g.map(box=>volume(n.rows,box,keys[i])));
    if(now.some(g=>g.some(x=>x<base)))return;
    return now.map(g=>g.filter(x=>x>base).length);
  }
  function state(n){
    const live=q=>q.channels.every(g=>g.every(m=>volume(n.rows,m.box,m.color)>0));
    return {values:read(n),active:controls.flatMap((q,i)=>live(q)?[i]:[])};
  }
  const hypotheses=candidates(controls,alphabet??keys,options);
  return {controls,read,slots,capacity,state,first:state(s),refs:[],returns:new Set(),
    hypotheses,consensus:options.consensus,...options.reinterpret&&{original:hypotheses,samples:[]},
    ...options.capacityLaws&&{reusable:new Set(),seen:[],sources:hypotheses,counts:options.capacityStudy}};
}
// If independent scales refer to each other, the names on their
// controls and their receivers need not be identical. A row order is
// merely an internal notation here. Do not bind it to a receiving order.
export function independentReadings(s,m){
  const out=[];
  m.inspected++;
  const work={left:32768};
  for(const v of readings(s,work)){
    if(v.controls.length<2||v.controls.length>16||v.keys.length>12||
      v.controls[0].length>24){m.capped++;continue}
    if(out.length===4){m.capped++;return []}
    const q=inventory(s,v,{capacityLaws:true});
    if(q.sources.length>24){m.capped++;continue}
    q.disjoint=true;
    out.push(q);
  }
  if(work.left<0){m.drained++;return []}
  m.parsed+=out.length;
  return out;
}
const widened=q=>q.reusable?.size||q.hypotheses.some(h=>h.debit!=null);

function extensions(q,state,remaining){
  const {active,values}=state;
  if(!widened(q)||!values||!active.length||active.length>32||q.hypotheses.length>32)return;
  const hypotheses=q.hypotheses.map(h=>({h,operations:active.map(i=>({
    amount:h.amounts[i],law:h.law,uses:q.reusable?.has(i)?Infinity:1
  }))}));
  const proposal=compareRoutes(values,q.capacity,hypotheses,{remaining,
    limit:Math.min(4096,Math.floor(12000/hypotheses.length))});
  if(!proposal)return;
  const {result:answer,h:{h},supported,worlds,worst,separation}=proposal;
  const path=answer.path.map(i=>active[i]);
  return {answer,path,h,supported,choice:path[0],reuse:{worlds,worst,separation,supported}};
}
function solve(q,{values,active}){
  if(!values||!active.length)return [];
  return q.hypotheses.flatMap(h=>{
    const answer=widened(q)?capacityPlan(values,q.capacity,active.map(i=>({
      amount:h.amounts[i],law:h.law,uses:q.reusable?.has(i)?Infinity:1
    })),{limit:Math.min(4096,Math.floor(12000/q.hypotheses.length))}):
      fillPlan(values,q.capacity,active.map(i=>h.amounts[i]),h.law);
    if(!answer?.path.length)return [];
    return [{h,path:answer.path.map(i=>active[i]),answer}];
  });
}
// Evaluate a candidate sequence in the other live models. This
// comparison uses no information from the action's result.
function sharedCourse(q,plans,state){
  let best;
  const seen=new Set();
  for(const plan of plans){
    const {path}=plan,k=path.slice().sort((a,b)=>a-b).join();
    if(seen.has(k))continue;
    seen.add(k);
    const supported=q.hypotheses.filter(h=>same(q.capacity,path.reduce((v,i)=>
      increment(v,h.amounts[i],q.capacity,h.law),state.values))).length;
    if(!best||supported>best.supported||supported===best.supported&&path.length<best.path.length)
      best={...plan,supported};
  }
  return best;
}
// A control may display several rival instructions. Prefer a test
// which is itself useful under the surviving ways to read the panel.
function opening(q,state,plans){
  if(!q.consensus||q.refs.length||q.attempted||!plans.length)return;
  if(!q.controls.every(t=>t.channels.length>1))return;
  const {values,active}=state;
  if(!values||!same(active,q.first.active)||!same(values,q.first.values))return;
  // Do not classify a truncated branch as an impossible continuation.
  // For a subset search this bounds the maximum number of expansions.
  const limit=2**(active.length-1)-1;
  if(limit>4096||active.length<2||plans.some(t=>!t.answer.exhaustive))return;
  const experiment=opportunity(active,plans,({h},i)=>{
    const after=increment(values,h.amounts[i],q.capacity,h.law);
    const rest=active.filter(j=>j!==i);
    const result=fillPlan(after,q.capacity,rest.map(k=>h.amounts[k]),h.law,limit);
    if(!result?.path||result.exhaustive===false)return {key:after.join()};
    return {key:after.join(),answer:{...result,path:[i,...result.path.map(k=>rest[k])]},cost:1+result.path.length};
  });
  if(!experiment)return;
  const {choice,answers,split,lost,extra}=experiment;
  const sample=answers.sort((a,b)=>a.answer.path.length-b.answer.path.length)[0];
  const {h}=sample.world,answer=sample.answer;
  if(lost&&split===0)return;
  return {h,path:answer.path,answer,choice,experiment:{split,lost,extra,worlds:plans.length}};
}
// A sequence of consumed marks outside both the controls and the
// receivers can estimate the remaining attempts. Recheck the shared
// counter on this image and compare it with actual control depletion.
function allowance(q,s,state,counter){
  const boxes=q.slots.flat().concat(q.controls.map(t=>t.box));
  const meter=externalScale(counter,s,boxes);
  if(!meter||q.first.active.length-state.active.length!==meter.seen||
     meter.capacity>q.first.active.length)return;
  const {remaining,capacity,seen}=meter;
  return {remaining,capacity,seen};
}
function suggest(s,q,unseen,counter,left=Infinity){
  const {capacity,controls,refs}=q,state=q.state(s);
  let plans=solve(q,state);
  if(q.bound!=null){
    const remaining=q.bound-q.first.active.length+state.active.length;
    plans=plans.filter(t=>t.path.length<=remaining);
  }
  if(!plans.length)return;
  const observed=allowance(q,s,state,counter);
  const fitting=observed&&plans.filter(t=>t.path.length<=observed.remaining);
  if(fitting?.length)plans=fitting;
  // Seek a first step shared by as many still viable plans as possible.
  // Moving it to the front is legitimate only for commuting actions.
  const votes=new Map();
  for(const {path} of plans)for(const i of path)votes.set(i,(votes.get(i)??0)+1);
  const ordered=widened(q);
  const probe=unseen?opening(q,state,plans):undefined;
  if(unseen&&!probe)return;
  const budget=Math.min(left,observed?.remaining??Infinity,
    q.bound==null?Infinity:q.bound-q.first.active.length+state.active.length);
  const extended=ordered?extensions(q,state,budget):undefined;
  if(ordered&&!extended)return;
  const common=extended??probe??(q.consensus?sharedCourse(q,plans,state):null);
  const options=common?common.path:[...votes.keys()];
  const index=extended?.choice??probe?.choice??options.slice().sort((a,b)=>votes.get(b)-votes.get(a))[0];
  const {h,path,answer}=common??plans.filter(p=>p.path.includes(index)).sort((a,b)=>a.path.length-b.path.length)[0];
  const {values,active}=state;
  const prediction=increment(values,h.amounts[index],capacity,h.law);
  const scope=different(values,prediction);
  const point=midpoint(controls[index].box),t=s.label(point);
  const proof={slots:q.slots,controls:controls.map(t=>t.box),values,allowed:capacity.map(u=>[u]),
    index,scope,prediction,...observed&&{allowance:{...observed,compatible:fitting.length}},...probe&&{experiment:probe.experiment},...common&&{supported:common.supported,limit:q.bound},model:{alternatives:q.hypotheses.map(form),selected:form(h),amounts:h.amounts,capacity},
    active,wrong:different(values,capacity),path:ordered?path:[index,...path.filter(j=>j!==index)],
    ...extended&&{capacityRoute:extended.reuse},
    rank:answer.rank,states:answer.states,exhaustive:answer.exhaustive,
    solutions:plans.map(({h,path})=>[form(h),path]),evidence:refs.slice()};
  return {proof,t,point,inventory:q};
}
export function combine(e,s,plans,options,left=Infinity){
  if(!e.inventories)e.inventories=Array.from(readings(s),f=>inventory(s,f,{...options,capacityStudy:e.capacityStudy}));
  for(const q of e.inventories){
    const unseen=!q.refs.length;
    if(q.stop||unseen&&(!options.relative||options.noProbeValue))continue;
    const item=suggest(s,q,unseen,options.relative&&!options.noCounterLimit?e.accord?.quantity:undefined,left);
    if(!item)continue;
    if(q.counts&&item.proof.capacityRoute)q.counts.offered++;
    const utility=Math.log2(1+q.slots.length+q.refs.length)+1;
    plans.push({command:{d:6,p:item.point},utility,terms:[item.t],relation:'reconciliation',reconcile:item});
  }
}
// Freeze the alternatives even if some other line of reasoning supplied
// the experiment. Compare only predictions made before seeing its result.
export function forecastInventory(e,s,c){
  if(!c.p||!e.inventories?.length)return;
  const trials=[];
  for(const q of e.inventories){
    if(q.stop)continue;
    const state=q.state(s);
    if(!state.values)continue;
    const i=state.active.find(j=>contains(q.controls[j].box,c.p));
    if(i==null)continue;
    const tests=q.hypotheses.map(h=>({h,prediction:increment(state.values,h.amounts[i],q.capacity,h.law)}));
    trials.push({q,state,i,tests});
  }
  if(trials.length)return {trials,receipt:trials.map(({q,state,i,tests})=>({
    slots:q.slots,control:q.controls[i].box,values:state.values,
    tests:tests.map(t=>[form(t.h),t.prediction])
  }))};
}
// All tested commands must admit one consistent assignment. Each pair
// links a source symbol to a receiving coordinate, with that coordinate's
// own capacity and its own value immediately before the test. A new map
// can only be evaluated prospectively from the next decision onward.
function alternative(q){
  const output=[];
  for(const h of q.original){
    const allowed=q.capacity.map((_,k)=>q.capacity.map((cap,j)=>q.samples.every(({i,a,b})=>
      increment([a[j]],[h.amounts[i][k]],[cap],h.law)[0]===b[j])));
    const mappings=consistentMaps(allowed);
    if(!mappings||output.length+mappings.length>128)return [];
    for(const binding of mappings){
      const amounts=h.amounts.map(row=>displace(row,binding));
      output.push({...h,amounts,binding});
    }
  }
  return output;
}
function compare(trial,p,n,credit,ref,over){
  const {q,state,i,tests}=trial,chosen=p.plan.reconcile?.inventory===q;
  if(chosen&&p.plan.reconcile.proof?.experiment)q.attempted=true;
  const selected=chosen&&p.plan.reconcile.proof?.capacityRoute;
  if(q.counts&&selected){q.counts.selected++;if(credit)q.counts.credit++}
  if(credit)return {credited:true,chosen};
  const after=q.state(n);
  if(!after.values){q.stop=true;return {unreadable:true,chosen}}
  if(after.active.length>state.active.length)return {restored:true,chosen};
  const kept=tests.filter(t=>same(t.prediction,after.values)).map(t=>t.h);
  if(q.reusable){
    if(q.counts)q.counts.seen++;
    if(q.counts&&selected)q.counts[same(after.values,p.plan.reconcile.proof.prediction)?'consistent':'rejected']++;
    const stayed=same(after.active,state.active);
    if(stayed&&!same(state.values,after.values)){
      if(q.counts)q.counts.retained++;
      q.reusable.add(i);
    }else q.reusable.delete(i);
    q.seen.push({i,a:state.values,b:after.values});
  }
  let revised;
  if(q.original){
    if(!same(after.active,state.active.filter(j=>j!==i)))q.original=undefined;
    else q.samples.push({i,a:state.values,b:after.values});
    if(q.original&&!kept.length&&different(state.values,after.values).length){
      revised=alternative(q);
      q.original=undefined;
    }
  }
  if(q.reusable&&!kept.length&&!revised?.length){
    revised=signedChannels(q.sources,q.seen,q.capacity);
    if(q.counts&&revised.length)q.counts.debits++;
  }
  if((!kept.length&&!revised?.length)||same(after.values,q.capacity)){
    q.stop=true;
    return {refuted:true,chosen,now:after.values};
  }
  q.hypotheses=revised??kept;
  const changed=!same(state.values,after.values);
  if(changed)q.refs.push(ref);
  const observation={before:state.values,now:after.values,kept:kept.map(form),chosen,changed,...revised?.length&&{revised:revised.map(form)}};
  if(!q.refs.length)return observation;
  const opening=cost(solve(q,q.first)),previous=cost(solve(q,state)),remaining=cost(solve(q,after));
  // A failure after spending a number of distinct controls gives a
  // provisional upper bound, independent of cost in actual gestures.
  if(q.consensus&&over&&state.active.length>after.active.length)
    q.bound=Math.min(q.bound??Infinity,q.first.active.length-after.active.length);
  const key=state.active.join()+':'+i;
  if((over||opening<=remaining&&opening<previous)&&Number.isFinite(opening)&&!q.returns.has(key)){
    q.returns.add(key);
    observation.restart=opening;
  }else if(over){
    // Never repeat the same fatal command after an exact host return.
    q.stop=true;
  }else if(previous<=remaining&&Number.isFinite(previous)&&!q.returns.has(i)){
    q.returns.add(i);
    observation.recover=true;
  }
  return observation;
}
export function reviseInventory(p,n,credit,ref,over){
  const trials=p.inventory?.trials;
  if(!trials)return;
  const results=trials.map(t=>compare(t,p,n,credit,ref,over));
  const leading=results.find(t=>t.chosen)??results.find(t=>t.changed)??results[0];
  return {results,restart:leading.restart,recover:leading.recover};
}
