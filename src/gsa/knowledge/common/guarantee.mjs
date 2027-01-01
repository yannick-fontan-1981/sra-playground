// Before paying for a contingent policy, ask whether a single complete
// trace can witness the result in every affordable scenario. Its length
// must attain the largest of the individual minima. With incomplete
// individual search this is a bound on the submitted proofs only.
import {canonical} from './knowledge.mjs';

const tag=t=>canonical(t.steps);
const same=(a,b)=>canonical(a)===canonical(b);
const compare=(x,y)=>x<y?-1:x>y?1:0;

// Width charged by the existing fallback for all alternative commands
// and one comparison per internal choice, plus the final public emitter.
// Group observations by the same consumable prefix, never by world id.
export function fallbackWidth(submitted,{visible=true,singleRank=false}={}){
  const root=new Map();
  const nodes=[root];
  for(const row of submitted){
    let options=root;
    for(const [i,command]of row.steps.entries()){
      const action=canonical(command);
      if(!options.has(action))options.set(action,new Map());
      if(i+1===row.steps.length)break;
      const observations=options.get(action);
      const signal=visible?canonical(row.read?.[i]??null):'null';
      if(!observations.has(signal)){
        const next=new Map();
        observations.set(signal,next);nodes.push(next);
      }
      options=observations.get(signal);
    }
  }
  let price=1;
  for(const tree of nodes)if(tree.size>1)
    price+=tree.size+Number(tree!==root||!singleRank);
  return price;
}

export function jointWitness(size,submitted,{remaining,previous,cost},
  {replay,unreachable=[],project=true,showOnly=false,reserve,visible,singleRank}={}){
  const needed=Array.from({length:size},(_,i)=>i).filter(i=>!unreachable.includes(i));
  const event={unconditional:false,needed,unreachable:unreachable.slice(),
    source:'submitted',projected:0,candidates:0,checked:0,transfers:0};
  const fail=reason=>({event:{...event,reason}});
  if(!submitted.length||!needed.length||size<=1)return fail('no-comparison');
  if(!cost.assess(0,size+submitted.length))return fail('inspection-limit');
  const separated=Map.groupBy(submitted,t=>t.world);
  if(unreachable.some(i=>separated.has(i)))throw Error('Feasible world incorrectly removed');
  if(needed.some(i=>!separated.has(i)))return fail('unproved-alternative');
  // Do not discard a pending obligation on the strength of a shorter
  // drawing alone, nor borrow a signature from an unfinished argument.
  if(submitted.some(t=>t.pending?.length))return fail('unpaid-continuation');
  const minima=needed.map(i=>Math.min(...separated.get(i).map(t=>t.steps.length)));
  const bound=event.bound=Math.max(...minima);
  if(bound>remaining||!bound)return fail('outside-horizon');
  if(!cost.assess(0,submitted.length*bound))return fail('index-limit');
  const available=new Map();
  const candidates=new Map();
  const test=needed[minima.indexOf(bound)];
  // All minimal universal proofs must be among the shortest traces of
  // the most constrained obligation if that enumeration is complete.
  for(const row of submitted){
    if(row.steps.length>bound)continue;
    const text=tag(row);
    if(!available.has(text))available.set(text,new Map());
    available.get(text).set(row.world,row);
    if(row.world===test&&row.steps.length===bound)candidates.set(text,row);
  }
  event.candidates=candidates.size;
  const results=[],seen=new Set();
  let keepFree=6;
  if(reserve){
    const checks=submitted.reduce((s,r)=>s+r.steps.length,0);
    if(cost.budget.edges<checks*2||!cost.assess(0,checks))return fail('fallback-work');
    const width=fallbackWidth(submitted,{visible,singleRank});
    event.fallback=width;
    event.available=cost.available;
    // When the ordinary route itself is unaffordable, a common proof
    // might be the only remaining way to close the obligation.
    if(width<=cost.available)keepFree=Math.max(keepFree,width);
    if(cost.available<=keepFree)return fail('protect-existing-choice');
  }
  const keep=row=>previous?.steps?.length&&same(row.steps[0],previous.steps[0])?1:0;
  const list=[...candidates].sort(([a,x],[b,y])=>keep(y)-keep(x)||compare(a,b));
  for(const [text,candidate]of list){
    if(cost.available<=keepFree||!cost.assess(1,needed.length))break;
    event.checked++;
    const variant=[],held=available.get(text);
    for(const world of needed){
      let proof=held.get(world);
      if(!proof&&replay&&project){
        event.projected++;
        proof=replay(world,candidate.steps);
        if(proof){
          if(proof.world!==world||!proof.steps.length||proof.steps.length>bound||
            !same(proof.steps,candidate.steps.slice(0,proof.steps.length))||
            proof.pending?.length)throw Error('Invalid cross-scenario realization');
          event.transfers++;
        }
      }
      if(!proof)break;
      variant.push(proof);
    }
    if(variant.length<needed.length)continue;
    // At most one complete witness with this first command is necessary.
    // The emitter may still compare distinct immediately valid controls.
    const key=canonical(candidate.steps[0]);
    if(!seen.has(key)){results.push(...variant);seen.add(key)}
  }
  if(!results.length)return fail('common-proof-unavailable');
  return {event:{...event,unconditional:true,distinct:seen.size,used:!showOnly},
    ...!showOnly&&{witnesses:results}};
}
