import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {verifyStudy} from './scope-verdict.mjs';
import {asset as previous,reviewMobile} from './mobile-verdict.mjs';
import {names,policies} from './service-trials.mjs';

export const source='b025675d153f6552034aa424b6f3bfc153be32b8';
export const asset='docs/unified/evidence/U764b-native.json.gz';
const by=(s,p)=>s.agents.includes(p)||s.boxes.some(t=>t.includes(p));
export function checks(r){
  const review=reviewMobile(r);
  if(!review.input)return;
  const observations=[],decisions=[],refusals=[],terms={};
  for(const [j,{proof:p,review:q}]of r.events.entries()){
    const a=p.attempts.find(t=>t.searches),k=p.project;
    if(a?.deniedService)refusals.push({at:j+1,...a.deniedService});
    if(!a)continue;
    const seen=q?.reads.find(t=>t.relation==='mobility');
    const f=p.forecasts.find(t=>t.change==='relative-position');
    for(const x of a.unattended??[]){
      if(!observations.some(t=>t.scope===p.scope&&t.site===x.site)){
        const t={at:j+1,scope:p.scope,...x};
        const current=f?.from;
        if(current){
          assert(!by(current,x.site));
          assert(x.occupied.every(i=>by(current,i)));
          t.measured=true;
        }
        observations.push(t);
      }
      if(seen?.actual&&!seen.latent.length){
        const applied=k.witnesses.filter(t=>t.in===1&&t.site===x.site);
        decisions.push({at:j+1,site:x.site,held:by(seen.actual,x.site),occupied:x.occupied.filter(i=>by(seen.actual,i)),
          changed:seen.status==='contradicted',entries:applied.map(t=>t.to)});
      }
    }
    for(const t of k?.witnesses??[])if(t.in===1&&t.continuation){
      const u=t.continuation;
      assert.equal(u.due-u.from,u.checks);
      assert.equal(u.result,'covered');
      terms[u.term]=(terms[u.term]??0)+1;
    }
  }
  return {review,observations,decisions,refusals,terms};
}
export function examine(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'prior',factors:null});
  const audit={};
  for(const {arm,result:r}of batch.items){
    const u=checks(r);
    if(u)(audit[arm]??={})[r.code]=u;
  }
  return {...report,motion:audit};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=examine(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const a of names){
    const v=report.data[a].all;
    console.log(a,v.complete,v.won,v.steps,v.spent.edges,v.maxBranches,v.cuts);
  }
  console.log(report.total,report.audit.filter(t=>!t.direct||!t.stable).length);
}
