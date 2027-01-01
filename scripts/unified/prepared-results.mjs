// Examiner only. Never pass completeness, commands or dependencies
// recovered from an old trajectory into the experimental decision.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {compact} from './integrated-reference.mjs';
import {outcomes} from './surface-attribution.mjs';
import {memberships} from './membership-results.mjs';
import {asset as previous,experiments,changes} from './contact-diagnostic-results.mjs';
import {policies,names} from './prepared-study.mjs';

export const source='6d5369c44264ab9331be5d83a52ced86f7e9cf2a';
export const asset='docs/unified/evidence/U833b-native.json.gz';
const same=(a,b)=>digest([a])===digest([b]);

// Forward set search as an independent check of the reverse state table.
export function checkDistance({entry,operations,states}){
  if(!entry||!states)return;
  const first=new Set(),seen=new Set();
  const queue=[{left:entry.remaining,facts:entry.facts,depth:0}];
  let best;
  for(const t of queue){
    if(t.depth>best)break;
    if(!t.left){best=t.depth;first.add(t.first);continue}
    const id=digest([t.left,t.first,t.facts.slice().sort()]);
    if(seen.has(id))continue;
    seen.add(id);
    for(const op of operations){
      if(op.need&&!op.need.every(v=>t.facts.includes(v)))continue;
      const kept=t.facts.filter(v=>!op.lose?.includes(v));
      const facts=[...new Set(kept.concat(op.gain??[]))];
      queue.push({left:t.left-Number(!!op.delivers),facts,first:t.first??op.name,depth:t.depth+1});
    }
  }
  assert.equal(entry.depth,best??-1);
  assert.deepEqual(first,new Set(entry.available));
}

// Follow only intentions actually selected. Agreeing commands do not
// by themselves prove an uninterrupted commitment or an observed arrival.
export function traceProject(events,start,a){
  const event=events[start],p=event.proof,b=a.preparation;
  checkDistance(b);
  const {point:o}=b;
  assert(a.demand.otherMechanism&&o.units.length>0);
  assert(o.units.length<=a.demand.inventory);
  const q=p.project;
  const track={at:start+1,point:o,cost:p.cost.spent,depth:b.entry?.depth,
    attempts:b.length,expanded:a.expanded,simulated:a.transitions,cut:a.cut,
    domains:b.domains,branches:p.cost.branches};
  if(!b.length||q?.steps.length!==b.length||!p.command||!q.legs?.length)return track;
  assert.equal(q.legs.length,b.length);
  assert.equal(identify(q.ending),q.legs.at(-1).after);
  assert(a.demand.sites.every(i=>q.ending.agents.includes(i)));
  const evidence={matching:0,exact:0,resumed:0,condition:[],arrivals:[],credits:[],
    expected:q.ending.agents,first:p.command,remaining:p.remaining};
  for(const [k,c]of q.steps.entries()){
    const e=events[start+k];
    if(!e?.proof.command||!same(c,e.proof.command))break;
    evidence.matching++;
    if(k&&e.proof.project.revalidated&&
      same(e.proof.project.legs,q.legs.slice(k)))evidence.resumed++;
    const i=start+k+1;
    if(e.review.credit){evidence.credits.push(i);break}
    const before=e.proof.forecasts.find(t=>t.change==='pooled-contact')?.from;
    const r=e.review.reads.find(t=>t.relation==='mobility');
    if(!r?.actual||!before||identify(r.actual)!==q.legs[k].after){
      evidence.firstMiss=i;break;
    }
    evidence.exact++;
    const z=r.actual;
    if(before.mirrors[o.mirror]!==o.at&&z.mirrors[o.mirror]===o.at)
      evidence.condition.push([i,'orientation',o.at]);
    for(const u of o.units)if(!before.bridges.includes(u)&&z.bridges.includes(u))
      evidence.condition.push([i,'support',u]);
    for(const [j,v]of z.agents.entries()){
      if(v===o.from&&before.agents[j]!==v)evidence.condition.push([i,'arrival',j]);
      if(before.agents[j]===o.from&&v===o.to)evidence.arrivals.push([i,j]);
    }
    if(r.revision)evidence.condition.push([i,r.revision,r.left]);
  }
  return {...track,evidence};
}
export function preparations(batch){
  const table={};
  for(const {arm,result:r}of batch.items){
    const rows=[];
    for(const [i,e]of r.events.entries()){
      const {proof:p}=e;
      for(const a of p.attempts)if(a.preparation)
        rows.push(traceProject(r.events,i,a));
    }
    if(rows.length)(table[arm]??={})[r.code]=rows;
  }
  return table;
}
export function contrasts(batch){
  const contrasts=[];
  for(const t of batch.items.filter(t=>t.arm==='model')){
    const code=t.result.code;
    const group=['population','prior','withoutcontact','model'].map(a=>
      batch.items.find(v=>v.origin.code===code&&v.arm===a).result);
    const levels=group.map(x=>x.won);
    const [s,r,p,m]=levels;
    const steps=group.map(x=>x.steps.length);
    contrasts.push({code,levels,steps,interaction:m-r-p+s,exclusive:Math.max(0,m-Math.max(s,r,p))});
  }
  return contrasts;
}
export function report(batch){
  const result=outcomes(batch,{source,previous,names,policies,control:'prior'});
  const compare=changes(batch,names,'prior'),contacts=experiments(batch);
  const profile=read('docs/unified/evidence/U834b-openings.json.gz');
  const stable=[];
  for(const t of batch.items.filter(v=>v.arm==='model')){
    const r=t.result,b=profile.rows.find(v=>v.code===t.origin.code);
    assert.equal(r.opening,b.opening);assert.equal(r.seed,b.seed);
    const k=b.references.K;
    stable.push({code:b.code,group:b.group,won:r.won-k.won,steps:r.steps.length-k.steps,
      intact:k.won===r.won&&k.commands===compact(r,t).record.commands});
  }
  return {...result,compare,stable,contacts,membership:memberships(batch),
    projects:preparations(batch),interactions:contrasts(batch)};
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
    const t=summary.compare[arm];
    console.log(arm,complete,won,steps,maxBranches,t.matching.length,JSON.stringify(t.gain),JSON.stringify(t.loss));
  }
  console.log('interactions',summary.interactions.filter(t=>t.interaction||t.exclusive));
  console.log('verified',summary.total,digest(summary));
}