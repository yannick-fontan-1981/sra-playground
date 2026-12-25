// Forward composition over effects. The planner sees state variables,
// preconditions and estimators, never a display, a teacher or an interface.
export function alternatives(initial,operators,goals,{identify,remaining,limit=1800,avoid}){
  const start={state:initial,cost:0,risk:0},queue=[start],best=new Map(),reached=new Map();
  best.set(identify(initial),0);
  let evaluated=0,expanded=0;
  for(const node of queue){
    if(++expanded>limit)break;
    if(node.cost>=remaining)continue;
    for(const op of operators){
      if(node.cost===0&&avoid?.(op))continue;
      const edge=op.project(node.state);
      if(!edge)continue;
      const cost=node.cost+(edge.cost??1);
      if(cost>remaining)continue;
      const risk=node.risk+(edge.risk??0);
      const k=identify(edge.state);
      if((best.get(k)??Infinity)<=cost+risk)continue;
      best.set(k,cost+risk);
      const next={state:edge.state,parent:node,op,edge,cost,risk};
      queue.push(next);
      for(const goal of goals){
        evaluated++;
        if(!goal.holds(edge.state,edge))continue;
        const value=goal.worth(edge.state,edge)-goal.charge(cost,risk);
        const prior=reached.get(goal);
        if(!prior||value>prior.value)reached.set(goal,{goal,value,next});
      }
    }
  }
  const paths=[...reached.values()].sort((a,b)=>b.value-a.value);
  function trace(node){
    const path=[];
    while(node.parent){path.push({command:node.op.command,edge:node.edge});node=node.parent}
    return path.reverse();
  }
  return {paths:paths.map(({goal,value,next})=>({goal,value,path:trace(next)})),
    expanded:Math.min(limit,expanded),evaluated,cut:expanded>limit};
}
