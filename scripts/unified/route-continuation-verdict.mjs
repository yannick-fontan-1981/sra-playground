// Frozen native development contracts. Recheck the trajectory, the
// changing obligation and the evidence before any result is compared.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {frozenBatch} from './open-batches.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {inspect,asset as previous} from './role-recall-verdict.mjs';
import {names,policies} from './route-continuation-trials.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {registry} from './discovery-roster.mjs';
import {read,save,sum} from './harness.mjs';

export const source='28acd7f7252f1ebb802ba8753e89db8fe582e14d';
export const asset='docs/unified/evidence/U752b-routes.json.gz';
const tidy=x=>JSON.parse(JSON.stringify(x));
const count=(a,f)=>a.filter(f).length;
export const calibration={source,names,arms:policies,previous,factor:['neither','noparts','monitor','model']};

export function witnesses(result){
  const active=[],realized=[],unmeasured=[],violations=[],identified=[],checks=[],misses=[];
  let first,decision;
  for(const [i,t]of result.events.entries()){
    const {proof:p,review:r}=t;
    const proj=p.project?.access;
    if(proj){
      first??={command:i+1,forecast:proj,measure:p.requests.map(u=>u.information)};
      for(const u of [...proj.changes,...proj.uses]){
        assert(Number.isInteger(u.in)&&u.in>=1&&u.in<=p.project.legs.length);
        assert.equal(u.cause??u.site,p.project.legs[u.in-1]);
        if(u.after)assert(proj.changes.some(v=>v.in===u.after&&v.in<u.in));
      }
      if(proj.changes.length&&proj.uses.some(q=>q.after))decision??=i+1;
    }
    if(!r)continue;
    const fact=p.forecasts.find(t=>t.change==='arrival');
    const ret=r.reads.find(t=>t.relation==='contact');
    if(ret?.access){
      const f=fact.shift,a=ret.access;
      assert.equal(a.intervention,f.intervention);
      const mixed=a.seen.some((v,i)=>v!==null&&v!==f.expected[i]);
      assert.equal(a.status,mixed?'contradicted':a.seen.includes(null)?'unmeasured':'confirmed');
      if(a.intervention){
        active.push(i+1);
        if(a.status==='confirmed')realized.push(i+1);
        if(a.status==='contradicted')violations.push(i+1);
      }
    }else if(fact?.shift?.intervention)unmeasured.push(i+1);
    if(ret?.continuity==='predicted-material'){
      assert.equal(ret.status,'confirmed');assert(ret.material.some(t=>t.valid));
      identified.push(i+1);
    }
    for(const sample of ret?.material??[]){
      const claim=fact.parts.find(s=>s.id===sample.id);
      assert.equal(sample.required,claim.points.length);
      if(sample.valid){
        assert(sample.released>0&&sample.gained===claim.toAcquire&&sample.arrived===sample.required);
        assert(sample.merged<sample.required);
      }
      checks.push(sample);
    }
    if(ret?.stop)misses.push({at:i+1,cause:ret.stop});
  }
  return {first,decision,active,realized,violations,unmeasured,identified,
    tested:checks.length,accepted:count(checks,t=>t.valid),misses};
}
export function compareRoutes(batch,settings=calibration){
  const {source,names,arms,previous,factor}=settings;
  const table=confirm(batch,{source,names,arms,exact:false});
  const prior=read(previous).items.filter(t=>t.arm==='model');
  const byCode={};
  for(const {code}of registry){
    const before=prior.find(t=>t.origin.code===code).result;
    const conditions=batch.items.filter(t=>t.origin.code===code);
    const rows=Object.fromEntries(conditions.map(t=>[t.arm,t.result]));
    const evidence={},deltas={};
    for(const [a,r]of Object.entries(rows)){
      const roles=inspect(r,a,arms[a]);
      evidence[a]={...roles,...witnesses(r)};
      deltas[a]=divergence(r,before);
    }
    const levels=factor.map(k=>rows[k].won),steps=factor.map(k=>rows[k].steps.length);
    const interaction=([z,a,b,ab])=>ab-a-b+z;
    const audit=table.audit.find(t=>t.code===code);
    if(rows.flat)audit.flat=rows.model.hash===rows.flat.hash;
    byCode[code]={levels,steps,synergy:interaction(levels),overhead:interaction(steps),deltas,evidence};
  }
  for(const arm of names){
    for(const group of ['all','A','B']){
      const rows=batch.items.filter(t=>t.arm===arm&&(group==='all'||t.origin.population===group));
      const summary=table.data[arm][group];
      const groups=rows.map(t=>byCode[t.origin.code]);
      const events=rows.flatMap(t=>t.result.events);
      const diff=groups.map(g=>g.deltas[arm]?.delta??0);
      summary.constraints=sum(events,e=>sum(e.proof.attempts,t=>t.constraints??0));
      const totals=rows.map(t=>t.result);
      summary.newProof={more:sum(diff,v=>Math.max(0,v)),less:sum(diff,v=>Math.max(0,-v)),
        changed:count(groups,g=>g.deltas[arm]),inquired:count(groups,g=>g.evidence[arm].first),
        composed:count(groups,g=>g.evidence[arm].decision),
        ...Object.fromEntries(['active','realized','violations','unmeasured','identified','misses'].map(k=>
          [k,sum(groups,g=>g.evidence[arm][k].length)])),
        tests:sum(groups,g=>g.evidence[arm].tested),accepted:sum(groups,g=>g.evidence[arm].accepted),
        refused:sum(events,e=>sum(e.proof.attempts,t=>t.refusals?.unavailable??0)),
        elapsedMs:sum(totals,r=>r.elapsedMs)};
    }
  }
  return tidy({...table,byCode});
}
export function evaluateRoutes(args,{asset,names,settings}){
  const [out=asset,root]=args;
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=compareRoutes(batch,settings);
  if(root)save(out,{...batch,report});
  assert.deepEqual(read(out).report,report);
  for(const [a,{all:r}]of Object.entries(report.data)){
    const u=r.newProof;
    console.log(a,r.complete,r.won,r.steps,u.more,u.less,u.changed,u.realized,u.identified,
      r.maxBranches,r.cuts,r.duration.p50,r.duration.p95,r.duration.max);
  }
  console.log('differing proofs',report.audit.filter(t=>!t.direct||!t.stable||t.flat===false).map(t=>t.code));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  evaluateRoutes(process.argv.slice(2),{asset,names});
