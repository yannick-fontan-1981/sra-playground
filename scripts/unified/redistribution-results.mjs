// Post-seal examiner. The unit is the base. Paired outcomes then refine
// the analysis by hidden rule. Never sum appearances as new transfers.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {laws} from './redistribution-draw.mjs';
import {verify} from './redistribution-study.mjs';
import {trial,arms} from './redistribution-trial.mjs';
import {detached} from './detached-model.mjs';
export const archive='docs/unified/evidence/U765b-service.json.gz';
export const readData=(f=archive)=>JSON.parse(gunzipSync(readFileSync(f)));
const sum=(xs,f=x=>x)=>xs.reduce((s,x,i)=>s+Number(f(x,i)),0);
const count=(xs,f)=>xs.filter(f).length;
const both=a=>a.every(r=>r.won);
const neither=a=>a.every(r=>!r.won);
const unique=a=>Array.from(new Set(a));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const route=r=>r.log.filter(t=>!t.abstain).map(t=>t.op);
export function divergence(p,q){
  const a=route(p),b=route(q);
  for(let i=0;i<Math.max(a.length,b.length);i++)
    if(a[i]!==b[i])return {at:i+1,first:a[i]??null,other:b[i]??null};
}
export function pairs(data){
  return data.groups.flatMap(({world,kind,index,bound},g)=>laws(world.locks).map((law,k)=>{
    const y=Object.fromEntries(Object.entries(data.runs).map(([name,v])=>
      [name,v.rows[g].map(row=>row[k])]));
    const id=kind+'/'+index+'/'+k;
    return {id,g,k,kind,index,law,limit:world.limit,shortest:bound.starts[k],
      feasible:bound.starts[k]!=null&&bound.starts[k]<=world.limit,y};
  }));
}
const strict=(t,p,q)=>both(t.y[p])&&neither(t.y[q]);
const score=(list,name)=>count(list,t=>both(t.y[name]));
const total=(list,name)=>sum(list,t=>count(t.y[name],r=>r.won));
export const describe=(list,base,name)=>{
  const changes=list.flatMap(t=>t.y[base].flatMap((x,i)=>{
    const change=divergence(x,t.y[name][i]);
    return change?[change]:[];
  }));
  const rows=Map.groupBy(list,t=>t.g);
  const differences=Array.from(rows.values(),v=>score(v,base)-score(v,name));
  return {changed:changes.length,opening:count(changes,v=>v.at===1),
    command:count(changes,v=>v.first!=null&&v.other!=null),
    gains:count(list,t=>both(t.y[base])&&!both(t.y[name])),
    losses:count(list,t=>!both(t.y[base])&&both(t.y[name])),
    strictGain:list.filter(t=>strict(t,base,name)).map(t=>t.id),
    strictLoss:list.filter(t=>strict(t,name,base)).map(t=>t.id),
    up:count(differences,v=>v>0),down:count(differences,v=>v<0),equal:count(differences,v=>v===0)};
};
export const totals=(list,name)=>{
  const all=list.flatMap(t=>t.y[name]),each=all.flatMap(t=>t.log);
  const acted=each.filter(t=>!t.abstain),moved=acted.filter(t=>!t.blocked);
  const times=each.map(t=>t.ms).sort((a,b)=>a-b);
  const part=q=>times[Math.ceil(q*times.length)-1];
  return {wins:total(list,name),robust:score(list,name),asymmetry:count(list,t=>t.y[name][0].won!==t.y[name][1].won),
    unchangedPath:count(list,t=>same(route(t.y[name][0]),route(t.y[name][1]))),
    allBase:count([...Map.groupBy(list,t=>t.g).values()],ts=>ts.some(t=>t.feasible)&&ts.every(t=>!t.feasible||both(t.y[name]))),
    command:acted.length,blocked:count(acted,t=>t.blocked),misclick:count(acted,t=>t.op<0),
    lostByTime:count(all,t=>t.stop==='horizon'),silent:count(all,t=>t.log[0]?.abstain),
    stop:Object.fromEntries(Array.from(Map.groupBy(all,t=>t.stop),([s,v])=>[s,v.length])),
    cuts:count(each,t=>t.cuts>0),cache:sum(each,t=>t.cached),activated:count(all,t=>t.log[0].sensed),
    termsReduced:count(each,t=>t.excluded?.length),reductions:sum(each,t=>t.excluded?.length??0),
    surprised:count(each,t=>t.status==='contradicted'),
    read:count(each,t=>t.status==='confirmed'),unread:count(each,t=>t.status==='unmeasured'),
    vacancy:count(moved,t=>t.guards?.includes(-1)&&t.status==='confirmed'),
    newHolder:count(moved,t=>t.guards?.includes(2)&&t.status==='confirmed'),
    forms:unique(each.flatMap(t=>t.used)).sort(),
    ...Object.fromEntries(Object.keys(each[0].spent).map(m=>[m,sum(each,t=>t.spent[m])])),
    branches:sum(each,t=>t.branches),max:Math.max(...each.map(t=>t.branches)),
    p50:part(.5),p95:part(.95),peak:part(1),ms:sum(all,t=>t.ms),cold:all[0].ms,pilotCPU:sum(all,t=>t.cpu)};
};
// Compare cyclic hypergraphs up to site and token renaming, arbitrary
// ordering of operations and choice of the origin of each cycle.
// Reversing a cycle of more than two changes the physical transition.
function *permutations(xs){
  if(!xs.length){yield [];return}
  for(const x of xs)for(const rest of permutations(xs.filter(y=>y!==x)))yield [x,...rest];
}
export function canonicalBase(world){
  const n=world.start.length;
  const ix=Array.from({length:n},(_,i)=>i);
  const src=world.goal.map(t=>world.start.indexOf(t));
  const gap=world.start.indexOf(0);
  let shape,full;
  for(const permutation of permutations(ix)){
    const f=k=>permutation[k];
    const cycles=world.groups.map(g=>{
      const c=g.map(f),i=c.indexOf(Math.min(...c));
      return c.slice(i).concat(c.slice(0,i)).join('');
    }).sort().join('.');
    const topology=[n,world.locks.map(f).sort().join(''),cycles].join('/');
    const arrivals=Array(n);
    for(const i of ix)arrivals[f(i)]=f(src[i]);
    const signature=topology+'/'+f(gap)+'/'+arrivals.join('');
    if(!shape||topology<shape)shape=topology;
    if(!full||signature<full)full=signature;
  }
  return {shape,full};
}
export function overlap(data){
  const fixed={start:[1,2,3,0],goal:[1,2,0,3],locks:[0,1]};
  const known=[[[0,2],[0,3],[1,2],[1,3]],[[0,1,3],[0,2,3],[0,1,2,3]]]
    .map(groups=>canonicalBase({...fixed,groups}));
  const bases=data.groups.map(({world})=>canonicalBase(world));
  return Object.fromEntries(['shape','full'].map(k=>[k,{
    unique:unique(bases.map(q=>q[k])).length,
    fixed:bases.flatMap((q,i)=>known.some(x=>q[k]===x[k])?[i]:[]),
    duplicate:[...Map.groupBy(bases.map((t,i)=>i),i=>bases[i][k]).values()].filter(t=>t.length>1)
  }]));
}
export function report(data){
  const list=pairs(data);
  const names=Object.keys(arms);
  const byName=f=>Object.fromEntries(names.map(k=>[k,f(k)]));
  const structure=Array.from(Map.groupBy(list,t=>t.kind),([kind,ts])=>({
    kind,variants:ts.length,feasible:count(ts,t=>t.feasible),compatible:sum(data.groups.filter(t=>t.kind===kind),g=>g.bound.compatible),
    at:byName(k=>score(ts,k)),both:byName(k=>total(ts,k))}));
  const duration=Array.from(Map.groupBy(list,t=>t.law.join('/')),([law,ts])=>({
    law,n:ts.length,feasible:count(ts,t=>t.feasible),at:byName(k=>score(ts,k))}));
  const r={overlap:overlap(data),bases:data.groups.length,total:list.length,solvable:count(list,t=>t.shortest!=null),
    feasible:count(list,t=>t.feasible),compatible:sum(structure,t=>t.compatible),
    constrained:count(data.groups,t=>t.bound.compatible<t.bound.possible),
    infeasible:count(data.groups,t=>!t.bound.possible),structure,duration,
    arms:byName(k=>({...totals(list,k),...data.runs[k].stats})),
    against:byName(k=>describe(list,'model',k))};
  const four=['model','replaceable','gapOrSame','point'];
  const impact=f=>f(four[0])-f(four[1])-f(four[2])+f(four[3]);
  r.interaction={paired:impact(k=>score(list,k)),episodes:impact(k=>total(list,k)),
    requires:list.filter(t=>four.slice(1).every(n=>strict(t,'model',n))).map(t=>t.id)};
  assert(2*r.compatible>=r.arms.model.wins);
  return r;
}
export async function inspect(data,id,name='model',view=0){
  const {g,k,law,y}=pairs(data).find(t=>t.id===id);
  const {world,skins}=data.groups[g],{createCommon}=await detached('incidence');
  const x=trial(createCommon,arms[name],world,skins[view],law,true);
  assert.deepEqual(route(x),route(y[name][view]));assert.equal(x.won,y[name][view].won);
  return {world,law,skin:skins[view],k,...x};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=readData(process.argv[2]??archive);verify(data);
  const out=report(data);
  console.log(data.sha,out.bases,out.total,out.feasible,out.compatible);
  console.table(Object.fromEntries(Object.entries(out.arms).map(([k,v])=>[k,[v.wins,v.robust,v.command,v.blocked,v.search,v.p95]])));
}
