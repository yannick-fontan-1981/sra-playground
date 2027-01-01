// Examiner only. Attribute a change in position to a prediction made on
// this turn, never to a similarity found by inspecting future images.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {asset as previous} from './recognition-verdict.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {inspect} from './role-recall-verdict.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {names,policies} from './destination-trials.mjs';
import {frozenBatch} from './open-batches.mjs';

export const source='a138608eef1ce260ba7c688fab35db8277661c50';
export const asset='docs/unified/evidence/U757b-native.json.gz';
const count=(xs,p)=>xs.filter(p).length;

export function evidence(result,settings){
  const tests=[],plans=[],accepted=new Map(),denied=new Set();
  let scope,continued=0;
  for(const [j,event]of result.events.entries()){
    const {proof:p,review:r}=event;
    if(scope!==p.scope){scope=p.scope;accepted.clear();denied.clear()}
    if(!r)continue;
    const at=j+1,q=p.project;
    const f=p.forecasts.find(t=>t.change==='arrival');
    const m=r.reads.find(t=>t.relation==='contact');
    if(q.positions){
      assert(settings.access.bind&&!settings.access.observe);
      assert.equal(q.legs.length,q.positions.length);
      const jumps=[];
      for(const [i,u]of q.legs.entries()){
        const v=q.positions[i];
        const route=q.redirects.find(t=>t[0]===u);
        assert.equal(v,route?.[1]??u);
        if(!route)continue;
        const observed=route[2];
        if(observed)assert.equal(accepted.get(u),v);
        else{
          assert(settings.access.inverse);
          assert.equal(accepted.get(v),u);
          assert(!denied.has(u));
        }
        jumps.push({in:i+1,u,v,observed});
      }
      if(jumps.length){
        if(q.revalidated)continued++;
        plans.push({at,jumps});
      }
    }
    const a=f?.parallel;
    if(!a){assert(!m?.parallel);continue}
    assert(settings.access.distributed&&a.address===f.target&&a.address!==a.alternative);
    assert(a.carriers.length&&a.predictions.every(t=>t.changes.length&&a.carriers.includes(t.id)));
    if(r.credit){
      assert(!m?.parallel);
      assert.notEqual(r.induction?.measured,'receiver');
      tests.push({at,address:a.address,status:'credit-no-image'});continue;
    }
    const v=m.parallel;
    if(!v){assert(m.stop);tests.push({at,status:'cut'});continue}
    for(const k of ['address','alternative','expected'])assert.equal(v[k],a[k]);
    assert(v.current.every(t=>a.carriers.includes(t.id)));
    if(v.status!=='unmeasured'&&v.status!=='ambiguous'){
      assert.notEqual(v.atPeer,v.atTarget);
      assert.equal(v.actual,v.atPeer?v.alternative:v.address);
      assert.equal(v.status,v.expected===v.actual?'confirmed':'contradicted');
      if(v.atPeer){
        assert(v.current.some(t=>t.pixels&&t.arrival&&t.released));
        accepted.set(v.address,v.actual);denied.delete(v.address);
        if(!settings.access.observe){
          assert.equal(m.at,v.actual);
          assert(!m.condition);
        }
      }else{
        accepted.delete(v.address);denied.add(v.address);
      }
    }
    tests.push({at,...v,retained:m.at===v.alternative,stop:m.stop});
  }
  return {tests,plans,continued};
}
export function examine(batch,config={source,names,policies,previous,control:'without'}){
  const {source,names,policies,previous,control}=config;
  const table=confirm(batch,{source,names,arms:policies,exact:false});
  const prior=read(previous).items.filter(t=>t.arm==='model');
  const details={},differences={};
  for(const arm of names){
    const items=batch.items.filter(t=>t.arm===arm);
    const rows=details[arm]={},d=differences[arm]={};
    for(const {result:r}of items){
      inspect(r,arm,policies[arm]);
      const old=prior.find(t=>t.origin.code===r.code).result;
      const u=evidence(r,policies[arm]);
      if(u.plans.length||u.tests.length)rows[r.code]=u;
      const diff=divergence(r,old);
      if(diff)d[r.code]=diff;
      if(arm===control)assert.equal(r.hash,old.hash);
      if(arm==='flat'){
        const master=batch.items.find(t=>t.origin.code===r.code&&t.arm==='model');
        table.audit.find(t=>t.code===r.code).flat=master.result.hash===r.hash;
      }
    }
    const tests=Object.values(rows).flatMap(t=>t.tests);
    const plans=Object.values(rows).flatMap(t=>t.plans);
    table.data[arm].all.coupling={
      tests:tests.length,returned:count(tests,t=>t.atPeer),retained:count(tests,t=>t.retained),
      distinct:Object.keys(rows).length,plans:plans.length,conjectures:count(plans,t=>t.jumps.some(j=>!j.observed)),
      uses:count(plans,t=>t.jumps[0].in===1),more:sum(Object.values(d),t=>Math.max(0,t.delta)),
      less:sum(Object.values(d),t=>Math.max(0,-t.delta)),unchanged:Object.keys(d).length===0};
  }
  return JSON.parse(JSON.stringify({...table,details,differences}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=examine(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const a of names){
    const r=report.data[a].all,c=r.coupling;
    console.log(a,r.complete,r.won,r.steps,c.tests,c.returned,c.plans,c.conjectures,c.more,c.less,r.maxBranches,r.cuts);
  }
  console.log('checks',report.audit.filter(t=>!t.direct||!t.stable||!t.flat).map(t=>t.code));
}
