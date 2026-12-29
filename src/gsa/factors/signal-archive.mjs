// Preserve the orientation of a sensor as a *competing calibration*.
// Its current reading need not be a reliable label for the transition
// on which an earlier feasible route was based. Never edit the live map.
import {encoded} from './collections.mjs';
import {transition,wins} from './processes.mjs';
import {equal} from './disclosures.mjs';

export const signalChecks=()=>({stored:0,checked:0,unbound:0,shifted:0,same:0,
  steps:0,agrees:0,complete:0,partial:0,impossible:0});
const domain=g=>encoded(g.conditions.map(c=>[c.plates,c.linked.map(t=>t.i)]));
export function archiveSignal(g,route,stats){
  stats.stored++;
  return {route,stats,key:domain(g),binding:g.conditions.map(c=>({
    op:c.op,participants:c.participants,pair:c.pair,signs:c.linked.map(t=>t.reversed)
  }))};
}
export function earlierMap(g,memory){
  const {stats,key,binding}=memory;
  if(domain(g)!==key){stats.unbound++;return}
  let changed=false;
  const barrier=g.barrier.slice();
  const conditions=g.conditions.map((c,i)=>{
    const {op,participants,pair,signs}=binding[i];
    const result={...c,op,participants,pair};
    result.linked=c.linked.map((t,j)=>{
      if(t.reversed!==signs[j])changed=true;
      const other={...t,condition:result,reversed:signs[j]};
      barrier[t.i]=other;
      return other;
    });
    return result;
  });
  if(!changed){stats.same++;return}
  stats.shifted++;
  return {...g,conditions,barrier};
}
export function validateArchive(g,next,path,model,memory){
  if(memory?.route!==path)return false;
  const {stats}=memory;
  stats.checked++;
  const source=earlierMap(g,memory);
  if(!source)return false;
  let state=next,matched=0;
  for(const {command,edge}of path.slice(1)){
    stats.steps++;
    const watch={};
    state=transition(source,state,command,model,watch);
    if(!state||watch.risk||!equal(edge.state,state))break;
    matched++;stats.agrees++;
    if(wins(source,state)){stats.complete++;return true}
  }
  stats[matched?'partial':'impossible']++;
  return false;
}
