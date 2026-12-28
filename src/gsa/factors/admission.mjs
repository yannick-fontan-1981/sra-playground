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

// At most one occupant per site. A request names a destination, the
// current address means "stay", and null marks an impossible edge.
// No conflicting claim is prioritised by its position in the input.
// A group admitting cycles has a shortcut: the post-state alone is a
// certificate if all individual requests were legal and distinct.
export function jointlyAvailable(destinations){
  return !destinations.some(k=>k==null)&&new Set(destinations).size===destinations.length;
}
export function releases(origins,requested,{vacancy='released',together=false}={},proof){
  if(origins.length!==requested.length||!jointlyAvailable(origins))return;
  if(!['initial','released','joint'].includes(vacancy))throw Error('Unknown release condition');
  const n=origins.length;
  if(!proof&&together&&vacancy==='joint'){
    if(!jointlyAvailable(requested))return origins.map(()=>false);
    return requested.map((t,i)=>t!==origins[i]);
  }
  const owner=new Map(),claim=new Map(),accepted=Array(n);
  const reasons=proof?Array(n):undefined;
  const close=(i,outcome,why)=>{
    accepted[i]=outcome;
    if(reasons)reasons[i]=why;
  };
  for(let i=0;i<n;i++){
    const x=origins[i],y=requested[i];
    owner.set(x,i);
    if(x===y)close(i,false,'stationary');
    else if(y==null)close(i,false,'forbidden');
    else if(claim.has(y)){
      close(i,false,'competition');close(claim.get(y),false,'competition');
    }else claim.set(y,i);
  }
  // Resolve every component once. A node already on this traversal
  // closes a cycle. All nodes behind a stopped departure also wait.
  const path=[];
  for(let i=0;i<n;i++){
    if(accepted[i]!=null)continue;
    let j=i;
    path.length=0;
    while(accepted[j]===undefined){
      path.push(j);accepted[j]=null;
      const k=owner.get(requested[j]);
      if(k===undefined){close(j,true,'empty');break}
      if(vacancy==='initial'){close(j,false,'occupied');break}
      j=k;
    }
    const cycle=accepted[j]===null;
    const ok=cycle?vacancy==='joint':accepted[j];
    for(const h of path)if(accepted[h]===null)
      close(h,ok,cycle?'cycle':ok?'released':'waiting');
  }
  const atomic=together&&accepted.some((yes,i)=>!yes&&origins[i]!==requested[i]);
  if(proof)Object.assign(proof,{reasons,depends:requested.map(t=>owner.get(t)??null),atomic});
  return atomic?accepted.fill(false):accepted;
}
