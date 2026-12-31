// Versioned, serializable local knowledge. This module has no access
// to a planner, a game, a preference table or an action sink.
import {record} from '../atlas/catalogue.mjs';

export const version=1;
export const categories=Object.freeze({
  observation:'experience',entity:'model',assertion:'model',hypothesis:'model',
  law:'principle',goal:'model',obligation:'principle',need:'metacognition',
  project:'principle',decision:'metacognition',feedback:'experience'
});
export const functions=Object.freeze(['description','reasoning','mobilization']);
export const states=Object.freeze(['observed','derived','assumed','projected','contradicted','unknown','expired']);
const fields={
  observation:'phase image menu remaining event origin',
  entity:'type traces parts coordinates roles continuity occlusion separation',
  assertion:'subject relation domain',
  hypothesis:'assumptions excludes discriminants forecasts counterexamples',
  law:'operation necessary sufficient added removed duration exceptions cost',
  goal:'result evidence completion rivals signal',
  obligation:'condition mode beneficiary due means capacity witness',
  need:'missing affected value measurement lastUseful',
  project:'steps requires outcomes commitments remainingCost risks resume abandon',
  decision:'hypotheses projects admissible reasons command rejected abstain',
  feedback:'actual forecast measurement comparison revision affordable'
};
export const vocabulary=Object.freeze(Object.fromEntries(Object.entries(fields)
  .map(([k,s])=>[k,Object.freeze(s.split(' '))])));
const reject=()=>{throw Error('Non-serializable local fact')};
export function plain(value){
  if(value===null||['string','boolean'].includes(typeof value)||Number.isFinite(value))return;
  if(!value||typeof value!=='object')return reject();
  if(Array.isArray(value)){
    if(Object.keys(value).length!==value.length)return reject();
    for(const v of value)plain(v);
  }else{
    record(value,Object.keys(value));
    for(const v of Object.values(value))plain(v);
  }
}
export function immutable(x){
  if(x&&typeof x==='object'&&!Object.isFrozen(x)){
    for(const v of Object.values(x))immutable(v);
    Object.freeze(x);
  }
  return x;
}
export function canonical(x){
  if(!x||typeof x!=='object')return JSON.stringify(x);
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
  return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
}
const natural=x=>Number.isSafeInteger(x)&&x>=0;
const label=x=>typeof x==='string'&&x.length>0;
const labels=xs=>Array.isArray(xs)&&xs.every(label);
const unique=xs=>Array.from(new Set(xs)).sort();
const out=s=>s==='contradicted'||s==='expired';
const roles={
  observation:'description',entity:'description',assertion:'description',hypothesis:'reasoning',
  law:'reasoning',goal:'reasoning',need:'mobilization',obligation:'reasoning',project:'reasoning',
  decision:'mobilization',feedback:'description'
};
function check(key,x){
  if(!Object.hasOwn(vocabulary,key))throw Error('Unknown claim kind');
  record(x,vocabulary[key]);plain(x);
  if(key==='observation'&&(!['before','after','boundary'].includes(x.phase)||
    !Array.isArray(x.menu)||!natural(x.remaining)||!label(x.origin)))throw Error('Invalid observation');
  if(key==='entity'&&(!labels(x.roles)||!Array.isArray(x.traces)))throw Error('Invalid entity');
  if(key==='law'&&(!Array.isArray(x.necessary)||!Array.isArray(x.sufficient)||
    !natural(x.duration)||!natural(x.cost)))throw Error('Invalid law');
  if(key==='obligation'&&(!['establish','maintain','avoid','release'].includes(x.mode)||
    !natural(x.due)||!natural(x.capacity)))throw Error('Invalid obligation');
  if(key==='need'&&!natural(x.lastUseful))throw Error('Invalid deadline');
  if(key==='project'&&(!natural(x.remainingCost)||!Array.isArray(x.steps)))throw Error('Invalid project');
  if(key==='decision'&&((x.command===null)!==label(x.abstain)))throw Error('Decision or abstention');
}

// All references are local. Independent support is the union of the
// observation / computation roots, never the number of intermediate votes.
export function knowledge(options={}){
  record(options,[],['episode','tick']);
  return instantiate(options);
}
function instantiate({episode=0,tick=0},prior){
  if(!natural(episode)||!natural(tick))throw Error('Invalid scope');
  const rows=new Map(),dependents=new Map();
  let simulation=false;
  const get=id=>rows.get(id);
  const current=id=>{const x=get(id);return x&&!out(x.status)?x:undefined};
  const roots=ids=>unique(ids.flatMap(id=>{
    const entry=get(id);
    if(!entry)throw Error('Unknown reference');
    return entry.basis;
  }));
  function put(kind,id,value,options={}){
    record(options,[],['status','premises','sources','until','region','withdraw','use']);
    const {premises=[],sources=[],status='derived',until=null,region=null,
      withdraw=[],use=roles[kind]}=options;
    if(!label(id)||!states.includes(status)||out(status)||!functions.includes(use)||
      !labels(premises)||!labels(sources)||!labels(withdraw)||
      until!==null&&(!natural(until)||until<tick))throw Error('Invalid scoped claim');
    if(simulation&&(status==='observed'||kind==='feedback'||kind==='observation'))
      throw Error('Simulation cannot create an observation');
    if(premises.includes(id)||premises.some(k=>!current(k)))throw Error('Missing or withdrawn premise');
    if(!sources.length&&!premises.length)throw Error('Unattributed claim');
    check(kind,value);plain(region);
    const x={version,episode,at:tick,until,region,kind,id,category:categories[kind],use,
      status,premises:unique(premises),sources:unique(sources),withdraw:unique(withdraw),
      basis:unique([...sources,...roots(premises)]),value};
    if(rows.has(id)){
      if(canonical(get(id))!==canonical(x))throw Error('Conflicting local identity');
      return get(id);
    }
    const item=immutable(structuredClone(x));
    rows.set(id,item);
    for(const k of item.premises){
      if(!dependents.has(k))dependents.set(k,new Set());
      dependents.get(k).add(id);
    }
    return item;
  }
  function retract(id,reason,status='contradicted'){
    if(!label(reason)||!out(status)||!rows.has(id))throw Error('Invalid withdrawal');
    const todo=[id],lost=[];
    for(const k of todo){
      const fact=current(k);if(!fact)continue;
      const direct=id===k;
      rows.set(k,immutable({...fact,status:direct?status:'expired',
        revision:{at:tick,reason,root:id}}));
      lost.push(k);
      for(const child of dependents.get(k)??[])todo.push(child);
    }
    return unique(lost);
  }
  function advance(to=tick+1){
    if(!natural(to)||to<tick)throw Error('Backwards time');
    tick=to;
    const lost=[];
    for(const x of rows.values())if(!out(x.status)&&x.until!==null&&x.until<tick)
      lost.push(...retract(x.id,'elapsed','expired'));
    return unique(lost);
  }
  function snapshot({all=false}={}){
    return {version,episode,tick,simulation,items:Array.from(rows.values())
      .filter(t=>all||!out(t.status)).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)};
  }
  function fork(){
    return instantiate({episode,tick},rows);
  }
  if(prior){
    for(const [k,v]of prior){
      rows.set(k,v);
      for(const parent of v.premises){
        if(!dependents.has(parent))dependents.set(parent,new Set());
        dependents.get(parent).add(k);
      }
    }
    simulation=true;
  }
  return Object.freeze({get,current,roots,put,retract,advance,snapshot,fork});
}

// Compatible concurrent roles on the same site use one physical unit.
// Count distinct sites over each closed time window, including overlaps.
export function occupancy(assignments,capacities){
  for(const a of assignments){
    if(!label(a.holder)||!label(a.role)||a.site==null||!natural(a.from)||
      !natural(a.until)||a.until<a.from||!natural(capacities[a.holder]))throw Error('Invalid resource window');
  }
  for(const x of assignments){
    const simultaneous=assignments.filter(t=>t.holder===x.holder&&t.from<=x.from&&t.until>=x.from);
    if(new Set(simultaneous.map(t=>canonical(t.site))).size>capacities[x.holder])
      return {valid:false,at:x.from,holder:x.holder,reason:'capacity'};
    for(const a of simultaneous)if(simultaneous.some(b=>a!==b&&a.excludes?.includes(b.role)))
      return {valid:false,at:x.from,holder:x.holder,reason:'incompatible-roles'};
  }
  return {valid:true};
}
