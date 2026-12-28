import {encoded} from './collections.mjs';
// A causal question inside a finite transition model. Exclude one resource
// from the *whole* continuation. A route found after the exclusion is a
// counterexample. Failure to find one on a truncated graph proves nothing.
const intersects=(items,forbidden)=>items?.some(x=>forbidden.has(x));
function unroll(node){
  const path=[];
  while(node.parent){path.push(node.edge.command);node=node.parent}
  return path.reverse();
}
// All edges represent a single decision. Time, consumptions and one-shot
// permissions belong in the caller's state identity if they affect successors.
export function avoidUse(problem,proposal,classes,{limit=4500,remaining=Infinity}={}){
  const {initial,successors,key,accept,occupies=()=>[]}=problem;
  if(!proposal?.length||!classes.length||proposal.length>remaining||accept(initial))return [];
  const cache=new Map();
  function next(s){
    const id=key(s);
    if(!cache.has(id)){
      const edges=Array.from(successors(s));
      if(edges.some(t=>t.cost!=null&&t.cost!==1))throw Error('Expected one decision per edge');
      cache.set(id,edges);
    }
    return cache.get(id);
  }
  // Check the nominated reference before imagining a world without it.
  // A symbol with several possible successors has no unique replay here.
  let s=initial;
  const history=[];
  for(const command of proposal){
    if(accept(s))return [];
    const ops=next(s).filter(t=>encoded(t.command)===encoded(command));
    if(ops.length!==1)return [];
    const [op]=ops;
    s=op.state;history.push(op);
  }
  if(!accept(s))return [];
  return classes.map(({role,members})=>{
    const ban=new Set(members);
    const denied=edge=>intersects(edge.uses,ban)||intersects(occupies(edge.state),ban);
    const first=history.findIndex(denied);
    const base={role,members:[...ban],reference:proposal.length,first:first<0?null:first+1};
    if(!ban.size||intersects(occupies(initial),ban))
      return {...base,status:'undetermined',cause:ban.size?'occupied at origin':'empty class',expanded:0};
    if(first<0)return {...base,status:'avoidable',different:0,witness:proposal,expanded:0};
    const seen=new Set([key(initial)]),queue=[{state:initial,depth:0}];
    let expanded=0,unsettled=false;
    for(const n of queue){
      if(expanded>=limit)return {...base,status:'undetermined',cause:'search limit',expanded};
      expanded++;
      const edges=next(n.state);
      const ambiguous=new Set(),found=new Set();
      for(const edge of edges){
        const name=encoded(edge.command);
        if(found.has(name))ambiguous.add(name);
        found.add(name);
      }
      for(const edge of edges){
        if(denied(edge))continue;
        if(ambiguous.has(encoded(edge.command))){unsettled=true;continue}
        const id=key(edge.state);
        if(seen.has(id))continue;
        const node={state:edge.state,depth:n.depth+1,parent:n,edge};
        if(accept(edge.state)){
          const witness=unroll(node);
          return {...base,status:'avoidable',different:witness.length-proposal.length,
            within:witness.length<=remaining,witness,expanded};
        }
        seen.add(id);queue.push(node);
      }
    }
    return unsettled?{...base,status:'undetermined',cause:'ambiguous transition',expanded}:
      {...base,status:'required in model',expanded};
  });
}

// Test an intervention on a program at its original place in history.
// Deleting a step also changes the state in which later steps are bound.
// Compare all obligations separately; an unobservable effect stays open.
export function editTrial({initial,advance,observe,equal=(a,b)=>encoded(a)===encoded(b)},steps,edits){
  const run=actions=>{
    let state=initial;
    for(const [index,command]of actions.entries()){
      const next=advance(state,command,index);
      if(next==null)return {stopped:index+1};
      state=next;
    }
    return {readings:observe(state)};
  };
  const reference=run(steps);
  if(!reference.readings)return {reference,trials:[]};
  const trials=edits.map(({name,actions})=>{
    const after=run(actions),changes={};
    for(const [key,want]of Object.entries(reference.readings)){
      const got=after.readings?.[key];
      changes[key]=want==null||got==null?'unknown':equal(want,got)?'same':'different';
    }
    return {name,length:actions.length,...after,changes};
  });
  return {reference,trials};
}
