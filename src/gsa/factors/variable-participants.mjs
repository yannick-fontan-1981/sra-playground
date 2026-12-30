// An observation that has no effect on permission to enter a place can
// still change the participant of a relation. Ask for a change of partner
// and explicitly forecast both the route and the point of disagreement.
import {controlledRelations,guardedRelations} from './controlled-relations.mjs';
import {conditioned,successor} from './observed-channels.mjs';
import {asCompletion} from './completion-binding.mjs';
import {key,unit,at} from './scene.mjs';
import {problemOf} from './intervention-field.mjs';
import {markedPlaces} from './instrument-discovery.mjs';

const palette=v=>v.split('.').sort().join('.');
const code=t=>t.samples.join('.');
const tag=(from,to,value)=>JSON.stringify([from,to,value]);

export function witnessed(input,before,after){
  const from=before.start,to=after.start;
  if(from===to)return;
  const x=before.items.get(to),y=after.items.get(from);
  if(!x||!y||palette(code(x))!==palette(code(y)))return;
  return {input,from,to,value:code(x)};
}
export function relationTable({field,background,grouped,channels,witnesses}){
  if(!witnesses?.length||!channels?.length)return;
  const marked=markedPlaces(field,background,new Set());
  const terms=marked.filter(t=>!grouped?.has(t.id)).map(({id})=>({id,value:code(field.items.get(id))}));
  const q=controlledRelations({terms,processes:channels,witnesses,identify:palette});
  if(q.cut||!q.edges.some(e=>e.changed))return;
  return {...q,marked};
}

// More contacts offer more tests of what the intervention can affect.
// Count independent unknown terms adjacent to this landing, not pixels.
// This value orders experiments only when the main goal is out of reach.
function opportunities(field,marked,known,visited,id){
  const terms=new Set(marked.filter(t=>!known.has(t.id)&&!visited.has(t.id)).map(t=>t.id));
  const p=field.items.get(id).p;
  return unit.slice(1).filter(d=>terms.has(key(at(p,d,field.stride)))).length;
}
export function bindUses(plan,start,processes,edges){
  const phases=new Map(processes.map(t=>[t,t.index]));
  const uses=[];
  for(const [index,input]of plan.steps.entries()){
    const from=index?plan.arrivals[index-1]:start;
    const to=plan.arrivals[index];
    if(from!==to&&edges.some(t=>t.input===input)){
      const r=edges.find(e=>e.from===from&&e.to===to&&e.input===input&&phases.get(e.process)===e.index);
      if(!r)return;
      uses.push({index,relation:{input,from,to,condition:r.index,cause:r.process.input,changed:r.changed}});
    }
    for(const c of processes)if(c.input===input)phases.set(c,successor(c,phases.get(c)));
  }
  return {...plan,uses};
}
export function reviseRelations(options,visited,q,informative=true){
  const {field,background,menu,links,blocked,channels,barred,local,remaining,grouped,limit=16384}=options;
  const {edges,marked}=q;
  const ends=new Set(edges.flatMap(t=>[t.from,t.to]));
  const known=new Set([...channels.flatMap(t=>t.ids),...ends,...grouped??[]]);
  const allowed=v=>!barred.has(v)&&!v.split('.').every(s=>Number(s)===background);
  const items=new Map(field.items);
  for(const [k,t]of items)items.set(k,{...t,open:k===field.start||k===field.target||
    (t.open||known.has(k))&&allowed(code(t))||channels.some(c=>c.ids.includes(k))});
  const register=new Map();
  const world=problemOf({...field,items},menu,links,blocked);
  const combined=world&&conditioned(world,channels,allowed,(v,e)=>!local.has(tag(e.from,e.to,v)),register);
  const bound=combined&&guardedRelations(combined,edges,register);
  if(!bound)return {conflict:true};
  let expanded=0,simulations=0,best,score=-Infinity;
  const goals=[field.target,...[...ends].filter(k=>!visited.has(k)&&k!==field.target)];
  for(const at of goals){
    if(expanded>=limit)return {expanded,simulations,best,cut:true};
    const terminal=at===field.target;
    const plan=asCompletion({...bound,goal:{at}},{guarded:true,directed:true,
      horizon:remaining-Number(!terminal),limit:limit-expanded});
    expanded+=plan.expanded;simulations++;
    if(!plan.steps?.length)continue;
    const result=bindUses(plan,field.start,channels,edges);
    if(!result)continue;
    if(terminal)return {expanded,simulations,best:result};
    if(!result.uses.some(t=>t.relation.changed))continue;
    const access=opportunities(field,marked,known,visited,at);
    const value=(1+(informative?access:0))/plan.steps.length;
    if(value>score){
      score=value;
      best={...result,interest:at,access};
    }
  }
  return {expanded,simulations,best};
}
