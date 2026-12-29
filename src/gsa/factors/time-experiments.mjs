import {advance} from './horizon.mjs';
import {admissible} from './tides.mjs';

export function verdictWindows(events,end){
  const groups={step:events,turn:events.filter(e=>e.stable),final:end?events.filter(t=>t.terminal):[]};
  return Object.fromEntries(Object.entries(groups).map(([k,group])=>{
    const violation=group.find(x=>x.holds===false);
    return [k,{first:violation?.time,holds:violation?false:group.length&&group.every(t=>t.holds===true)?true:null}];
  }));
}
export function firstRefutation(events,end,verdict,complete){
  const windows=verdictWindows(events,end);
  const refuted=Object.entries(windows).flatMap(([k,t])=>{
    if(verdict==null||t.holds==null||t.holds===verdict||!complete&&t.holds)return [];
    return [{k,at:t.first??events.at(-1)?.time}];
  });
  return {windows,refuted};
}

export function futureSignature(state){
  return JSON.stringify([state.values,state.rate??state.values.map(()=>0),state.limits,state.preconditions,
    state.closed??false,state.queued]);
}
export function distinguishFuture(left,right,suffix){
  let a=left,b=right;
  for(const [j,cmd]of suffix.entries()){
    const allowed=t=>!t.closed&&(!cmd.requires||cmd.requires.every(k=>t.preconditions?.includes(k)));
    const l=allowed(a),r=allowed(b);
    if(l!==r)return {step:j+1,reason:'access'};
    if(!l)return;
    a={...a,...advance(a,cmd)};b={...b,...advance(b,cmd)};
    if(a.values.some((v,i)=>v!==b.values[i]))return {step:j+1,reason:'effect',left:a.values,right:b.values};
    if(admissible(a.values,a.limits)!==admissible(b.values,b.limits))return {step:j+1,reason:'bound'};
  }
}

// Build only reachable layers. A reverse pass marks the states still
// admitting an accepted suffix. A truncated or unknown layer is inconclusive.
export function futureLayers(start,sequence,limit=2048){
  let nodes=0;
  const layers=[new Map([[futureSignature(start),{state:start,edges:[]} ]])];
  for(const choices of sequence){
    if(!choices.length)return {layers,unknown:true,nodes};
    const next=new Map();
    for(const node of layers.at(-1).values())for(const op of choices){
      if(nodes++>=limit)return {layers,cut:true,nodes:limit};
      const state={...node.state,...advance(node.state,op)};
      if(!admissible(state.values,state.limits))continue;
      const key=futureSignature(state);
      if(!next.has(key))next.set(key,{state,edges:[]});
      node.edges.push({op:op.i,next:next.get(key)});
    }
    layers.push(next);
  }
  return {layers,nodes};
}
export function viableFirst(graph,accept=()=>true){
  if(graph.cut||graph.unknown)return {status:graph.cut?'limit':'unknown'};
  const {layers}=graph;
  let viable=new Set([...layers.at(-1).values()].filter(t=>accept(t.state)));
  let choices=[];
  for(let j=layers.length-2;j>=0;j--){
    const parents=new Set();
    for(const node of layers[j].values())for(const edge of node.edges)if(viable.has(edge.next)){
      parents.add(node);if(!j)choices.push(edge.op);
    }
    viable=parents;
  }
  return {status:viable.size?'feasible':'impossible',choices:[...new Set(choices)]};
}

export function retryOptions(snapshot,initial,previous,remaining,sequence,rebuild){
  const routes=[];
  for(const [host,allowed,before]of [['undo',snapshot.canUndo,previous],['reset',snapshot.canReset,initial]]){
    if(!allowed||!before||before.hash===snapshot.o.frame_hash)continue;
    const prefix=before.hash===previous?.hash?0:rebuild;
    const cost=1+prefix+sequence;
    if(Number.isFinite(cost)&&cost<=remaining)routes.push({host,before,cost,prefix});
  }
  return routes;
}
export function recoverPlan(routes,confirms){
  const ranked=routes.filter(t=>confirms(t)===true).sort((a,b)=>a.cost-b.cost||Number(a.host==='reset')-Number(b.host==='reset'));
  return ranked[0];
}
export function terminalObligations(state,credit){
  return credit===true?{closed:true,rate:state.values.map(()=>0),values:state.values.slice()}:
    {...state,closed:false};
}
export function priceRemainder(state,credit,pending){
  let value=terminalObligations(state,credit),paid=0;
  if(value.closed)return {paid,closed:true,values:value.values};
  for(const command of pending){
    value={...value,...advance(value,command)};
    paid++;
    if(state.limits&&!admissible(value.values,state.limits))return {paid,closed:false,violation:paid,values:value.values};
  }
  return {paid,closed:false,values:value.values};
}
