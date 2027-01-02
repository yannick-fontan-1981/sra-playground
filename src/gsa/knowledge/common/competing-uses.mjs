// An opportunity is a claim about the value of a simulated state. The
// experiment is still required and all of its steps are tested normally.
import {advance,wet} from './surface-facts.mjs';
import {consult} from './opportunity-services.mjs';

const gap=(g,a,b)=>Math.abs(a%g.w-b%g.w)+Math.abs((a/g.w|0)-(b/g.w|0));
const inv=d=>d%2?d+1:d-1;

// A charge on a shortest path may be incidental. Even other wet sites
// and closed gates are traversable in this test. An alternative mode of
// travel can still invalidate a cut in the relaxed walking graph.
export function separates(g,s,at,goal,ledger){
  if(!ledger.pay(g.count+s.agents.length))return;
  const reached=new Uint8Array(g.count),queue=s.agents.slice();
  for(const a of queue)reached[a]=1;
  for(const a of queue){
    if(a===goal)return false;
    if(!ledger.pay(4))return;
    for(let d=1;d<=4;d++){
      const t=g.step[d][a];
      if(t<0||g.wall[t]||t===at||reached[t])continue;
      reached[t]=1;
      queue.push(t);
    }
  }
  return true;
}

// Hypothetical alignment only. A complete route must independently
// reach this configuration, or find another supply, before any use.
function offers(g,x,at,ledger){
  const s=x.state;
  let winner;
  const evidence=ledger.stats.provisions??={tested:0,expanded:0};
  for(let d=1;d<=4;d++){
    const k=inv(d);
    let origin=g.step[k][at];
    for(let length=1;origin>=0&&!g.wall[origin];length++,origin=g.step[k][origin]){
      if(!ledger.pay(3+s.crates.length+s.bridges.length))return;
      if(wet(g,s,origin))break;
      if(!s.crates.includes(origin))continue;
      if(!ledger.pay(1+s.bridges.length+s.mirrors.length+s.crates.length+s.threats.length))return;
      const rear=g.step[k][origin];
      if(rear<0||g.wall[rear]||wet(g,s,rear)||s.crates.includes(rear)||
         s.threats.includes(rear)||s.mirrors.includes(rear))break;
      for(const [i,agent]of s.agents.entries()){
        if(!ledger.pay(3+s.agents.length))return;
        const price=gap(g,agent,rear)+length;
        if(winner&&price>=winner.price||rear!==agent&&s.agents.includes(rear))continue;
        for(const law of x.laws[i]){
          if(!ledger.pay(s.agents.length))return;
          evidence.tested++;
          const rules=[];
          rules[i]=law;
          let z={...s,turn:i,agents:s.agents.slice()};
          z.agents[i]=rear;
          for(let j=0;j<length&&z;j++){
            if(!ledger.pay(1)||!ledger.expand())return;
            evidence.expanded++;
            ledger.stats.transitions++;
            z=advance(g,z,d,rules);
          }
          if(!z?.bridges.includes(at)||z.crates.includes(origin))continue;
          winner={price,origin,rear,participant:i,length};
          break;
        }
      }
      break;
    }
  }
  return winner;
}

function locate(g,x,need,ledger){
  const s=x.state;
  let chosen;
  for(const goal of need.demand.ends){
    if(!ledger.pay(1))return;
    const path=need.walk.to(goal);
    if(!path?.charges.length)continue;
    if(!ledger.pay(path.walk.length+path.charges.length))return;
    for(const at of path.charges){
      if(!separates(g,s,at,goal,ledger)){
        if(ledger.stats.cut)return;
        continue;
      }
      const w=offers(g,x,at,ledger);
      if(ledger.stats.cut)return;
      if(!w)continue;
      const price=w.price+gap(g,goal,at);
      if(!chosen||price<chosen.price)chosen={at,goal,...w,price};
      break;
    }
  }
  return chosen;
}

// Compute the simultaneous demand under the current reading. Other
// participants and the future effects of the experiment remain uncertain.
export function inspect(g,x,need,ctx,ledger,o={}){
  const s=x.state,d=need.demand,sample=need.task?.law?.sample;
  if(sample==null||!d?.ends?.length||!s.crates.length||!d.required||!need.walk)return;
  // A walking lower bound beyond the stock already calls for another
  // mode of travel. Spending on proofs about walking alone would be
  // premature. A strict surplus, in turn, does not establish scarcity.
  if(!o.unpricedNeed&&(d.otherMechanism||d.required!==d.inventory))return;
  if(!ledger.pay(3+d.ends.length+s.agents.length+g.conditions.reduce((a,c)=>a+c.plates.length,0)))return;
  const needAt=locate(g,x,need,ledger);
  if(!needAt||ledger.stats.cut)return;
  const {at,goal,origin}=needAt;
  const relevant=g.conditions.filter(c=>c.plates.includes(sample));
  const simultaneous=Math.max(1,...relevant.map(c=>c.op==='all'?c.plates.length:1));
  const bound=g.conditions.some(c=>c.plates.includes(origin));
  const distinct=!d.ends.includes(sample);
  const spare=s.agents.length>simultaneous&&ctx.menu.includes(6);
  const facts={
    'distinct-needs':distinct,'probe-still-open':!s.agents.includes(sample),
    'walking-cut':true,'unfilled':!s.agents.includes(goal),
    'material-at-risk':d.inventory<=d.required,
    'local-consequence':true,'not-already-promised':!bound,
    'approach-available':true,'coherent-motion':true,
    'receipt-still-due':!o.afterProvision,'object-can-remain':true,
    'investigator-still-needed':true,'residual-capacity':spare&&!o.noResidual,
    'distinct-recipients':new Set(d.ends).size===d.ends.length&&goal!==at
  };
  const {cost}=ctx;
  const account={get available(){return cost.available},budget:cost.budget,
    assess:(n,e)=>ledger.pay(e)&&(!n||cost.assess(n,0))};
  const proof=consult(facts,account,o);
  const applied=!!proof?.supported&&!o.noOpportunity&&!o.passive&&!o.unlinked;
  return {evidence:{sample,simultaneous,bound,spare,needAt},proof,applied,count:0};
}

// Matched comparison. Does favouring any unfinished destination while
// the agent investigates suffice, without checking a dependency at all?
function simple(g,x,need,ledger){
  if(need.task?.law?.sample==null||!need.demand?.ends?.length)return;
  const s=x.state,ends=need.demand.ends;
  if(!ledger.pay(ends.length*(2*s.agents.length+1)))return;
  let goal,price=Infinity;
  for(const q of ends){
    if(s.agents.includes(q))continue;
    const d=Math.min(...s.agents.map(p=>gap(g,p,q)));
    if(d<price){price=d;goal=q}
  }
  if(goal==null)return;
  const t=ledger.stats.nearest={goal,count:0};
  return (z,base)=>{
    if(!ledger.pay(z.agents.length))return base;
    t.count++;
    return base+Math.min(...z.agents.map(a=>gap(g,a,goal)));
  };
}

export function opportunity(g,x,need,ctx,ledger,o={}){
  if(o.nearestReceipt&&!o.passive&&!o.unlinked)return simple(g,x,need,ledger);
  const t=inspect(g,x,need,ctx,ledger,o);
  if(!t)return;
  ledger.stats.opportunity=t;
  if(!t.applied)return;
  const {goal,at,rear}=t.evidence.needAt;
  const settle=t.proof.selected.includes('settle');
  const scale=g.w+g.h;
  return (s,base)=>{
    if(!ledger.pay(2+s.bridges.length+s.crates.length+2*s.agents.length))return base;
    t.count++;
    const held=s.bridges.includes(at);
    const distance=p=>Math.min(...s.agents.map(a=>gap(g,a,p)));
    const ready=held&&(!settle||s.agents.includes(goal));
    if(ready)return base;
    const short=held?distance(goal):distance(rear)+Math.min(scale,...s.crates.map(a=>gap(g,a,at)));
    if(o.onlyReceipt)return distance(goal)+base;
    if(o.weakOpportunity)return short+base;
    return (held?1:2)*scale+short+base/scale;
  };
}
