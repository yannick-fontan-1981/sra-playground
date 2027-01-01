// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {compact} from './integrated-reference.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {matchRight,asset as previous} from './contrast-results.mjs';
import {policies,names,access} from './method-study.mjs';

export const source='252995d362398598388daf2eff5b21a546621d9c';
export const asset='docs/unified/evidence/U837b-native.json.gz';
const same=(a,b)=>digest([a])===digest([b]);
function series(a){
  a=a.toSorted((x,y)=>x-y);
  const q=p=>a[Math.ceil(a.length*p)-1]??0;
  return {n:a.length,sum:sum(a),median:q(.5),p95:q(.95),max:q(1)};
}

const eq=(x,y)=>same(x,y);
export function assess(events,i,a){
  const p=events[i].proof,q=a.affinity,g=q.graph,b=q.preparation;
  if(!q)return;
  const row={at:i+1,reason:q.current.reason,stop:q.stop,cut:a.cut,
    branches:p.cost.branches,spent:p.cost.spent,prep:b,expanded:a.expanded,
    transitions:a.transitions,offer:q.legs??0};
  if(!g)return row;
  const queries=g.provided?[]:g.queries;
  assert(queries.every(t=>t.typed>=t.compatible));
  const selection=g.selected??[];
  const typed=queries.map(t=>[t.typed,t.compatible,t.considered,t.feasible]);
  const keys=selection.map(t=>t.effect);
  const links=selection.flatMap((t,j)=>t.requires.map(f=>[keys.findIndex(x=>eq(x,f)),j]));
  row.built={given:!!g.provided,goal:g.goal,work:g.work,price:g.price,typed,keys,links,
    missing:q.reopen,operations:q.operations,properties:q.properties,entry:q.entry};
  const plan=p.project;
  if(!q.legs||!plan?.assembled||plan.steps.length!==q.legs)return row;
  const t=row.used={forecast:0,revalidated:0,first:p.command,steps:q.legs,
    observed:[],arrivals:[],reached:[],credits:[],matched:0};
  assert.equal(plan.legs.length,q.legs);
  assert.equal(identify(plan.ending),plan.legs.at(-1).after);
  assert(q.current.sites.every(n=>plan.ending.agents.includes(n)));
  if(!p.command){t.refusal=p.lack;return row}
  for(const [k,c]of plan.steps.entries()){
    const e=events[i+k],at=i+k+1;
    if(!e?.proof.command||!eq(e.proof.command,c)){t.interrupted=at;break}
    t.matched++;
    const v=e.proof.project;
    if(k&&v?.revalidated&&eq(v.legs,plan.legs.slice(k)))t.revalidated++;
    if(e.review.credit){t.credits.push(at);break}
    const r=e.review.reads.find(x=>x.relation==='mobility');
    if(!r?.actual||identify(r.actual)!==plan.legs[k].after){t.miss=at;break}
    t.forecast++;
    const z=r.actual;
    // The projected sites can belong to the approach, the held
    // resource, or the aim. Report first occupancy per role, not votes.
    for(const {role,sites}of keys){
      const list=role==='carrier'?z.mirrors:role==='surface'?z.bridges:
        role==='participant'?z.agents:[];
      for(const site of sites)if(list?.includes(site)&&
        !t.observed.some(([r,s])=>r===role&&s===site))t.observed.push([role,site,at]);
      if(sites.every(n=>list?.includes(n))&&!t.reached.some(x=>x[0]===role&&eq(x[1],sites)))
        t.reached.push([role,sites,at]);
    }
    if(q.current.sites.every(n=>z.agents.includes(n)))t.arrivals.push(at);
  }
  return row;
}
function measures(r){
  return r.events.flatMap(({proof:p},i)=>p.attempts.filter(a=>a.affinity)
    .map(a=>assess(r.events,i,a)));
}
function quantify(all){
  const events=all.flatMap(r=>r.events);
  const rows=all.flatMap(r=>measures(r));
  const graphs=rows.filter(t=>t.built);
  const works=graphs.map(t=>t.built.work).filter(Boolean);
  const queries=graphs.flatMap(t=>t.built.typed);
  const hits=rows.filter(t=>t.used?.first);
  const times=all.flatMap(r=>r.times);
  const max=a=>Math.max(0,...a);
  const count=(a,k)=>sum(a,t=>t[k]||0);
  const ok=x=>x!==undefined;
  const costs=events.map(e=>reportCost(e));
  const result={visits:rows.length,graphs:graphs.length,reopened:graphs.filter(t=>t.built.missing?.length).length,
    projections:rows.filter(x=>x.offer).length,executed:hits.length,
    credits:sum(hits,t=>t.used.credits.length),queries:queries.length,
    signatures:queries.filter(v=>v[0]===1).length,roles:queries.filter(v=>v[1]===1).length,
    work:Object.fromEntries(['inspected','links','comparisons','formed','rejected','hits','invalidations']
      .map(k=>[k,count(works,k)])),cut:works.filter(t=>t.cuts?.length).length,
    peak:max(works.map(t=>t.peak)),frontier:max(works.map(t=>t.frontier)),
    edges:sum(rows,t=>t.prep?.edges??0),
    methods:series(times.map(t=>t.inside?.methods).filter(ok)),
    positive:series(times.map(t=>t.inside?.methods).filter(t=>t>0)),
    before:series(times.map(t=>t.consider)),cost:costs.length};
  return result;
}

export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  assert.equal(Object.values(batch.linkage.free).filter(v=>v.removed).length,3);
  const st=read(previous).items.filter(t=>t.arm==='prior');
  const stats={},dossiers={},cases=[];
  for(const v of batch.items){
    const code=v.origin.code,r=v.result,a=v.arm;
    assert.equal(r.branch,access(policies[a]));
    (dossiers[code]??={})[a]=r;
  }
  for(const [code,all] of Object.entries(dossiers)){
    const {model:m,prior:p,withheld:w}=all;
    const old=st.find(v=>v.origin.code===code).result;
    assert.equal(old.hash,p.hash);
    assert.equal(old.seal,p.seal);
    const x={code,paths:{}};
    for(const [k,r]of Object.entries(all)){
      const j=r.events.findIndex((e,i)=>!eq(e.proof.command,p.events[i]?.proof.command));
      const paths=measures(r);
      const first=j>=0?j:r.steps.length===p.steps.length?-1:r.steps.length;
      x.paths[k]={won:r.won,steps:r.steps.length,vsPrior:r.won-p.won,
        different:r.hash!==p.hash,equalModel:r.hash===m.hash,seal:r.seal===m.seal,
        delta:first<0?null:[first+1,p.events[first]?.proof.command??null,r.events[first]?.proof.command??null],
        visits:paths.length,formed:paths.filter(t=>t.built),last:r.events.at(-1)?.proof?.lack};
    }
    const j=m.events.findIndex(e=>e.proof.command&&e.proof.project?.assembled);
    if(j!==-1){
      x.right=matchRight(m,w,j);
      x.start=j+1;
    }else assert.equal(m.seal,w.seal);
    x.interaction=m.won-all.ordered.won-all.prescribed.won+all.both.won;
    cases.push(x);
  }
  for(const k of names){
    const rows=cases.map(t=>t.paths[k]);
    stats[k]={...quantify(Object.values(dossiers).map(a=>a[k])),
      changed:rows.filter(x=>x.different).length,same:rows.filter(x=>x.equalModel).length,
      sameSeal:rows.filter(x=>x.seal).length,
      gain:sum(rows,x=>Math.max(x.vsPrior,0)),loss:sum(rows,x=>Math.max(-x.vsPrior,0))};
  }
  return {data:t.data,audit:t.audit,stats,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(asset);
  const summary=report(batch);
  if(root)save(asset,{...batch,report:summary});
  assert.equal(digest(read(asset).report),digest(summary));
  for(const arm of names){
    const {complete,won,steps,maxBranches}=summary.data[arm].all;
    const x=summary.stats[arm];
    console.log(arm,complete,won,steps,maxBranches,x.graphs,x.executed,x.same,x.gain,x.loss);
  }
  console.log('verified',digest(summary));
}
