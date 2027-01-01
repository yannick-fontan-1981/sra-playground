// Examiner-only. Reconcile any use of a covered endpoint with the
// previous measured arrival. The command leaving that position may not
// rely on its own concealed destination.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous,examine} from './destination-verdict.mjs';
import {names,policies} from './scope-trials.mjs';

export const source='378f7a54e15bfab69e230d2dacf888e5dc738bea';
export const asset='docs/unified/evidence/U759b-native.json.gz';
export function witnesses(result,settings){
  const visits=new Map(),covered=[],local=[];
  let scope,last;
  for(const [j,{proof:p,review:r}]of result.events.entries()){
    if(scope!==p.scope){visits.clear();scope=p.scope;last=undefined}
    const q=p.project,at=j+1;
    if(q?.covered!=null){
      const site=q.covered;
      assert(settings.access.cover);
      assert(last&&last.at===site&&last.parallel?.actual===site);
      assert.notEqual(q.positions[0],site);
      assert.notEqual(q.legs[0],site);
      const use=q.legs.findIndex((u,i)=>u===site||q.positions[i]===site);
      covered.push({at,site,projected:use>=0?use+1:null});
    }
    const single=[...new Set(p.requests.flatMap(t=>t.information?.previouslyOccupied??[]))];
    if(single.length){
      assert(settings.access.scoped);
      for(const site of single){
        assert(visits.has(site));
        assert.notEqual(site,last?.at);
        local.push({at,site,visited:visits.get(site)});
      }
    }
    last=r?.reads.find(t=>t.relation==='contact');
    if(last?.at!=null)visits.set(last.at,at);
  }
  return {local,covered};
}
export function results(batch){
  return verifyStudy(batch,{source,names,policies,previous,control:'base',factors:['local','cover']});
}
export function verifyStudy(batch,config){
  const report=examine(batch,config);
  const {policies,control,factors}=config;
  for(const [arm,groups]of Object.entries(report.data))for(const [name,metrics]of Object.entries(groups)){
    // Not all simulations are graph searches. Do not let the absence of a
    // graph counter on allocations turn the total into NaN (JSON null).
    const rows=batch.items.filter(t=>t.arm===arm&&(name==='all'||name===t.origin.population));
    const attempts=rows.flatMap(t=>t.result.events.flatMap(e=>e.proof.attempts));
    const named=attempts.filter(t=>t.constraints!=null);
    metrics.constraints=sum(named,t=>t.constraints);
    metrics.constraintReports={count:named.length,attempts:attempts.length};
  }
  report.scope={};
  for(const {arm,result:r}of batch.items){
    const w=witnesses(r,policies[arm]);
    if(w.local.length||w.covered.length)(report.scope[arm]??={})[r.code]=w;
  }
  const joint=[];
  for(const t of report.audit){
    const rows=Object.fromEntries(batch.items.filter(r=>r.origin.code===t.code).map(r=>[r.arm,r.result]));
    const m=rows.model,b=rows[control];
    if(rows.simple)t.simple=m.hash===rows.simple.hash;
    if(rows.first)t.first=m.hash===rows.first.hash;
    if(!factors)continue;
    const [l,c]=factors.map(n=>rows[n]);
    if(m.hash!==b.hash||m.hash!==c.hash||m.hash!==l.hash)
      joint.push({code:t.code,levels:[b,l,c,m].map(r=>r.won),steps:[b,l,c,m].map(r=>r.steps.length),
        interaction:m.won-l.won-c.won+b.won,exclusive:Math.max(0,m.won-Math.max(b.won,l.won,c.won))});
  }
  return {...report,joint,total:sum(batch.items,t=>t.result.steps.length)};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const a of names){
    const r=report.data[a].all,c=r.coupling;
    console.log(a,r.complete,r.won,r.steps,c.tests,c.returned,c.plans,c.conjectures,c.more,c.less,r.maxBranches,r.cuts);
  }
  console.log(report.total,JSON.stringify(report.joint));
  console.log('checks',report.audit.filter(t=>!t.direct||!t.stable||!t.flat||!t.simple||!t.first));
}
