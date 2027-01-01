// A required placement needs a delivery position AND a way of reaching
// the operator side. A load in a narrow dry passage can make that access
// depend on a different load. This ranking never prunes a real transition.
import {provisioning} from './approach-reserves.mjs';
import {contactPlaces} from '../atlas/backward-supply.mjs';
import {range} from './material-roles.mjs';
import {wet} from './surface-facts.mjs';

const directions=[1,2,3,4],back=[0,2,1,4,3];
const far=0x3fffffff;
const table=n=>new Int32Array(n).fill(far);
const other=(g,t,d,sign)=>{
  const from=g.step[back[d]][t];
  if(from<0)return;
  const actor=sign===1?g.step[back[d]][from]:t;
  const next=sign===1?from:g.step[d][t];
  return actor<0||next<0?undefined:{from,actor,next};
};
function commonTranslation(laws){
  const rule=laws[0]?.[0],sign=rule?.from?.[0];
  if(Math.abs(sign)!==1)return;
  if(laws.every(v=>v.length===1&&v[0].translation&&v[0].axial&&!v[0].area&&
    v[0].from[0]===sign&&v[0].to[0]===sign+1))return sign;
}

// To use a passage as a means of activating its own controls would be
// circular. Exclude it from the estimate only. Mark sites remain goals.
function layout(g,unmet,ledger){
  if(!ledger.pay(5*g.count))return;
  const blocked=g.wall.slice();
  for(const p of unmet.sites)blocked[p]=1;
  const narrow=new Uint8Array(g.count),mutable=[];
  for(let i=0;i<g.count;i++)if(!blocked[i]){
    if(g.water[i])mutable.push(i);
    const exits=directions.filter(d=>{
      const j=g.step[d][i];
      return j>=0&&!blocked[j]&&!g.water[j];
    });
    if(exits.length<=2)narrow[i]=1;
  }
  return {blocked,narrow,mutable};
}

// Count the fewest missing supports in the relaxed approach. A position
// occupied by a movable load is an assumed obstruction, never immutable.
function layers(g,s,target,blocked,holds,ledger){
  const level=table(g.count),queue=[target];
  level[target]=0;
  for(const k of queue){
    if(!ledger.pay(4))return;
    const price=level[k]+Number(wet(g,s,k));
    for(const d of directions){
      const j=g.step[d][k];
      if(j>=0&&!blocked[j]&&!holds.includes(j)&&level[j]>price){
        level[j]=price;queue.push(j);
      }
    }
  }
  return level;
}

// For each load record the nearest predecessor and all legal-looking
// operator sides. Reachability of these positions is still a hypothesis.
function supply(g,s,goals,blocked,sign,ledger,options){
  const depth=table(g.count),sides=new Map(),queue=goals.slice();
  const support=i=>!blocked[i]&&(options.ignoreStance||!wet(g,s,i));
  for(const t of queue)depth[t]=0;
  for(const i of queue){
    if(!ledger.pay(4))return;
    for(const d of directions){
      const p=options.direct?other(g,i,d,sign):contactPlaces(g.step,i,d,sign);
      if(!p||blocked[p.from]||wet(g,s,p.from)||!support(p.actor)||!support(p.next))continue;
      if(depth[p.from]===far){depth[p.from]=depth[i]+1;queue.push(p.from)}
      if(depth[p.from]!==depth[i]+1)continue;
      if(!sides.has(p.from))sides.set(p.from,[]);
      sides.get(p.from).push(p.actor);
    }
  }
  return {depth,sides};
}

export function approaches(g,x,wanted,ledger,options,proof){
  const sign=commonTranslation(x.laws);
  if(!sign||!x.state.crates.length||wanted.length!==1)return;
  const [need]=wanted,targets=need.plates;
  if(need.gate.condition?.op!=='all'||!targets.length||targets.length>x.state.crates.length)return;
  proof.binding={contacts:targets.slice(),polarity:sign};
  if(options.simpleApproach)return s=>ledger.pay(targets.length*s.crates.length)?
    targets.reduce((n,p)=>n+Math.min(g.count,...s.crates.map(i=>range(g,i,p))),0):far;
  const domain=layout(g,need,ledger);
  if(!domain)return;
  const {blocked,narrow,mutable}=domain;
  const progress=new Map(),costs=new Map(),fronts=new WeakMap();
  const book=proof.examined={regions:0,shifts:0,assessments:0};
  const forecast=options.provision&&targets.length>1?provisioning(g,blocked,targets,ledger,options,book):null;
  // A table is reused only for the same physical support and obstruction
  // set. It is discarded on return from the attempted placement.
  return s=>{
    if(!ledger.pay(1+targets.length+s.crates.length))return far;
    const unheld=targets.filter(p=>!s.crates.includes(p));
    if(!unheld.length)return 0;
    const holds=options.ignoreLoad?[]:s.crates.filter(i=>narrow[i]&&!targets.includes(i)&&
      (!forecast||options.permanentLoad||x.state.crates.includes(i)));
    const ground=s.bridges.join(','),layout=ground+'/'+holds.join(',');
    const actor=s.agents[s.turn];
    if(!progress.has(layout))progress.set(layout,new Map());
    const set=progress.get(layout),work=[];
    for(const p of unheld){
      if(!set.has(p)){
        const depth=layers(g,s,p,blocked,holds,ledger);
        if(!depth)return far;
        set.set(p,depth);book.regions++;
      }
      const depth=set.get(p);
      work.push({p,depth,n:depth[actor]});
    }
    const nearest=Math.min(...work.map(t=>t.n));
    const terms=forecast?.(s,ground,work.map(t=>t.n===far?{...t,n:Infinity}:t));
    if(forecast&&!terms)return far;
    const due=terms?.focus??work.filter(t=>t.n===nearest);
    const volume=work.reduce((sum,t)=>sum+Math.min(t.n,g.count),unheld.length+(terms?.deferred??0));
    let price=0,approach=far;
    for(const {p,depth,n}of due){
      let goals;
      if(!n)goals=[p];
      else{
        if(!fronts.has(depth))fronts.set(depth,new Map());
        const threshold=fronts.get(depth);
        if(!threshold.has(n)){
          if(!ledger.pay(mutable.length))return far;
          threshold.set(n,mutable.filter(q=>!s.bridges.includes(q)&&depth[q]===n-1));
        }
        goals=threshold.get(n);
      }
      const key=ground+'@'+goals.join(',');
      if(!costs.has(key)){
        const graph=supply(g,s,goals,blocked,sign,ledger,options);
        if(!graph)return far;
        costs.set(key,graph);book.shifts++;
      }
      const {depth:dist,sides}=costs.get(key);
      let best=g.count,gap=far;
      for(const i of s.crates)if(!targets.includes(i)&&(!terms||terms.accessible(i))&&dist[i]<=best){
        if(dist[i]<best){best=dist[i];gap=far}
        for(const j of sides.get(i)??[])gap=Math.min(gap,range(g,actor,j));
      }
      price+=best;approach=Math.min(approach,gap);
      if(!book.first)book.first={positions:holds,remaining:n===far?null:n,goals:goals.slice(),cost:best};
      if(n)break;
    }
    book.assessments++;
    return Math.sqrt(g.count)*volume+price+(approach===far?0:approach);
  };
}