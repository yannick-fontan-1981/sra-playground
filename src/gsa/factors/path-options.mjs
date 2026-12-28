// Compare different ways to request the very same site. An edit of
// a recorded path may not need a physical passage. These are conditional
// forecasts, and only the actually observed command confirms its effect.
import {unit,at,key,move} from './scene.mjs';
import {revisit,precedents} from './continuations.mjs';

export function editPath({edges,goal,required},path,to,byAddress){
  const start=path.at(-1);
  if(!edges[start])return;
  const edge=edges[start].some(t=>t.to===to);
  const recorded=path.includes(to);
  const status=to===start?'unchanged':!edge&&!(byAddress&&recorded)?'inaccessible':
    recorded?'truncate':to===goal?(required.every(t=>t===to||path.includes(t))?'complete':'premature'):'extend';
  const update=['extend','complete','truncate'].includes(status);
  const next=update?revisit(path,to,true).path:path;
  return {status,recorded,edge,end:next.at(-1),size:next.length,removed:Math.max(0,path.length-next.length)};
}

export function comparison(model,path,menu){
  const {sites,step}=model;
  const head=sites[path.at(-1)];
  if(!head)return [];
  const pairs=[];
  for(const d of menu.filter(move)){
    const p=key(at(head,unit[d],step));
    const to=sites.findIndex(t=>key(t)===p);
    if(to<0)continue;
    const walk=editPath(model,path,to,false);
    const point=editPath(model,path,to,true);
    pairs.push({to,d,edge:walk.edge,walk:walk.status,point:point.status,removed:point.removed,
      head:point.end,available:menu.includes(6),same:point.end===walk.end&&point.size===walk.size});
  }
  return pairs;
}

export function bindDirections(model,steps,menu){
  let path=[model.start];
  const bound=[];
  for(const step of steps){
    const choices=comparison(model,path,menu).filter(t=>t.to===step.to&&t.same&&
      (t.walk==='extend'||t.walk==='complete'));
    if(choices.length!==1)return;
    bound.push({...step,command:{d:choices[0].d}});
    path.push(step.to);
  }
  return bound;
}

// For each competitor keep the number of immediate choices and the
// cheapest attainable completion. Equal branching need not mean equal
// effort. Several possible meters remain independent until one survives.
export function backwardOffers({edges,goal},from,reserves=[],stats=precedents(edges,goal)){
  if(!stats||!edges[from])return;
  const {distance,ways}=stats;
  const options=edges[from].map(({to})=>{
    const cost=1+distance[to];
    return {to,degree:edges[to].length,cost:Number.isFinite(cost)?cost:null,
      ways:ways[to],optimal:cost===distance[from]&&ways[to]>0,
      affordable:reserves.map(n=>cost<=n)};
  });
  const contrasts=options.flatMap((a,i)=>options.slice(i+1).filter(b=>
    a.degree===b.degree&&a.cost!==b.cost).map(b=>[a.to,b.to]));
  return {options,contrasts};
}
export function navigation(model){
  const {edges,goal,law}=model;
  return law==='directed'?{model,stats:precedents(edges,goal)}:{model};
}
export function alternativesAt({model,stats},expected,menu,step,left){
  const history=expected.path;
  if(stats){
    const budgets=expected.meters.map(t=>t.left);
    const values=backwardOffers(model,history.at(-1),budgets,stats);
    const chosen=values.options.find(t=>t.to===step.to);
    return {budgets,...values,viable:chosen?.cost!=null&&chosen.cost<=left};
  }
  const pairs=comparison(model,history,menu);
  const pair=pairs.find(t=>t.to===step.to);
  const access=editPath(model,history,step.to,!!step.command.p);
  return {pairs,via:step.command.p?'address':'edge',alternate:pair?.same&&pair.available?
    (step.command.p?{d:pair.d}:{d:6,p:model.sites[step.to]}):undefined,
    viable:['extend','complete'].includes(access.status)};
}
