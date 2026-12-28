// Separate a necessary local removal from the existence of somewhere
// to put the removed item. Keep the original donor untouched. A failed
// search says nothing about strategies which also move that donor.
import {clearance,refusal} from './admission.mjs';
import {closingGraph} from './closing-graph.mjs';
import {station,transfer,identity} from './allocation.mjs';

const exposed=(held,i)=>i===held.length-1;
export function preparePlacement(spec,places,from,to,{limit=2500}={}){
  if(!places[from]?.length||from===to||!places[to])return;
  const item=places[from].at(-1),receiver=station(spec,to);
  const obstruction=refusal(places[to],item,receiver);
  if(!obstruction)return {allowed:true,preparation:[]};
  const removals=clearance(places[to],item,receiver,{removable:exposed,limit});
  const answer={allowed:false,obstruction,removals};
  if(!removals.complete||!removals.possible)return answer;
  // A legal single release attains the local lower bound. No scan
  // of all permutations among other receivers is then warranted.
  if(removals.remove.length===1)for(let b=0;b<places.length;b++){
    if(b===from||b===to)continue;
    const next=transfer(spec,places,to,b);
    if(next&&!refusal(next[to],item,receiver))
      return {...answer,complete:true,examined:1,preparation:[[to,b]]};
  }
  const graph=closingGraph({
    initial:places,key:identity,accept:p=>!refusal(p[to],item,receiver),
    *successors(p){
      for(let a=0;a<p.length;a++)if(a!==from&&p[a].length){
        for(let b=0;b<p.length;b++)if(b!==from&&b!==a){
          const state=transfer(spec,p,a,b);
          if(state)yield {command:[a,b],state};
        }
      }
    }
  },limit);
  return {...answer,complete:graph.complete,examined:graph.size,
    ...graph.complete&&graph.remaining.has(graph.root)&&{preparation:graph.route().map(t=>t.command)}};
}
