// Compile a finite deterministic relation once. Values may merge,
// loop, disappear or survive without any visible displacement. Keep
// all inverse witnesses. Reversing the symbol is not an inverse.
import {indices,distinct} from './collections.mjs';
export function actionTable(count,alphabet,advance){
  const table=new Map();
  for(const token of distinct(alphabet)){
    const incoming=indices(count).map(()=>[]);
    const next=indices(count).map(i=>{
      const r=advance(i,token),end=r?.end;
      if(end!=null){
        if(!Number.isInteger(end)||end<0||end>=count)throw Error('endpoint outside domain');
        incoming[end].push(i);
      }
      return r;
    });
    table.set(token,{incoming,next});
  }
  return table;
}
export function origins(table,word,goals){
  let viable=distinct(goals);
  const frontiers=[viable],steps=[];
  for(let i=word.length-1;i>=0;i--){
    const entry=table.get(word[i]);
    if(!entry)return;
    const terms=viable.map(v=>entry.incoming[v]);
    if(terms.some(t=>!t))return;
    viable=terms.flat();
    steps.push({mergers:terms.filter(t=>t.length>1).length,unreachable:terms.filter(t=>!t.length).length});
    frontiers.push(viable);
  }
  return {viable,frontiers:frontiers.reverse(),steps:steps.reverse()};
}
export function executeWord(table,word,start){
  let end=start;
  const path=[];
  for(const d of word){
    const step=table.get(d)?.next[end];
    if(!step)return;
    path.push(step);
    end=step.end;
    if(end==null)break;
  }
  return {start,end,path};
}
// Each visible instruction may initiate a cascade. Separate failure,
// attenuation, feedback and an inhibited initial move. The feedback
// history is local to the current invocation.
export function cascade(state,input,emit,react,limit,signature){
  let token=input,now=state;
  const visited=new Set(),states=signature?new Set():visited,path=[];
  for(let tick=0;tick<limit;tick++){
    const move=emit(now,token);
    if(move==null||move.blocked||move.guard&&visited.has(move.to))
      return {end:now,path:path.length?path:[now],stop:move==null?'unavailable':move.blocked?'blocked':'inhibited'};
    now=move.to;path.push(now);
    // Keep spatial inhibition and equality of the reacting state separate.
    const k=signature?signature(now,token):now;
    if(states.has(k))return {end:signature?null:now,path,stop:'feedback'};
    states.add(k);
    visited.add(now);
    const effect=react(now,input,token);
    if(effect?.terminal)return {end:null,path,stop:'terminal'};
    if(effect==null)return {end:now,path,stop:'stable'};
    token=effect;
  }
  return undefined;
}

// Exhaustive distance to any acceptable state in a unit-cost graph.
// Keys may be objects or indices. A bounded run must never turn an
// unreached vertex into a proof of impossibility.
export function backwardCosts(goals,predecessors,limit=Infinity){
  const queue=distinct(goals),costs=new Map(queue.map(q=>[q,0]));
  let examined=0,edges=0;
  for(const q of queue){
    if(examined++>=limit)return {costs,complete:false,edges};
    const price=costs.get(q)+1;
    for(const p of predecessors(q)){
      edges++;
      if(costs.has(p))continue;
      costs.set(p,price);
      queue.push(p);
    }
  }
  return {costs,complete:true,edges};
}
