// Independent finite-state audit of a contact relation learned on the
// public sequence. No grid coordinates or colours are supplied to the model.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {Companions,contextOf} from '../../src/gsa/factors/companion.mjs';
import {immobile,accessFrom} from '../../src/gsa/factors/viability.mjs';
import {scan,unit,move,at,key} from '../../src/gsa/factors/scene.mjs';
import {assign} from '../../src/gsa/factors/permutation.mjs';
import {decode} from './distill-records.mjs';
import {sources} from './graduate-bench.mjs';
import {reviewCase,archive} from './graduate-archive.mjs';
import {plan} from '../../src/gsa/factors/arrangements.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,digest,evidence,game} from './harness.mjs';

const sort=items=>items.sort((a,b)=>a-b);
const same=(a,b)=>a.actor===b.actor&&String(a.places)===String(b.places);
const directions=unit.slice(1);
export function topology(a){
  assert.deepEqual(a.contract.h,[1,0]);
  assert.deepEqual(a.contract.k,[2,0]);
  assert(!a.contract.entry&&!a.contract.relay&&!a.requirement);
  const open=a.floors.flatMap((b,i)=>b?[i]:[]);
  const target=sort(a.target.slice());
  const next=a.m.cells.map(c=>unit.map(v=>a.ids.get(key(at(c.p,v)))));
  const forward=next.map(()=>[]),back=next.map(()=>[]);
  for(const p of open)for(const [k,v] of directions.entries()){
    const u=next[p][k+1],base=a.ids.get(key(at(a.m.cells[p].p,v,-1)));
    if(a.floors[u]&&a.floors[base]){
      forward[p].push([base,p,u,k+1]);back[u].push(p);
    }
  }
  const ranges=target.map(i=>{
    const distance=new Map([[i,0]]),q=[i];
    for(const p of q)for(const t of back[p])if(!distance.has(t)){
      distance.set(t,distance.get(p)+1);q.push(t);
    }
    return distance;
  });
  const needs=forward.map(xs=>xs.filter(u=>ranges.some(r=>r.has(u[2]))).map(u=>u.slice(0,3)));
  const bound=places=>{
    const awards=places.map(p=>ranges.map(r=>r.get(p)??Infinity));
    const allocation=assign(awards.map(u=>u.map(a=>Number.isFinite(a)?a:next.length*target.length+1)));
    return allocation.reduce((s,k,i)=>s+awards[i][k],0);
  };
  function walk(actor,places){
    const q=[actor],seen=new Map([[actor,[]]]);
    for(const p of q)for(let d=1;d<=4;d++){
      const t=next[p][d];
      if(!a.floors[t]||places.includes(t)||seen.has(t))continue;
      seen.set(t,[...seen.get(p),d]);q.push(t);
    }
    return seen;
  }
  function step(x,d,relay=false){
    const actor=next[x.actor][d];
    if(!a.floors[actor])return x;
    const places=x.places.slice();
    if(places.includes(actor)){
      let end=next[actor][d];
      if(relay)while(places.includes(end))end=next[end][d];
      if(!a.floors[end]||places.includes(end))return x;
      places[places.indexOf(actor)]=end;
    }
    return {actor,places:sort(places)};
  }
  return {target,next,open,needs,bound,walk,step,forward};
}
export function graph(a){
  const {target,open,forward,needs,bound,walk,step,next}=topology(a);
  const adjacent=next.map(u=>u.slice(1).filter(i=>a.floors[i]));
  const known=new Map(),nodes=[];
  const add=(s,path)=>{
    const {actor,places}=s;
    const seen=walk(actor,places);
    const code=[Math.min(...seen.keys()),...places].join();
    if(known.has(code))return known.get(code);
    const lower=bound(places);
    const reached=target.filter(x=>places.includes(x)).length;
    const pinned=immobile(places,needs);
    const inaccessible=immobile(places,needs,blocked=>accessFrom(actor,adjacent,blocked));
    const n={i:nodes.length,inaccessible,prevented:inaccessible.some(p=>!target.includes(p)),actor,places,seen,lower,path,reached,pinned,blocked:pinned.some(p=>!target.includes(p)),prev:[],next:[]};
    known.set(code,n);nodes.push(n);return n;
  };
  add({actor:a.actor,places:a.places},[]);
  for(const n of nodes){
    if(n.reached===target.length)continue;
    for(const p of n.places)for(const [q,,u,d] of forward[p]){
      if(!n.seen.has(q)||n.places.includes(u))continue;
      const walk=n.seen.get(q);
      const b=add(step({actor:q,places:n.places},d),[...n.path,...walk,d]);
      n.next.push(b.i);b.prev.push(n.i);
    }
  }
  const queue=nodes.filter(n=>n.reached===target.length),won=new Set(queue.map(n=>n.i));
  for(const n of queue)for(const i of n.prev)if(!won.has(i)){won.add(i);queue.push(nodes[i])}
  const matching=nodes.filter(n=>n.lower<Infinity);
  const missed=matching.filter(n=>!won.has(n.i));
  assert(queue.every(n=>!n.blocked&&!n.prevented&&Number.isFinite(n.lower)));
  const dead=new Set(nodes.filter(n=>n.prevented||!Number.isFinite(n.lower)).map(n=>n.i));
  const unviable=[missed.filter(n=>dead.has(n.i)).length];
  for(let depth=0;depth<7;depth++){
    const more=nodes.filter(n=>!dead.has(n.i)&&n.reached<target.length&&n.next.every(i=>dead.has(i)));
    if(!more.length)break;
    for(const n of more)dead.add(n.i);
    unviable.push(missed.filter(n=>dead.has(n.i)).length);
  }
  assert(queue.every(n=>!dead.has(n.i)));
  const danger=missed.filter(n=>n.prev.some(i=>won.has(i)&&nodes[i].reached<n.reached));
  const sample=xs=>xs.slice().sort((x,y)=>x.path.length-y.path.length)[0];
  const encode=nodes.map(n=>[n.actor,n.places,n.next,n.lower,n.blocked,won.has(n.i)]);
  const witnesses=[sample(missed.filter(n=>n.blocked)),sample(danger),sample(missed.filter(n=>!n.blocked))]
    .map(n=>n&&({i:n.i,actor:n.actor,places:n.places,lower:n.lower,pinned:n.pinned,reached:n.reached,path:n.path}));
  return {states:nodes.length,solvable:won.size,relaxed:matching.length,missed:missed.length,
    unviable,detected:missed.filter(n=>n.blocked).length,misleading:danger.length,proof:digest(encode),witnesses,
    floor:open,targets:target};
}
export function compare(x,s,d,q,credit){
  const a=contextOf(x,s),b=!credit&&contextOf(x,q);
  if(!a||!credit&&!b||!move(d))return;
  const g=topology(a);
  const push=g.step(a,d),train=g.step(a,d,true),free=a.places.includes(push.actor)?a:push;
  const fits=t=>credit?String(t.places)===String(g.target):same(t,b);
  return {d,actor:a.actor,after:push.actor,before:a.places,placed:push.places,sites:g.target,
    contact:push.actor!==a.actor&&a.places.includes(push.actor),
    push:fits(push),train:fits(train),passive:fits(free),undoRisk:g.bound(push.places)===Infinity};
}
async function challenge(h,r,x,a,l,opening,path){
  const benchSet=bench(h,r),{call,prefix,costs}=benchSet;
  let b=await prefix(opening),next=a,previous;
  const visited=[];
  const g=topology(a);
  for(const d of path){
    previous=signature(b);
    const expected=g.step(next,d);
    b=await call({action:d});
    next=contextOf(x,scan(b.frame));
    assert(next&&same(expected,next));
    visited.push(signature(b));
  }
  const lower=g.bound(next.places);
  const result=plan(next,[1,2,3,4],game.get(r.code).budgets[l-1],null);
  const blocked=result?.blocked===true&&!result.cut;
  let undone=false;
  if(b.canUndo)undone=signature(await call({action:'undo'}))===previous;
  const reset=signature(await call({action:'reset'}))===benchSet.expected(opening);
  return {path,visited,lower,blocked,expanded:result?.expanded,undone,reset,paid:costs.paid};
}
export async function study(){
  const source=sources.find(t=>t.code==='SKBN');
  const {trace,audit}=read(archive).cases.find(t=>t.code===source.code);
  reviewCase(source,trace,audit);
  const events=trace.events,continuity={},rows=[],levels=[];
  let x,l=0,s;
  const view=t=>scan(decode(t.frame,t.w));
  const h=dispatcher(source.seed);
  try{
  for(const [i,t] of events.entries()){
    if(!i||events[i-1].credit){
      s=view(t);l++;
      x=new Companions({noHazardReturn:true},continuity);x.begin(s);
    }
    const plans=[],budget=source.steps.length-i;
    x.offer({},s,t.menu,budget,plans);
    const p=plans[0],n=t.credit?undefined:view(events[i+1]);
    const row={i,l,d:t.d,credit:t.credit};
    if(p){
      const a=contextOf(x,s);
      if(levels.length<l){
        const opening=events.findIndex((u,j)=>source.steps[j].level===l);
        const start=contextOf(x,view(events[opening]));
        assert(start);
        const sample=graph(start),interventions=[];
        for(const w of sample.witnesses){
          if(!w||interventions.some(t=>String(t.path)===String(w.path)))continue;
          interventions.push(await challenge(h,source,x,start,l,opening,w.path));
        }
        const atStart=release=>{
          const answer=plan(start,t.menu,game.get(source.code).budgets[l-1],null,{release});
          return {expanded:answer.expanded,length:answer.path?.length};
        };
        levels.push({l,i,opening,stride:a.m.stride,phase:a.m.phase,actor:start.actor,places:start.places,
          sample,interventions,before:atStart(false),after:atStart(true)});
      }
      row.proposed=p.command.d;
      row.motion=compare(x,s,t.d,n,t.credit);
      row.other=audit.rows[i].forks.map(u=>{
        const credit=u.result.won>=l;
        return compare(x,s,u.command.action,!credit&&scan(decode(u.frame,t.w)),credit);
      });
    }
    rows.push(row);
    if(t.d==='undo'||t.d==='reset')x.restore(true);
    else x.after(s,n,{d:t.d},i+1,p?.command.d===t.d?p:undefined,t.menu,budget);
    s=n;
  }
  }finally{h.close()}
  return {code:source.code,source:source.hash,levels,rows,proof:digest([levels,rows])};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const x=await study();save(process.argv[2]??evidence+'U148j-transport.json.gz',x);
  console.table(x.levels.map(({l,sample:{unviable,states,solvable,relaxed,missed,detected,misleading}})=>
    ({l,states,solvable,relaxed,missed,detected,misleading,counts:unviable.join()})));
}
