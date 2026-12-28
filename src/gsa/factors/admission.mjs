// A destination may be unavailable because of its own rules, the
// presence of an occupant, what is exposed, or an overall quota.
// A refusal is a witness for THIS arrangement. It is not a proof
// that removing that particular occupant is necessary or sufficient.
import {indices,difference,sameSequence} from './collections.mjs';
import {closingGraph,requirements} from './closing-graph.mjs';

export function refusal(held,arrival,law){
  if(law.allowed&&!law.allowed(arrival))return {rule:'destination'};
  if(law.limit!=null&&held.length>=law.limit)return {rule:'capacity'};
  if(law.blocks)for(let i=0;i<held.length;i++){
    const rule=law.blocks(held[i],arrival,i);
    if(rule)return {rule,index:i};
  }
  if(law.top&&held.length&&law.top(held.at(-1),arrival))
    return {rule:'order',index:held.length-1};
}

export const exclusive={blocks:(a,b)=>a===b&&'occupied'};
export function projected(address,projection,sameView=sameSequence){
  return {blocks(a,b){
    if(sameSequence(address(a),address(b)))return 'occupied';
    if((b.exclusiveView||a.depth>=b.depth)&&sameView(projection(a),projection(b)))return 'covered';
  }};
}

// Explore possible removals with their own access constraints. Keep
// occurrence indices even if the inventory contains repeated items.
// Stop a branch as soon as insertion is possible. No conclusion about
// necessity is returned on truncation. Subsets are valid state keys
// only when the remaining inventory determines future removability.
export function clearance(held,arrival,law,{removable=()=>true,limit=4000}={}){
  const initial=indices(held.length),items=state=>state.map(i=>held[i]);
  const graph=closingGraph({
    initial,key:state=>state.join(','),
    accept:state=>!refusal(items(state),arrival,law),
    *successors(state){
      const current=items(state);
      for(const [j,i]of state.entries())if(removable(current,j,i)){
        yield {command:i,state:state.filter(k=>k!==i)};
      }
    }
  },limit);
  if(!graph.complete)return {complete:false,size:graph.size};
  const answer={complete:true,size:graph.size,possible:!!graph.goals.length};
  if(!answer.possible)return answer;
  const read=requirements(graph,state=>difference(initial,state));
  return {...answer,required:read().needed,remove:graph.route().map(t=>t.command)};
}
