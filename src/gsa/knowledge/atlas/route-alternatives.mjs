// A sufficient relaxation of a model is not automatically necessary.
// When a trial succeeds, remove each of its premises in turn and
// recombine the others. Only minimal, tested sufficient sets survive.
import {closed} from '../../factors/processes.mjs';
import {distances} from '../../factors/travel-space.mjs';
import {assignment} from '../../factors/diverse-search.mjs';
import {accessField,connected,travel} from './habitat.mjs';

export function alternatives(keys,first,test,limit=8){
  const tried=[],solutions=[first],distinct=[...new Set(keys)];
  if(!first.length||first.some(x=>!distinct.includes(x))||distinct.length>8)return {status:'outside',tried,solutions};
  // Superset/subset inference is licensed only by a monotone relaxation.
  // It is not valid for the interacting physical effects checked below.
  const end=1<<distinct.length;
  const flags=new Int8Array(end);
  const members=k=>distinct.filter((x,i)=>k&(1<<i));
  const initial=distinct.reduce((k,x,i)=>k|(first.includes(x)?1<<i:0),0);
  const subset=(a,b)=>(a&b)===a;
  function effect(k,yes){
    for(let j=0;j<end;j++)if(yes?subset(k,j):subset(j,k))flags[j]=yes?1:-1;
  }
  function result(status){
    for(let i=1;i<end;i++)if(i!==initial&&flags[i]===1){
      const ok=distinct.every((_,j)=>!(i&1<<j)||flags[i^(1<<j)]===-1);
      if(ok)solutions.push(members(i));
    }
    return {status,tried,solutions};
  }
  effect(initial,true);
  for(let i=1;i<end;i<<=1)if(initial&i)effect(initial^i,false);
  while(true){
    const open=[];
    for(let j=0;j<end;j++)if(!flags[j])open.push(j);
    if(!open.length)return result('complete');
    if(tried.length>=limit)return result('limited');
    // Count all unresolved subsets and supersets without evaluating
    // a domain-specific trial. Prefer the largest guaranteed elimination,
    // then the most balanced outcomes. No probability distribution is given.
    const down=new Uint16Array(end),up=new Uint16Array(end);
    for(const j of open)down[j]=up[j]=1;
    for(let t=1;t<end;t<<=1){
      for(let j=0;j<end;j++)if(j&t){
        down[j]+=down[j^t];
        up[j^t]+=up[j];
      }
    }
    let best=-1,imbalance=Infinity,key;
    for(const k of open){
      const score=Math.min(down[k],up[k]);
      const difference=Math.abs(down[k]-up[k]);
      if(score>best||score===best&&difference<imbalance){
        best=score;
        imbalance=difference;
        key=k;
      }
    }
    const set=members(key),answer=test(set);
    tried.push({set,result:answer});
    if(answer==null)return result('unmeasured');
    effect(key,answer);
  }
}

// A closed site can be relaxed in a connectivity query. In a real
// installation opening a set of sites may close other members of the
// same family. A failed static pose leaves sequential passage open.
export function modes(conditions,bound=8){
  const groups=conditions.flatMap(({linked},i)=>{
    if(!linked?.some(t=>!t.reversed)||!linked.some(t=>t.reversed))return [];
    return [{i,on:linked.filter(t=>!t.reversed).map(t=>t.i),
      off:linked.filter(t=>t.reversed).map(t=>t.i)}];
  });
  if(!groups.length||2**groups.length>bound)return;
  return Array.from({length:2**groups.length},(_,mask)=>{
    const shut=[],active=[];
    for(const [i,row]of groups.entries()){
      const on=(mask&(1<<i))!==0;
      if(on)active.push(row.i);
      shut.push(...(on?row.off:row.on));
    }
    return {active,shut};
  });
}

export function reviewReach(m,gap,q,budget,settings,limit) {
  const {g,state:s}=m;
  // The established reader already visits the second relaxation
  // when the first is refuted. Reopen only an early positive answer.
  if(gap.kind!=='conditional'||!s.crates.length||!g.water.some(Boolean)||
    g.count>1024||g.gates.some(t=>t.submerged))return;
  const poses=modes(g.conditions);
  if(!poses&&!settings.alwaysSubstitute)return;
  if(q.cost.branches+1+(poses?.length??0)+6>limit)return;
  const {start,finish}=gap;
  const routes={original:gap.kind,start,finish,invariant:'same-destination',
    refute:'unrealized-supply',scope:'current-support-and-access'};
  const ask=(held,materials)=>{
    if(budget.tests<g.count||q.cost.branches>=limit)return;
    budget.tests-=g.count;
    const data=accessField(g,s,held);
    const answer=connected(q,g,data,start,finish,materials,'preserve-reach');
    if(answer.status==='found')return answer.value;
  };
  const trials=alternatives([travel.condition,travel.support],[travel.condition],
    set=>ask(undefined,[travel.present,...set]));
  routes.trials=trials;
  if(trials.status!=='complete')return {...routes,status:trials.status};
  if(trials.solutions.length<2)return {...routes,status:'single'};
  routes.poses=[];
  if(!settings.alwaysSubstitute){
    for(const pose of poses){
      const supported=ask(new Set(pose.shut),[travel.present]);
      routes.poses.push({...pose,supported});
      if(supported!==false)return {...routes,status:supported?'retain':'unmeasured'};
    }
  }
  return {...routes,status:'alternative',selection:trials.solutions[1],substitute:'support'};
}

// The old distance table is a belief about reachability too. It may
// ignore a realised support and admit a closed site at the same time.
// Keep the actual transition and the goals unchanged. These distances
// are for ordering proposals only, and expire on the next replanning.
export function priceRealized(m,focus,q,budget,settings,limit){
  const {g,state:s}=m;
  const size=s.agents.length;
  if(focus.role!=='agents'||size!==g.sites.length||size>8||
    !s.bridges.some(i=>g.water[i]&&!g.base.bridges.includes(i))||
    !g.gates.some(t=>closed(s,t))||g.count>1024||
    budget.tests<size*g.count||q.cost.branches+2>limit)return;
  const selected=q.lookup('minimumCost:r',['costs:matrix']);
  if(!selected)return;
  const field={...g,
    water:settings.staleSupport?g.water:g.water.map((x,i)=>s.bridges.includes(i)?0:x),
    wall:settings.freeAccess?g.wall:g.wall.map((x,i)=>g.barrier[i]&&closed(s,g.barrier[i])?1:x)};
  const tables=g.sites.map(i=>distances(field,i));
  budget.tests-=g.count*size;
  const matrix=t=>t.agents.map(x=>tables.map(d=>d[x]<0?g.count:d[x]));
  const initial=matrix(s);
  const answer=q.ask(selected.output,{[selected.inputs[0]]:initial},'current-participant-assignment');
  if(answer.status!=='found'||!(answer.value<g.count)||answer.value!==assignment(initial,size))return;
  const proof={table:initial,roles:size,price:answer.value,
    holds:settings.staleSupport?[]:s.bridges.slice(),
    excluded:settings.freeAccess?[]:g.gates.filter(t=>closed(s,t)).map(t=>t.i),
    independent:!!settings.repeatTarget,form:selected.output,
    refute:'support-or-access-change',expires:'replanning',estimates:0};
  function order(){
    return state=>{
      proof.estimates++;
      const table=matrix(state);
      const cost=settings.repeatTarget?
        table.reduce((n,row)=>n+Math.min(...row),0):assignment(table,size);
      return (settings.unweighted?1:1.5)*cost;
    };
  }
  return {order,proof};
}
