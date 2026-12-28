// Find candidate paths between separate clusters that could receive
// the same operation. Intermediate sites can have different goals.
// Cost here only orders experiments. Acceptance is decided after the
// complete continuation, including reconfiguration and restoration.
import {encoded} from './collections.mjs';
import {alternatives,costGoal} from './search.mjs';

export function corridors({neighbors,needs,alphabet},state,{width=3,limit=512}={}){
  const {values}=state;
  const proposals=new Map();
  let visits=0;
  for(const [i,target]of needs.entries()){
    const value=values[i];
    if(target==null||target===value||!alphabet.includes(value))continue;
    const peers=new Set(needs.flatMap((v,k)=>v===target&&values[k]===value?[k]:[]));
    if(peers.size<2)continue;
    const distance=new Map([[i,0]]),front=[{at:i,path:[]}];
    for(let j=0;j<front.length;j++){
      if(++visits>limit)return {proposals:[...proposals.values()],visits,limited:true};
      const {at,path}=front[j];
      for(const k of neighbors[at]){
        const existing=values[k]===value;
        if(!existing&&(needs[k]==null||path.length>=width))continue;
        const next=existing?path:path.concat(k);
        if((distance.get(k)??Infinity)<=next.length)continue;
        distance.set(k,next.length);
        const entry={at:k,path:next};
        if(existing)front.splice(j+1,0,entry);else front.push(entry);
        if(next.length&&peers.has(k)){
          const id=encoded([value,next]);
          if(!proposals.has(id))proposals.set(id,{value,path:next,from:i,to:k});
        }
      }
    }
  }
  return {proposals:[...proposals.values()],visits,limited:false};
}

// Search only the reversible preparations. Reprice the full later
// program from the state actually reached after each preparation.
// Earlier work is shared across branches with the same residual task.
export function prepare(spec,initial,incumbent,{apply,finish,targets},{width=3,limit=20}={}){
  const agenda=[{state:initial,path:[],loans:[]}],seen=new Map();
  const signatures=s=>encoded([s.active,s.values]);
  seen.set(signatures(initial),0);
  const attempts=[];
  let best=incumbent,selected,limited=false,visits=0;
  for(const node of agenda){
    if(attempts.length>=limit){limited=true;break}
    const graph=corridors(spec,node.state,{width});
    visits+=graph.visits;
    limited||=graph.limited;
    const singles=targets(node.state).map(t=>({path:[t.variable],value:t.value}));
    const trials=singles.concat(graph.proposals);
    for(const test of trials){
      if(attempts.length>=limit){limited=true;break}
      let next=node.state;
      const path=node.path.slice(),loans=node.loans.slice();
      for(const variable of test.path){
        if(next.values[variable]===test.value)continue;
        next=apply(next,variable,test.value,path);
        loans.push({variable,value:test.value,at:path.length-1});
      }
      if(loans.length===node.loans.length||loans.length>width||path.length>=best.length)continue;
      const key=signatures(next);
      if((seen.get(key)??Infinity)<=path.length)continue;
      seen.set(key,path.length);
      const tail=finish(next);
      const trial={loans,preparation:path.length,remaining:tail?.length,
        cost:tail&&path.length+tail.length};
      attempts.push(trial);
      if(tail&&trial.cost<best.length){best=path.concat(tail);selected=loans}
      if(loans.length<width)agenda.push({state:next,path,loans});
    }
  }
  return {best,selected,attempts,visits,limited};
}

// For each step recompute propagation in its own state. The mask from
// the original execution would leak the effect of a deleted operation.
export function assess(spec,state,form,path,scope,extend){
  const {neighbors,needs}=spec;
  const run=omit=>{
    let {active,values}=state;
    const stations=[];
    for(const [at,step]of path.entries()){
      if(at===omit)continue;
      if(step.select!=null){active=step.select;continue}
      const j=step.variable;
      const masks=scope(neighbors,values,needs,j).predictions;
      const mask=masks[form],changed=mask.filter(i=>values[i]!==active);
      if(omit==null){
        const transparent=masks.flood.filter(i=>!mask.includes(i));
        const via=[];
        if(form==='filtered'&&changed.length>1)for(const medium of transparent){
          const without=extend(j,neighbors,i=>i!==medium&&values[i]===values[j],i=>needs[i]===needs[j]);
          const lost=changed.filter(i=>!without.includes(i));
          if(lost.length)via.push({medium,lost});
        }
        stations.push({at,active,j,changed,via,whole:masks.flood,local:masks.equivalent,
          temporary:changed.filter(i=>needs[i]!=null&&needs[i]!==active)});
      }
      const result=values.slice();for(const i of mask)result[i]=active;
      values=result;
    }
    const missing=needs.flatMap((t,i)=>t!=null&&values[i]!==t?[i]:[]);
    return {stations,missing};
  };
  const forecast=run();
  const loans=[];
  for(const t of forecast.stations)if(t.temporary.length){
    const repairs=t.temporary.map(j=>forecast.stations.find(q=>
      q.at>t.at&&q.changed.includes(j)&&q.active===needs[j])?.at);
    loans.push({at:t.at,repairs,restored:repairs.every(Number.isInteger),omitted:run(t.at).missing});
  }
  return {...forecast,loans};
}

// A homogeneous component that is always updated as a unit can merge
// but never split. A conflicting pair of requested values inside one
// such component is an impossibility witness, not a planning timeout.
export function joinedConflict(spec,values){
  const {needs,neighbors}=spec;
  if(neighbors.some((a,i)=>a.some(j=>!neighbors[j].includes(i))))return;
  const used=new Set();
  for(const [i,x]of values.entries()){
    if(used.has(i))continue;
    const group=new Set([i]);
    let first;
    for(const j of group){
      used.add(j);
      if(needs[j]!=null){
        if(first!=null&&needs[j]!==needs[first])return {left:first,right:j,inside:[...group],value:x};
        first??=j;
      }
      for(const k of neighbors[j])if(values[k]===x)group.add(k);
    }
  }
}

// A temporary third setting can separate two incompatible changes
// before a merger. Include the price of every selector change and
// retain only operations that keep a possible final separation.
export function separate(spec,state,apply,finished,{limit=2400}={}){
  const conflict=joinedConflict(spec,state.values);
  if(conflict)return {conflict};
  const complete=s=>finished(spec.needs,s.values);
  const operators=q=>{
    const acts=[],seen=new Set();
    for(const [i,value]of q.values.entries()){
      if(seen.has(i))continue;
      for(const x of spec.alphabet){
        if(x===value)continue;
        const steps=[],next=apply(q,i,x,steps);
        for(const k of steps.at(-1).mask)seen.add(k);
        if(joinedConflict(spec,next.values))continue;
        acts.push({command:steps,project:()=>({state:next,cost:steps.length})});
      }
    }
    return acts;
  };
  const unfinished=q=>spec.needs.flatMap((x,i)=>x!=null&&q.values[i]!==x?[i]:[]);
  const lower=q=>{
    // One final operation per still unresolved target component,
    // plus at least one switch to each required inactive setting.
    // An unconstrained site can connect components in the final state.
    const pending=unfinished(q),hues=new Set(pending.map(i=>spec.needs[i]));
    const fees=hues.size-Number(hues.has(q.active));
    if(spec.needs.some(x=>x==null))return fees+hues.size;
    const used=new Set();
    let changes=0;
    for(const i of pending)if(!used.has(i)){
      const part=new Set([i]);changes++;
      for(const j of part){
        used.add(j);
        for(const k of spec.neighbors[j])if(spec.needs[k]===spec.needs[i])part.add(k);
      }
    }
    return fees+changes;
  };
  // Keep an independent queue ordered by residual obligations. It can
  // find an early witness even if proving a shortest path is expensive.
  const estimate=[lower,q=>lower(q)+2*unfinished(q).length];
  const {paths,expanded,cut}=alternatives(state,operators,[costGoal(complete)],{
    identify:encoded,estimate,complete,limit,remaining:Infinity
  });
  return {path:paths[0]?.path.flatMap(v=>v.command),expanded,cut};
}
