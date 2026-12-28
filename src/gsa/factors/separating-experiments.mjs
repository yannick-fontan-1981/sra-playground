// Ask which common intervention would make two *refinements* of the
// same coarse outcome observably different. A context can be needed
// just to make an experiment informative. No reward or goal argument.
import {encoded} from './collections.mjs';

export function separateEffects({initial,inputs,transition,observe,allowed=()=>true,
  key=encoded,visible=encoded,limit=50000,horizon=Infinity}){
  if(!Array.isArray(initial)||initial.length!==2||!Number.isSafeInteger(limit)||limit<1||
     !(horizon===Infinity||Number.isSafeInteger(horizon)&&horizon>=0))
    throw Error('Invalid paired comparison');
  const view=s=>visible(observe(s));
  if(view(initial[0])!==view(initial[1]))throw Error('Initial observations distinguish the refinements');
  const queue=[{states:initial,depth:0}],seen=new Set([key(initial)]);
  let work=0,cut=false,excluded=0;
  for(const parent of queue){
    if(parent.depth>=horizon){cut=true;continue}
    for(const input of inputs){
      if(work>=limit)return {status:'budget',work,visited:seen.size,excluded};
      work++;
      const states=parent.states.map((s,i)=>transition(s,input,i));
      if(!states.every((s,i)=>s!==undefined&&allowed(s,i))){excluded++;continue}
      if(view(states[0])!==view(states[1])){
        const word=[input];
        for(let step=parent;step.depth;step=step.parent)word.push(step.input);
        return {status:'contrast',work,visited:seen.size,excluded,word:word.reverse(),
          effects:states.map(s=>observe(s))};
      }
      const id=key(states);
      if(seen.has(id))continue;
      seen.add(id);
      queue.push({states,input,parent,depth:parent.depth+1});
    }
  }
  return {status:cut?'horizon':'exhausted',work,visited:seen.size,excluded};
}

// Ordered by preparation cost. Complete the comparison of every tied
// alternative. Incomplete or unsafe probes give no negative evidence.
export function enableContrast(contexts,experiment,{limit=500000}={}){
  if(!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid budget');
  const visited=[],ranked=[];
  let cost=Infinity,work=0,cut=false;
  const ordered=contexts.slice().sort((a,b)=>a.cost-b.cost);
  for(const context of ordered){
    if(!Number.isSafeInteger(context.cost)||context.cost<0)throw Error('Invalid cost');
    if(context.cost>=cost)break;
    if(work>=limit){cut=true;break}
    const args=experiment(context);
    const probe=separateEffects({...args,limit:Math.min(limit-work,args.limit??limit)});
    work+=probe.work;
    if(probe.status==='budget'||probe.status==='horizon')cut=true;
    visited.push({cost:context.cost,status:probe.status,work:probe.work,
      visited:probe.visited,excluded:probe.excluded});
    if(probe.status!=='contrast')continue;
    const full=context.cost+probe.word.length;
    if(full<cost){ranked.length=0;cost=full}
    if(full===cost)ranked.push({context,probe});
  }
  return {visited,work,cut,cost:ranked.length?cost:null,ranked};
}
