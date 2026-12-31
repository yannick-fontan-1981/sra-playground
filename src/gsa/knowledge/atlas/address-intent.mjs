// A receptor and a change to every place may be compatible demands.
// Search for a joint continuation while the distinction can still
// affect the next decision. Evidence from leaving a place revises it.
import {tour} from '../../factors/itinerary.mjs';
import {taxicab} from '../../factors/scene.mjs';
import {orderSteps,consistentExclusion,exclude} from './address-recovery.mjs';
import {conditional} from './address-conditions.mjs';
import {offers} from './address-space.mjs';

export function begin(field){
  const {start,tracks}=field;
  return {field,where:start,tracks,visited:new Set([start]),forbidden:new Map(),
    spent:new Set(),scope:'possible',links:0};
}

const inks=(s,{bbox:[a,b,u,v]})=>{
  const colors=new Set();
  for(let y=b;y<=v;y++)for(let x=a;x<=u;x++)colors.add(s.rows[y][x]);
  return [...colors].sort((a,b)=>a-b);
};

// Signs shared by the touched positions, absent in ALL ordinary
// controls, predict a mark left behind by departure. A later erosion
// of that mark must invalidate the supposed durable obligation.
export function residual(state,s,cost){
  const {field,where,visited,spent}=state;
  const {points,goals}=field;
  if(!cost.assess(1,points.length))return {lack:'limit'};
  const controls=points.flatMap((t,i)=>visited.has(i)||goals.includes(i)?[]:[inks(s,t)]);
  if(!controls.length||!spent.size)return {lack:'uncontrolled'};
  const treated=[...new Set([...spent,where])].map(i=>inks(s,points[i]));
  const term='reasoning.abduction.difference';
  const delta=cost.q?cost.q.ask(term,{
    [term+'#treatment']:treated,[term+'#control']:controls
  },'signature-of-visits').value:
    treated[0].filter(t=>treated.every(r=>r.includes(t))&&controls.every(r=>!r.includes(t)));
  if(!delta)return {lack:'difference'};
  const before=state.signature;
  const kept=before?delta.filter(t=>before.includes(t)):delta;
  state.scope=kept.length?'trail':'restored';
  state.signature=kept;
  return {touched:treated.length,controls:controls.length,common:delta,surviving:kept,
    ...(before&&{lost:before.filter(t=>!kept.includes(t))})};
}

function checked(goal,required,route,cost){
  if(goal!==route.at(-1))return false;
  if(!required.length)return true;
  if(!cost.assess(1,route.length))return false;
  const term='world.goal.finish';
  const remaining=required.toSorted((a,b)=>a-b);
  if(!cost.q)return remaining.every(i=>route.includes(i));
  const index=cost.q.ask(term,{
    [term+'#remaining']:remaining,
    [term+'#removals']:route.map(i=>[i]),
    [term+'#additions']:route.map(()=>[])
  },'obligations-remaining').value;
  return index!=null&&index>=0;
}

function search(state,allowed,remaining,goal,required,cost,record,options){
  const {budget}=cost,{field,forbidden,where,visited}=state;
  if(budget.walks<1||budget.search<1||budget.edges<1||!cost.open()){
    record.push({lack:'search-budget'});return;
  }
  const need=new Set(required);
  const edges=field.edges.map((a,i)=>a.filter(e=>!e.barrier&&
    (i!==where||allowed.includes(e.to))&&!forbidden.get(i)?.has(e.to)&&
    (!required.length||!visited.has(e.to))&&(i!==goal||!need.size)));
  orderSteps(field.points,edges,options.order);
  const degree=Math.max(1,...edges.map(t=>t.length));
  const size=edges.reduce((n,t)=>n+t.length,0);
  // Charge the construction, and reserve the maximum number of
  // possible successor transitions per expansion. Connectivity and
  // pruning comparisons within tour are included in wall time.
  const limit=Math.min(budget.search,Math.floor((budget.edges-size)/degree));
  if(limit<1){record.push({lack:'edge-budget'});return}
  budget.walks--;budget.edges-=size;
  const meter={expanded:0};
  const found=tour({edges,start:where,goal,required,limit:remaining,budget:limit,meter});
  budget.search-=meter.expanded;budget.edges-=degree*meter.expanded;
  const route=found?.path.map(e=>e.to);
  const valid=!!route?.length&&checked(goal,required,route,cost);
  record.push({goal,required:required.length,limit,expanded:meter.expanded,
    cut:!!meter.limited,valid,...valid&&{route},
    ...options.reuseExclusion&&!found&&!meter.limited&&{complete:true}});
  return valid?route:undefined;
}

export function choose(state,s,remaining,cost,options){
  const {field:h,visited,where,forbidden}=state;
  const trace={attempts:[],scope:state.scope,visited:visited.size};
  const stop=lack=>({trace,lack});
  const allowed=offers(s,h,where,options).filter(i=>!forbidden.get(where)?.has(i));
  trace.allowed=allowed;
  if(!allowed.length)return stop('no-permitted-successor');
  if(h.goals.length!==1)return stop('rival-receptors');
  const goal=h.goals[0];
  if(where===goal)return stop('satisfied-without-credit');
  const remainingSites=h.points.flatMap((t,i)=>visited.has(i)?[]:[i]);
  const canComplete=remainingSites.length<=remaining&&remainingSites.length>1;
  const covered=options.reuseExclusion&&consistentExclusion(state,allowed,remaining,goal,cost);
  if(covered)trace.exclusion=covered;
  if(covered&&state.scope==='trail')return stop('no-joint-project');
  const exhaust=!covered&&!options.visitOnly&&canComplete&&(state.scope==='trail'||
    (!options.noProtection&&state.scope==='possible'));
  const wanted=exhaust?remainingSites:[];
  trace.question=state.links?'does-the-trail-persist':'which-part-arrives-and-leaves';
  trace.hypotheses=['reach',...canComplete?['exhaust-and-reach']:[]];
  trace.threatened=exhaust?'premature-closure':undefined;
  trace.goal=goal;
  if(options.local||options.nearest){
    const d=i=>taxicab(h.points[goal].p,h.points[i].p);
    const ranked=allowed.slice().sort((a,b)=>Number(visited.has(a))-Number(visited.has(b))||
      (options.nearest?d(a)-d(b):0));
    return {trace,plan:[ranked[0]],reason:options.nearest?'near':'local'};
  }
  if(state.dependency){
    const project=conditional(state,allowed,remaining,cost,options,trace);
    if(project)return project;
  }
  const kept=state.tail;
  if(kept&&!kept.binding&&kept.route.length<=remaining&&allowed.includes(kept.route[0])&&
      kept.goal===goal&&!!wanted.length===kept.cover&&
      !options.noReuse&&cost.assess(1,kept.route.length)&&checked(goal,wanted,kept.route,cost)){
    trace.revalidated=kept.route.length;
    return {trace,plan:kept.route,cover:kept.cover,reason:'continued'};
  }
  if(exhaust){
    const plan=search(state,allowed,remaining,goal,wanted,cost,trace.attempts,options);
    if(plan)return {trace,plan,cover:true,reason:state.scope==='trail'?'marked':'both'};
    if(options.reuseExclusion)exclude(state,allowed,remaining,goal,trace.attempts.at(-1));
    if(state.scope==='trail')return stop('no-joint-project');
  }
  const plan=search(state,allowed,remaining,goal,[],cost,trace.attempts,options);
  if(plan)return {trace,plan,cover:false,reason:'reach'};
  return stop(trace.attempts.some(t=>t.cut||t.lack)?'project-budget':'unreachable-in-model');
}
