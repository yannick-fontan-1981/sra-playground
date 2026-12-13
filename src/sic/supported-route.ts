import { findRelayPlan, type RelayModel, type RelayState, type RelayStep } from './observed-relay-plan.ts';

const distance = (a:number,b:number) => Math.abs(a%64-b%64)+Math.abs((a>>6)-(b>>6));
const axes = [-64,64,-1,1];

// A straight breach must start on reachable land and end on a distinct
// component. Equal costs are broken by the distance to the visible targets.
export function missingSpan(model:RelayModel,start:RelayState):number[] | undefined {
  const land = new Set(start.actors);
  for(const cell of land) for(const axis of axes){
    if(model.floor.has(cell+axis))land.add(cell+axis);
  }
  if(model.goals.some(g=>land.has(g)))return;
  const sites = [...land].flatMap(c=>axes.flatMap(axis=>{
    const span:number[]=[];
    let dest=c+axis;
    while(model.water.has(dest)&&span.length<start.loads.length){
      span.push(dest);
      dest+=axis;
    }
    if(!span.length||land.has(dest)||!model.floor.has(dest))return [];
    const proximity=Math.min(...model.goals.map(g=>distance(dest,g)));
    return [{span,proximity}];
  }));
  sites.sort((a,b)=>a.span.length-b.span.length||a.proximity-b.proximity);
  return sites[0]?.span;
}

type Schedule = {yieldControl:()=>Promise<void>;signal?:AbortSignal};

// Keep the cost of the two searches separate. A partial span is never
// released as a route. The receiving shore still needs a feasible suffix.
export async function composeSupportedRoute(model:RelayModel,start:RelayState,options:Schedule):Promise<RelayStep[]|undefined>{
  const span=missingSpan(model,start);
  if(!span||!start.subjects?.length||!start.reflectors.length)return;
  const remaining=(s:RelayState)=>span.filter(c=>!s.supports.includes(c));
  const search={...options,singleStep:true,maxNodes:24000};
  const build=await findRelayPlan({...model,trigger:''},start,{...search,objective:{
    accept:s=>!remaining(s).length,
    admit:s=>s.supports.every(c=>span.includes(c))&&s.subjects?.length===start.subjects?.length &&
      s.loads.length>=remaining(s).length,
    rank:s=>remaining(s).reduce((n,c)=>n+10+Math.min(...s.loads.map(l=>distance(l,c))),0)*4,
  }});
  if(!build?.length||options.signal?.aborted)return;
  const next=build.at(-1)!;
  const reach=await findRelayPlan({...model,activeActor:next.actor},next.after,{...search,objective:{
    accept:s=>model.goals.every(g=>s.actors.includes(g)),
    rank:s=>s.actors.reduce((n,p)=>n+2*Math.min(...model.goals.map(g=>distance(p,g))),0)
      +10*(s.subjects?.length??0)-20*s.supports.length,
  }});
  if(reach?.length)return [...build,...reach];
}
