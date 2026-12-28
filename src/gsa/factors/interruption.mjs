// Find how long a predicate must remain false *consecutively* to
// complete the goal. The bound concerns the longest interruption, not
// the total number of losses. A known feasible suffix is an upper bound.
// Duration and budget here are measured in accepted commands.
import {firstGoal} from './search.mjs';
import {encoded} from './collections.mjs';

export function interruption(path,holds){
  let peak=0,start;
  const intervals=[];
  for(const [i,{edge}] of path.entries()){
    if(holds(edge.state)){
      if(start!=null)intervals.push([start,i]);
      start=undefined;
    }else{
      start??=i;peak=Math.max(peak,i-start+1);
    }
  }
  if(start!=null)intervals.push([start,path.length]);
  return {peak,intervals};
}
export function shortestInterruption(initial,path,{holds,goal,operators,identify,limit=3000}){
  if(!holds(initial)||!path.length||!goal(path.at(-1).edge.state)||!holds(path.at(-1).edge.state))
    throw Error('Require a protected initial state and a complete, restored witness');
  const before=interruption(path,holds);
  let best=path,low=0,high=before.peak,spent=0;
  const trials=[];
  while(low<high&&spent<limit){
    const bound=Math.floor((low+high)/2);
    const finish=firstGoal(z=>!z.debt&&goal(z.state));
    const step=(z,left,first)=>operators(z.state,left,first).map(op=>({
      command:op.command,project(node){
        const edge=op.project(node.state);
        if(!edge)return;
        const debt=holds(edge.state)?0:node.debt+1;
        if(debt<=bound)return {state:{state:edge.state,debt},source:edge};
      }
    }));
    const r=finish.search({state:initial,debt:0},step,{
      remaining:path.length,limit:limit-spent,identify:z=>encoded([identify(z.state),z.debt])
    });
    spent+=r.expanded;
    const candidate=r.paths[0]?.path;
    trials.push({bound,expanded:r.expanded,cut:r.cut,found:!!candidate});
    if(candidate){
      best=candidate.map(t=>({command:t.command,edge:t.edge.source}));
      high=interruption(best,holds).peak;
    }else if(r.cut)break;
    else low=bound+1;
  }
  return {path:best,proof:{before,after:interruption(best,holds),lower:low,upper:high,
    proven:low===high,budget:path.length,expanded:spent,trials}};
}
