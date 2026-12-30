// Each symbol may govern one of several values. Keep the assignments
// as a relation, never a table of complete permutations. The matching
// condition is available only when the caller warrants exclusive roles.
import {reserve} from '../exclusive-resources.ts';
import {verifyContinuation} from '../verified-continuation.ts';
import {changeAmount} from './capacity-routes.mjs';

export const assignmentLimits=Object.freeze({variables:12,controls:16,interpretations:24,
  expansions:4096,edgeChecks:131072,remaining:32});
const {variables,controls,interpretations,expansions,edgeChecks,remaining}=assignmentLimits;
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const indices=n=>Array.from({length:n},(_,i)=>i);
const accept=(values,i,value)=>values[i]==null||values[i].includes(value);
export const assignmentFields='calls examined aligned latent refused capacity conflicts screened guaranteed possible rejected costed evaluated capped checks binding uncertain selected verified active learned suspended'.split(' ');
export const assignmentCounts=()=>Object.fromEntries(assignmentFields.map(k=>[k,0]));

// Extract exactly the supported edges under the declared hypothesis.
// Row-wise fitting is retained as a negative control and for relations
// which need not be injective. A Hall deficit is not general evidence.
export function bind(domains,columns,joint=true){
  if(!joint)return domains.every(v=>v.length)?{possible:true,roles:domains}:
    {possible:false,witness:{rows:[domains.findIndex(v=>!v.length)],slots:[]}};
  const match=reserve(domains,columns);
  if(!match.exact)return {possible:false,witness:match.witness()};
  const roles=domains.map((set,i)=>set.filter(j=>match.allowed(i,j)));
  return {possible:true,roles};
}

const next=(h,i,j,v,a)=>changeAmount(v,h.amounts[a][j],h.capacity[i],h.law);
const terminal=(v,allowed)=>v.every((x,i)=>accept(allowed,i,x));
const valid=(values,c)=>Array.isArray(values)&&values.length===c.length&&values.every((v,i)=>natural(v)&&v<=c[i]);

// Recover a correspondence between effects and their possible roles.
// The target values play no part in filtering past observations.
export function recover(h,samples,{joint=true,named=false}={}){
  const n=h.capacity.length;
  if(!n||n>variables||!h.capacity.every(v=>natural(v)&&v<=256)||
    !['clip','cycle'].includes(h.law)||h.amounts.length>controls||
    !h.amounts.every(d=>d.length===n&&d.every(k=>natural(k)&&k<=256)))return;
  if(!samples.every(t=>natural(t.i)&&t.i<h.amounts.length&&valid(t.a,h.capacity)&&valid(t.b,h.capacity)))return;
  const cells=indices(n);
  // A row is a receiver. A column names one contribution in each operation.
  const domains=cells.map(i=>(named?[i]:cells).filter(j=>
    samples.every(t=>next(h,i,j,t.a[i],t.i)===t.b[i])));
  const bound=bind(domains,n,joint);
  if(!bound.possible)return bound;
  return {...bound,h,joint,edges:bound.roles.reduce((z,v)=>z+v.length,0)};
}

// Nonnegative additions under one clipping or cycling law commute.
// Evaluate the entire prefix on candidate edges. A valid assignment
// must satisfy every condition at once, with the same binding throughout.
export function project(relation,values,path){
  const {roles,h}=relation;
  if(!valid(values,h.capacity)||path.some(i=>!natural(i)||!h.amounts[i])||
      new Set(path).size!==path.length)return;
  return roles.map((row,i)=>row.map(j=>path.reduce((v,k)=>next(h,i,j,v,k),values[i])));
}
export function completion(relation,projected,allowed){
  const {roles,h,joint}=relation;
  const good=roles.map((row,i)=>row.filter((_,k)=>accept(allowed,i,projected[i][k])));
  if(good.every((r,i)=>r.length===roles[i].length))return {kind:'guaranteed',roles};
  if(good.some(row=>!row.length))return {kind:'refused',reason:'no value'};
  const result=bind(good,h.capacity.length,joint);
  return result.possible?{kind:'possible',roles:result.roles}:
    {kind:'refused',reason:'conflicting assignments',witness:result.witness};
}

// Check a chosen order with actual per-operation cost. At most one use
// per resource. An earlier terminal prefix supersedes any proposed suffix.
export function checkAssignment(relation,values,path,allowed,left,active,roles=relation.roles){
  const {h}=relation;
  if(!valid(values,h.capacity)||!path.length||roles.length!==relation.roles.length||!roles.every((r,i)=>r.length&&r.every(j=>relation.roles[i].includes(j))))return;
  if(relation.joint&&!reserve(roles,h.capacity.length).exact)return;
  const start=roles.map((row,i)=>row.map(()=>values[i]));
  const reached=state=>state.every((r,i)=>r.every(x=>accept(allowed,i,x)));
  const available=new Set(active);
  return verifyContinuation(start,path,left,(state,k)=>{
    if(!h.amounts[k]||!available.delete(k))return;
    return roles.map((row,i)=>row.map((j,c)=>next(h,i,j,state[i][c],k)));
  },reached);
}

function* subsets(list,n,base=[],from=0){
  if(n===0){yield base;return}
  for(let i=from;i<=list.length-n;i++)yield*subsets(list,n-1,[...base,list[i]],i+1);
}
const projectionKey=rows=>rows.map(r=>[...new Set(r)].sort((a,b)=>a-b).join('.')).join('/');

export function plans(problem,relations,m=assignmentCounts()){
  const {values,allowed,active,left}=problem;
  if(!Number.isSafeInteger(left)||left<=0||!active?.length||active.length>controls||!relations.length||
    relations.length>interpretations||!active.every(natural)||new Set(active).size!==active.length||
    values.length!==allowed.length||terminal(values,allowed))return;
  let used=0,cost=0;
  const worlds=relations.map(relation=>({relation,options:new Map(),minimum:Infinity}));
  for(let n=1;n<=Math.min(left,remaining,active.length);n++){
    for(const path of subsets(active,n)){
      for(const world of worlds){
        if(world.options.size===active.length)continue;
        const {relation}=world;
        if(path.every(i=>world.options.has(i)))continue;
        const price=path.length*relation.edges;
        if(used>=expansions||cost+price>edgeChecks){m.capped++;return}
        used++;m.costed++;cost+=price;m.evaluated+=price;
        const output=project(relation,values,path);
        if(!output)return;
        const forecast=completion(relation,output,allowed);
        if(forecast.kind==='refused'){
          m.rejected++;
          if(forecast.witness)m.conflicts++;
          continue;
        }
        m[forecast.kind]++;
        for(const i of path){
          if(world.options.has(i))continue;
          const commands=[i,...path.filter(t=>t!==i)];
          const checked=checkAssignment(relation,values,commands,allowed,left,active,forecast.roles);
          m.checks++;
          if(!checked)continue;
          const first=project(relation,values,[i]);
          const key=projectionKey(first);
          world.minimum=Math.min(world.minimum,n);
          world.options.set(i,{commands,forecast,key,first});
        }
      }
    }
    if(worlds.every(w=>w.options.size===active.length))break;
  }
  return worlds.filter(t=>t.options.size);
}

// Prefer an action that preserves a short course in competing models.
// One observation in one world is one vote, independently of the number
// of assignments encoding it. No score or outcome from the episode is used.
function rank(t){
  return [t.noCourse,t.extra,t.conditional,-t.contrast,t.longest,t.shortest];
}
function compare(a,b){
  const l=rank(a),r=rank(b);
  for(const [i,x]of l.entries())if(x!==r[i])return x-r[i];
  return 0;
}
export function chooseAssignment(problem,{joint=true,identity=false,unbound=false}={},m=assignmentCounts()){
  m.calls++;
  const {values,capacity,allowed,models,active,samples=[],avoid=()=>false}=problem;
  if(!capacity?.length||capacity.length>variables||!valid(values,capacity)||
    !models?.length||models.length>interpretations||samples.length>64||
    !allowed||allowed.length!==capacity.length||allowed.some((a,i)=>a!=null&&
      (!a.length||a.some(v=>!natural(v)||v>capacity[i])))){m.capacity++;return}
  // The visible names supply a simpler initial alignment. Open the
  // permutation only when no remaining reading preserves that alignment.
  const bindAll=named=>{
    const relations=[],seen=new Set();
    for(const model of models){
      m.examined++;
      const r=recover({...model,capacity},samples,{joint,named});
      if(!r){m.capacity++;continue}
      if(!r.possible){m.refused++;continue}
      const signature=JSON.stringify([model.law,model.amounts,r.roles]);
      if(!seen.has(signature)){seen.add(signature);relations.push(r)}
    }
    return relations;
  };
  let relations=unbound?[]:bindAll(true);
  if(relations.length)m.aligned++;
  else if(unbound||!identity&&samples.length){relations=bindAll(false);if(relations.length)m.latent++}
  m.binding+=relations.reduce((n,r)=>n+r.edges,0);
  if(!relations.length)return;
  const worlds=plans(problem,relations,m);
  if(!worlds?.length)return;
  const options=[];
  for(const i of active){
    if(avoid(i))continue;
    const ready=worlds.filter(w=>w.options.has(i));
    const routes=ready.map(w=>w.options.get(i));
    if(!ready.length)continue;
    const noCourse=worlds.length-ready.length;
    const extra=ready.reduce((n,w)=>n+w.options.get(i).commands.length-w.minimum,0);
    const conditional=routes.filter(t=>t.forecast.kind!=='guaranteed').length;
    const contrast=new Set(routes.map(t=>t.key)).size;
    const costs=routes.map(t=>t.commands.length);
    const shortest=Math.min(...costs),longest=Math.max(...costs);
    const selected=routes.find(t=>t.commands.length===shortest);
    options.push({index:i,noCourse,extra,conditional,contrast,shortest,longest,
      worlds:worlds.length,selected,forecasts:routes.map(t=>t.key)});
  }
  if(!options.length)return;
  options.sort(compare);
  m.screened+=options.length;
  const first=options[0];
  if(first.conditional||first.noCourse||first.contrast>1)m.uncertain++;
  m.selected++;
  const predict=after=>{
    if(!valid(after,capacity))return;
    const observed=after.map(v=>[v]);
    return worlds.some(w=>{
      const option=w.options.get(first.index);
      return option&&completion(w.relation,option.first,observed).kind!=='refused';
    });
  };
  return {...first,predict,ties:options.filter(t=>!compare(t,first)).length,
    alternatives:options.map(t=>[t.index,...rank(t)])};
}
