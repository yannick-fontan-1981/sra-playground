// A jump is a constrained triple. A transport moves the support AND
// precisely its own passenger. Useful jumping partners may be persistent.
import {bestFirst} from './best-first.ts';
import {dirs,shift,xy,inside} from './relay-grid.mjs';
const sorted=a=>[...a].sort((x,y)=>x-y);
export const population=(m,s)=>[...s.items].filter(([,ink])=>ink===m.goal).map(([p])=>p);
export const stateKey=s=>sorted(s.mobile).join('.')+'/'+[...s.items]
  .sort((a,b)=>a[0]-b[0]).map(([p,v])=>p+':'+v).join('.');
const pair=(a,b)=>a+'/'+b;
export const consumes=(m,a,b)=>m.pairs.get(pair(a,b))?.consumes??(a===m.goal&&b===a);
const supported=(m,s,p)=>m.fixed.has(p)||s.mobile.has(p);
export function jumps(m,s){
  const choices=[];
  for(const [p,a] of s.items){
    if(a==='post')continue;
    for(const d of dirs){
      const via=p+shift[d],to=via+shift[d],b=s.items.get(via);
      if(b==null||s.items.has(to)||!supported(m,s,to))continue;
      if(m.rejected.has(p+'/'+via+'/'+to+'/'+stateKey(s)))continue;
      choices.push({p,via,to,a,b,take:consumes(m,a,b),prior:m.pairs.get(pair(a,b))?.proof});
    }
  }
  return choices;
}
export function applyJump(s,t){
  const items=new Map(s.items);
  items.delete(t.p);
  if(t.take)items.delete(t.via);
  items.set(t.to,t.a);
  return {...s,items};
}

export function ride(m,s,d){
  const items=new Map(s.items),changed=[];
  const movable=new Map();
  // Resolve the dependency chain from the front. Removing all departures
  // before applying any arrival prevents copying a passenger to two places.
  for(const p of s.mobile){
    const dest=m.tracks.get(p)?.[d]??m.hidden?.get(p)?.[d];
    if(dest!=null&&!m.fixed.has(dest))movable.set(p,dest);
  }
  for(let keep=true;keep;){
    keep=false;
    for(const [p,q] of movable)if(s.mobile.has(q)&&!movable.has(q)){
      movable.delete(p);keep=true;
    }
  }
  if(!movable.size)return;
  const mobile=new Set(s.mobile);
  for(const p of movable.keys()){
    mobile.delete(p);items.delete(p);
  }
  for(const [p,to] of movable){
    mobile.add(to);
    const load=s.items.get(p);
    if(load!=null)items.set(to,load);
    changed.push({p,to,load:load??null});
  }
  return {items,mobile,changed};
}

const distance=(p,q)=>{
  const [x,y]=xy(p-q);
  return Math.abs(x)+Math.abs(y);
};
function span(a){
  let cost=0;
  for(const p of a){
    let best=Infinity;
    for(const q of a)if(p!==q)best=Math.min(best,distance(p,q));
    if(best<Infinity)cost+=best;
  }
  return cost;
}
const linked=(m,s)=>[...s.mobile].filter(p=>s.items.get(p)===m.goal);
const keyOf=(s,step)=>stateKey(s)+'/'+(step.d??step.p+'>'+step.to);
export const edgeKey=keyOf;
function score(m,s,active){
  const candidates=population(m,s);
  if(!candidates.length)return Infinity;
  const contacts=jumps(m,s);
  const direct=contacts.filter(t=>t.take).length;
  const passengers=linked(m,s);
  let near=0;
  if(m.boundary.size&&passengers.length)near=Math.min(...passengers.flatMap(p=>
    [...m.boundary].map(q=>distance(p,q))));
  const gain=4*(active-candidates.length)+Math.min(1,direct)+
    3*passengers.length-0.18*near-0.2*span(candidates);
  return {gain,contacts,candidates,passengers,direct};
}

// When the last objective is split across disconnected rail systems,
// search the end of the plan backwards. A landing next to a contributor
// must leave a supported, empty outer seat. Between jumps only the
// placements of the carriers can change.
function terminalTransport(m,s,budget){
  if(budget<2||population(m,s).length!==2||!s.mobile.size)return;
  const paid=new Map();
  const group=(start)=>{
    const connected=new Set(start);
    for(const p of connected)for(const q of m.tracks.get(p)??[])if(q!=null)connected.add(q);
    return connected;
  };
  // Empty cars are interchangeable in this projection. After choosing
  // a path, replay it with every car, including the other networks.
  const orbit=(start,needed,limit,test)=>{
    if(!needed.length||limit<0)return;
    const local=group(needed);
    const pack=x=>orderedCars(x,local);
    const q=[{pose:start,dirs:[]}],seen=new Set([pack(start)]);
    for(const node of q){
      const {pose,dirs:trail}=node;
      const done=test(pose,trail.length);
      if(done)return [...trail,...done];
      if(trail.length===limit||seen.size>=16000)continue;
      for(const d of dirs){
        const next=ride(m,pose,d);
        if(!next)continue;
        const id=pack(next);
        if(!seen.has(id)){
          seen.add(id);q.push({pose:next,dirs:[...trail,{d}]});
        }
      }
    }
  };
  const last=(s,limit)=>{
    const [p,q]=population(m,s);
    const d=p-q;
    if(!shift.slice(1).includes(d))return;
    const key=stateKey(s);
    if((paid.get(key)??-1)>=limit)return;
    paid.set(key,limit);
    const check=x=>{
      const finish=jumps(m,x).find(a=>a.take);
      if(finish)return [finish];
    };
    const immediate=check(s);
    if(immediate)return immediate;
    const destinations=[p+d,q-d].filter(r=>m.tracks.has(r));
    return orbit(s,destinations,limit-2,check);
  };
  const finish=last(s,budget);
  if(finish)return finish;
  const cargo=linked(m,s);
  if(!cargo.length||budget<4)return;
  const plan=orbit(s,cargo,budget-4,(pose,elapsed)=>{
    for(const a of jumps(m,pose)){
      if(a.take)return [a];
      if(a.a!==m.goal||!pose.mobile.has(a.p))continue;
      const following=applyJump(pose,a);
      if(!population(m,following).some(t=>t!==a.to&&distance(t,a.to)===1))continue;
      const after=last(following,budget-elapsed-2);
      if(after)return [a,...after];
    }
  });
  return plan;
}
function orderedCars(s,network){
  return sorted(s.mobile).filter(p=>network.has(p)).map(p=>p+':'+(s.items.get(p)??'')).join('.');
}

// Split a transfer at two demonstrable interfaces. A stranded piece needs
// a full vehicle in front of it and an empty one behind that vehicle. At
// the far end we need a fixed partner, a vacant seat, AND a viable suffix
// on the destination island. Solving the suffix first avoids combining
// unrelated rearrangements of the two components in the search frontier.
const toll=steps=>steps.reduce((sum,t)=>sum+(t.d?1:2),0);
function railDistances(m,start){
  const q=new Map([[start,0]]);
  for(const [p,h] of q)for(const v of [...(m.tracks.get(p)??[]),...(m.hidden?.get(p)??[])])
    if(v!=null&&!q.has(v))q.set(v,h+1);
  return q;
}
function transfer(m,s,remaining){
  if(s.mobile.size<2||remaining<6)return;
  const fixedGoals=population(m,s).filter(p=>m.fixed.has(p));
  if(fixedGoals.length!==2)return;
  for(const p of fixedGoals)for(const direction of dirs){
    const via=p+shift[direction],to=via+shift[direction];
    if(!m.tracks.has(via)||!m.tracks.has(to))continue;
    const region=railDistances(m,to);
    if(!region.has(via))continue;
    const possible=[...s.mobile].filter(p=>region.has(p));
    if(!possible.some(q=>s.items.has(q))||possible.every(q=>s.items.has(q)))continue;
    // A loaded vehicle on a straight spur has no useful alternative
    // before the first junction. New arrivals are observed on the way.
    const viaDistance=railDistances(m,via);
    const sources=possible.filter(q=>s.items.has(q));
    const bestLoad=Math.min(...sources.map(q=>viaDistance.get(q)));
    const [front]=sources.filter(q=>viaDistance.get(q)===bestLoad);
    const behind=possible.filter(p=>p!==front);
    const inbound=dirs.filter(d=>{
      const q=m.tracks.get(front)?.[d];
      return q!=null&&viaDistance.get(q)<bestLoad&&!behind.includes(q);
    });
    if(inbound.length===1&&m.tracks.get(front)?.filter(x=>x!=null).length<=2&&
        !m.visited.has(stateKey(ride(m,s,inbound[0])))){
      const d=inbound[0],a=m.tracks.get(front)[d];
      if(m.tracks.get(a)?.[d]!=null&&!behind.includes(m.tracks.get(a)[d])&&
          !m.blocked.has(keyOf(s,{d})))
        return {steps:[{d}],expanded:1,purpose:'approach'};
    }
    for(const dock of region.keys())for(const d of dirs){
      const holder=dock+shift[d],dest=holder+shift[d];
      if(!m.fixed.has(holder)||!m.fixed.has(dest)||!s.items.has(holder)||s.items.has(dest))continue;
      const stranded={items:new Map([...s.items].filter(([r])=>m.fixed.has(r)&&r!==p)),mobile:new Set()};
      stranded.items.set(dest,m.goal);
      const partner=s.items.get(holder);
      const unload={p:dock,via:holder,to:dest,a:m.goal,b:partner,take:consumes(m,m.goal,partner),
        prior:m.pairs.get(pair(m.goal,partner))?.proof};
      if(unload.take)stranded.items.delete(holder);
      const suffix=bestFirst(stranded,stateKey,x=>span(population(m,x))/2,
        x=>population(m,x).length===1,x=>jumps(m,x).map(t=>({pose:applyJump(x,t),step:t,price:2})),
        remaining-4-region.get(dock)-bestLoad,12000);
      if(!suffix)continue;
      const delivery=railDistances(m,dock);
      let expanded=0;
      const route=bestFirst(s,x=>orderedCars(x,region),x=>{
        const cars=[...x.mobile].filter(q=>region.has(q));
        const loaded=cars.find(q=>x.items.get(q)===m.goal);
        if(loaded!=null)return 1.7*delivery.get(loaded);
        const a=Math.min(...cars.filter(q=>x.items.has(q)).map(q=>viaDistance.get(q)));
        const b=Math.min(...cars.filter(q=>!x.items.has(q)).map(q=>region.get(q)));
        return 1.8*(Math.max(a,b)+0.3*Math.min(a,b))+2+1.7*delivery.get(to);
      },x=>x.items.get(dock)===m.goal,x=>{
        expanded++;
        const out=[];
        for(const d of dirs){
          if(x===s&&m.blocked.has(keyOf(s,{d})))continue;
          const pose=ride(m,x,d);
          if(pose)out.push({pose,step:{d},price:1});
        }
        if(x.items.has(p)&&x.items.has(via)&&x.mobile.has(to)&&!x.items.has(to)){
          const step=jumps(m,x).find(t=>t.p===p&&t.to===to);
          if(step)out.push({pose:applyJump(x,step),step,price:2});
        }
        return out;
      },remaining-toll(suffix)-2,80000);
      if(route)return {steps:[...route,unload,...suffix],expanded,purpose:'transfer'};
    }
  }
}

// Search the physical graph using both independent actions and joint
// transports. A best partial continuation when the map ends is an experiment,
// not a predicted victory.
export function solveRelay(m,s,budget,cap=40000){
  const count=population(m,s).length;
  const initial=score(m,s,count);
  if(!count)return;
  // If two classes have helped one another repeatedly, let the follower
  // use the leading passenger as a bridge before departing together.
  if(count===1&&linked(m,s).length){
    const together=initial.contacts.find(t=>t.a!==m.goal&&t.b===m.goal&&
      s.mobile.has(t.via)&&s.mobile.has(t.to)&&!s.mobile.has(t.p)&&
      m.pairs.has(pair(t.a,t.b))&&m.pairs.has(pair(t.b,t.a))&&
      inside(m,t.p)&&inside(m,t.to)&&!m.blocked.has(keyOf(s,t)));
    if(together)return {steps:[together],expanded:1,purpose:'support'};
  }
  const leads=[...m.cuts.keys()];
  const aids=[...s.items.values()].some(t=>t!==m.goal&&t!=='post'&&
    m.pairs.has(pair(t,m.goal))&&m.pairs.has(pair(m.goal,t)));
  const continueAtEdge=leads.length>0&&aids;
  const reach=x=>Math.min(...population(m,x).flatMap(p=>leads.map(q=>distance(q,p))));
  const succeeds=x=>population(m,x).length===1&&
    (continueAtEdge?x!==s&&reach(x)<=1&&reach(x)<reach(s):count>1);
  if(!continueAtEdge){
    const shipment=count===2&&transfer(m,s,budget);
    if(shipment)return shipment;
    const plan=terminalTransport(m,s,budget);
    if(plan&&(!plan[0].d?inside(m,plan[0].p)&&inside(m,plan[0].to):true))
      return {steps:plan,expanded:0,purpose:'reserve'};
  }
  if(count===2&&s.mobile.size>1&&!continueAtEdge&&!initial.passengers.length){
    // Solve a load requirement before considering arbitrary rearrangements
    // of traffic on independent networks. This is a candidate decomposition.
    const possible=new Set();
    for(const p of population(m,s))for(const q of m.tracks.keys())
      if(distance(p,q)<=4)possible.add(q);
    for(const p of possible)for(const q of m.tracks.get(p)??[])if(q!=null)possible.add(q);
    if(possible.size){
      const key=x=>orderedCars(x,possible)+'/'+[...x.items].filter(([p,a])=>a!=='post'&&!x.mobile.has(p))
        .sort((a,b)=>a[0]-b[0]).map(([p,a])=>p+':'+a).join('.');
      let suffix,calls=0;
      const docks=[];
      for(const landing of possible)for(const d of dirs){
        const p=landing+2*shift[d],via=landing+shift[d];
        if(m.fixed.has(p)&&m.fixed.has(via)&&s.items.get(p)!=='post')docks.push({p,via,landing});
      }
      const estimate=x=>{
        const active=population(m,x);
        if(active.some(p=>x.mobile.has(p)))return 0;
        const partners=[...x.items].filter(([,v])=>v!=='post').map(([p])=>p);
        let low=Infinity;
        for(const {p,via,landing} of docks){
          const holder=[...x.mobile].filter(q=>!x.items.has(q));
          for(const from of active){
            const mid=x.items.has(via)?0:Math.min(...partners.filter(q=>q!==from).map(q=>distance(q,via)));
            const transport=Math.min(...holder.map(q=>distance(q,landing)));
            low=Math.min(low,distance(p,from)+mid+transport);
          }
        }
        return Number.isFinite(low)?1.8*low:0;
      };
      const prefix=bestFirst(s,key,estimate,x=>{
        if(!linked(m,x).length||calls>=10)return false;
        calls++;
        suffix=terminalTransport(m,x,budget);
        return !!suffix;
      },x=>{
        if(linked(m,x).length)return [];
        const out=[];
        for(const t of jumps(m,x))if(inside(m,t.p)&&inside(m,t.to)&&!t.take)
          out.push({pose:applyJump(x,t),step:t,price:2});
        for(const d of dirs){
          const t=ride(m,x,d);
          if(t)out.push({pose:t,step:{d},price:1});
        }
        return out;
      },budget-4,16000);
      const steps=prefix&&suffix&&[...prefix,...suffix];
      if(steps&&steps.reduce((n,t)=>n+(t.d?1:2),0)<=budget)
        return {steps,expanded:calls,purpose:'stage'};
    }
  }
  const seen=new WeakMap(),partial=[];
  let expanded=0;
  const estimates=new WeakMap();
  function assess(x){
    let e=estimates.get(x);
    if(!e){e=score(m,x,count);estimates.set(x,e)}
    return e;
  }
  const rank=x=>{
    const a=assess(x);
    if(!a.candidates||a.candidates.length===0)return;
    if(a.candidates.length===1)return continueAtEdge?2*reach(x):0;
    const need=a.candidates.length-1;
    if(!m.tracks.size&&!a.contacts.length)return;
    return 2*need+Math.max(0,2*need-a.gain)+span(a.candidates)*0.4;
  };
  const expand=x=>{
    const a=assess(x),out=[];
    const old=seen.get(x),cost=old?.cost??0;
    expanded++;
    const add=(pose,step,price)=>{
      if(price+cost>budget)return;
      if(!cost&&m.blocked.has(keyOf(s,step)))return;
      if(!cost&&!step.d&&(!inside(m,step.p)||!inside(m,step.to)))return;
      seen.set(pose,{from:x,cost:cost+price,step});
      out.push({pose,step,price});
    };
    for(const t of a.contacts)add(applyJump(x,t),t,2);
    for(const d of dirs){
      const t=ride(m,x,d);
      if(t)add(t,{d},1);
    }
    if(cost){
      const progress=a.candidates.length<count;
      const embark=a.passengers.length>initial.passengers.length;
      const changed=progress||embark;
      if(changed||m.boundary.size){
        const value=a.gain-0.16*cost+(embark?2:0)-
          (m.visited.has(stateKey(x))?8:0);
        // A load can be the only way to move a passenger into an
        // unexplored region. Closeness to an isolated piece is insufficient.
        const priority=Number(progress)*2+Number(embark);
        const best=partial.at(-1);
        if(!best||priority>best.priority||priority===best.priority&&value>best.value)
          partial.push({value,x,changed,priority});
      }
    }
    return out;
  };
  const plan=bestFirst(s,stateKey,rank,succeeds,expand,budget,cap);
  if(plan?.length)return {steps:plan,expanded,purpose:'reduce'};
  const option=partial.at(-1);
  if(option){
    const steps=[];
    for(let node=seen.get(option.x);node;node=seen.get(node.from))steps.push(node.step);
    if(steps.length&&(option.changed||option.value>initial.gain))
      return {steps:steps.reverse(),expanded,purpose:'board'};
  }
  // A rail going out of view is a reason to seek more terrain. Never
  // synthesize a landing on it before it was observed.
  const approach=(p,d,cargo,limit=budget)=>{
    const path=bestFirst(s,stateKey,x=>Math.min(...[...x.mobile].map(t=>distance(t,p))),
      x=>x.mobile.has(p)&&(!cargo||x.items.get(p)===m.goal),x=>dirs.flatMap(dir=>{
        const pose=ride(m,x,dir);
        return pose?[{pose,price:1,step:{d:dir}}]:[];
      }),limit-1,1800);
    if(path&&path.length<limit){
      const steps=[...path,{d,probe:true}];
      if(!m.blocked.has(keyOf(s,steps[0])))return {steps,expanded,purpose:'extend'};
    }
  };
  for(const cargo of linked(m,s).length?[true,false]:[false])for(const [p,d] of m.edges){
    const candidate=approach(p,d,cargo);
    if(candidate)return candidate;
  }
  m.expanded=expanded;
}
