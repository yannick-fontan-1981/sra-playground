// A displacement observed in one public view is a clue to future
// interference. No permanent invariant is inferred from one example.
import {consult} from './attainment-services.mjs';

export function opportunity(options={}){
  let last,observed;
  function reset(){last=observed=undefined}
  function receive(report,cost){
    if(!report?.pool||report.state.agents.length<2){reset();return}
    const {agents,turn}=report.state,{w}=report.pool,count=report.places.length;
    const marks=report.marks;
    if(!cost.assess(0,agents.length*4+marks.length*2)){reset();return}
    const targets=marks.map(t=>t.site),stamp=targets.join('/');
    const before=last;
    last={agents:agents.slice(),turn,w,count,stamp};
    if(!before||before.w!==w||before.count!==count||before.stamp!==stamp||
      before.agents.length!==agents.length||new Set(agents).size!==agents.length||
      new Set(before.agents).size!==before.agents.length){observed=undefined;return}
    if(options.latestDisplacement)observed=undefined;
    // A pair moving in file can be a contact, not a persistent
    // coupling. The spatial witness expires on separation. An
    // independently evidenced release keeps its own scope.
    const localized=options.intervals&&!options.persistFile;
    if(localized&&observed?.shared?.contact){
      const [a,b]=observed.shared.members.map(k=>agents[k]);
      if(Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))!==1)
        observed={...observed,shared:undefined};
    }
    const row=new Map();
    let shared,loss,motion;
    const occupied=new Set(agents),goals=new Set(targets);
    for(const [i,p]of agents.entries()){
      const old=before.agents[i],dx=p%w-old%w,dy=Math.floor(p/w)-Math.floor(old/w);
      if(!dx&&!dy)continue;
      const key=[dx,dy].join('/');
      const id=row.get(key);
      if(id==null)row.set(key,i);
      else{
        const contact=localized&&(old===agents[id]||before.agents[id]===p);
        if(!contact||!options.contactFree)
          shared={members:[id,i],delta:[dx,dy],...contact&&{contact}};
      }
      if(i!==before.turn&&goals.has(old)&&!occupied.has(old))
        loss={participant:i,site:old,while:before.turn};
      motion={participant:i,delta:[dx,dy]};
    }
    if(motion)observed={shared:shared??observed?.shared,loss:loss??observed?.loss,motion};
  }
  function assess(g,x,need,ctx,ledger){
    if(!observed?.shared&&!observed?.loss&&!options.blanket&&!(options.singleEffect&&observed))return;
    return obligations(g,x,need,ctx,ledger,options,observed);
  }
  return {receive,assess,reset};
}

// A specific holder is only admitted under an explicit assignment.
// The public mobility model currently asks for interchangeable occupancy.
export function assessSites(s,sites,holders){
  let total=0;
  for(const [i,p]of sites.entries())
    total+=Number(holders?s.agents[holders[i]]===p:s.agents.includes(p));
  return total;
}
export function obligations(g,x,need,ctx,ledger,options={},evidence){
  const {sites,holders}=need;
  if(!Array.isArray(sites)||sites.length<2||x.state.agents.length<sites.length||
    need.task?.law?.sample!=null||need.task?.law?.activate)return;
  const record=ledger.stats.progress={sites,evidence,scores:0,hits:0,preserved:0,applied:false};
  if(!ledger.pay(sites.length*3))return;
  const fact={
    'joint-end':true,'open-restoration':true,'same-support':!!evidence,
    'indexed-actors':!!evidence,'observed-change':!!evidence?.motion,
    'joint-translation':!options.noJointShift&&!!evidence?.shared,
    'third-party-release':!options.noDisplacedClaim&&sites.includes(evidence?.loss?.site),
    'distinct-places':new Set(sites).size===sites.length,interchangeable:holders==null,
    specific:holders!=null,'observed-assignment':Array.isArray(holders)&&
      holders.length===sites.length&&new Set(holders).size===sites.length&&
      holders.every(t=>Number.isInteger(t)&&t>=0&&t<x.state.agents.length)
  };
  if(!fact['distinct-places']||holders&&!fact['observed-assignment'])return;
  // Charge the host, including the current search slice when one exists.
  const {cost}=ctx;
  const account={get available(){return cost.available},budget:cost.budget,
    assess:(n,e)=>ledger.pay(e)&&(!n||cost.assess(n,0))};
  const result=record.discovery=consult(fact,account,options);
  if(!result||ledger.stats.cut)return;
  const simple=options.blanket||options.singleEffect&&!!evidence;
  const use=record.applied=!!((simple||result.supported)&&!options.noCredit&&!options.passive&&!options.unlinked);
  if(!simple&&!result.supported&&!result.suppressed?.length)return;
  const tariff=record.unit=(options.unscaledPriority?1:options.fixedTariff?g.w:g.w+g.h)/3;
  if(!ledger.pay(sites.length*x.state.agents.length))return;
  const initial=record.initial=assessSites(x.state,sites,holders);
  return (s,base)=>{
    if(!ledger.pay(sites.length*s.agents.length))return base;
    const held=assessSites(s,sites,holders);
    record.scores++;
    if(held)record.hits++;
    if(initial&&held>=initial)record.preserved++;
    if(!use)return base;
    return base-tariff*held+(options.hardAttainment&&held<initial?g.count:0);
  };
}
