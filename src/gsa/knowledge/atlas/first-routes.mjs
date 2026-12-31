// An action can lose an opportunity even if the resulting image looks
// closer to the objective. Compare the continuation for every first act.
// Each callable graph is one causal hypothesis, never the real environment.
export function firstRoutes(initial,acts,horizon,identify,next,goals,limits){
  const start={state:initial,depth:0,inputs:[],outputs:[]};
  const queue=[start],seen=new Map([[identify(initial),start]]);
  const ends=goals.map(()=>[]),paid={search:0,edges:0};
  let limited=false;
  for(const node of queue){
    let all=true;
    for(const [g,goal]of goals.entries()){
      if(goal(node.state))ends[g].push(node);
      else all=false;
    }
    if(node.depth>=horizon||node!==start&&all)continue;
    if(paid.search>=limits.search||paid.edges+acts.length>limits.edges){
      limited=true;
      continue;
    }
    paid.search++;
    for(const act of acts){
      const state=next(node.state,act);
      paid.edges++;
      const id=identify(state);
      if(!seen.has(id)){
        const entry={state,depth:node.depth+1,inputs:[],outputs:[]};
        seen.set(id,entry);
        queue.push(entry);
      }
      const target=seen.get(id);
      target.inputs.push({act,node});
      node.outputs.push(target);
    }
  }
  const choices=ends.map(roots=>{
    // A concrete path in a truncated graph is a witness, but its length
    // is an upper bound. A missing path in that graph is unknown.
    const witness=new Map(roots.map(x=>[x,{d:0}]));
    for(const entry of roots){
      for(const {act,node} of entry.inputs){
        if(witness.has(node))continue;
        witness.set(node,{d:witness.get(entry).d+1,act,via:entry});
        roots.push(node);
      }
    }
    return acts.map((act,i)=>{
      let t=witness.get(start.outputs[i]);
      if(!t||t.d>=horizon)return {act,status:limited?'unknown':'exhausted'};
      const steps=[act];
      while(t.d){steps.push(t.act);t=witness.get(t.via)}
      return {act,status:limited?'feasible':'shortest',steps};
    });
  });
  return {choices,paid,limited,states:queue.length};
}
