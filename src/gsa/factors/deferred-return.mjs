// A fork is not due until its first distinct operation. The two programs
// can share evidence that was unavailable to the original simulation.
// No simulated state is installed as an observation.
export const postponementCounts=()=>({scheduled:0,approached:0,arrived:0,stale:0,forbidden:0,
  expired:0,checked:0,peak:0,accepted:0,rejected:0});

export function deferChange(task,plan,note){
  const at=note.first;
  if(at<=0||at>=plan.length)return;
  for(let i=0;i<at;i++){
    const a=task.path[i],b=plan[i];
    if(a.command!==b.command||task.identify(a.edge.state)!==task.identify(b.edge.state))return;
  }
  return {at,expected:task.identify(plan[at-1].edge.state),proposal:plan.slice(at),
    size:task.path.length,old:task.path.slice(at).map(t=>t.command),note};
}

export function revisit(task,prior,costs){
  const {initial,identify,project,path,goal,remaining,avoid}=task;
  const index=prior.size-path.length;
  if(index<prior.at){costs.approached++;return {waiting:true,index}}
  costs.arrived++;
  if(index!==prior.at||prior.proposal.length>remaining||path.length>remaining){
    costs.expired++;return {cause:'budget or changed horizon'};
  }
  if(avoid?.has(prior.proposal[0].command)){
    costs.forbidden++;return {cause:'unavailable action'};
  }
  let checked=0;
  function compatible(steps){
    let s=initial;
    for(const [i,t] of steps.entries()){
      checked++;costs.checked++;costs.peak=Math.max(costs.peak,checked);
      s=project(s,t.command);
      if(s==null||identify(s)!==identify(t.edge.state)||!!goal(s)!==(i===steps.length-1))return false;
    }
    return true;
  }
  if(prior.expected!==identify(initial)||goal(initial)||
     path.some((t,i)=>t.command!==prior.old[i]||t.probe)||
     !compatible(path)||!compatible(prior.proposal)){
    costs.stale++;return {cause:'revised model',checked};
  }
  return {plan:prior.proposal,note:{...prior.note,waited:index,checked,first:0}};
}
