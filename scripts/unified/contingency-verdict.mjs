import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous,verifyStudy} from './scope-verdict.mjs';
import {names,policies} from './contingency-trials.mjs';

export const source='9373c1d8b0abdd99bf8af3fc42cb5c2be3b38803';
export const asset='docs/unified/evidence/U760b-native.json.gz';
export function results(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'without',factors:['protect','bypass']});
  const uncertain=[];
  for(const {arm,result:r}of batch.items)for(const [j,{proof:p}]of r.events.entries()){
    const q=p.project;
    if(!q?.positions)continue;
    const requires=p.decision.rows.filter(t=>t.requires);
    const attempts=p.attempts.filter(t=>t.bypass);
    if(!requires.length&&!attempts.length)continue;
    if(attempts.length)assert(policies[arm].access.bypass);
    if(requires.length)assert(policies[arm].access.protect);
    const conditions=q.depends??[];
    if(policies[arm].access.protect)assert.deepEqual(conditions,q.redirects.flatMap(([address,to,seen])=>{
      const i=q.legs.indexOf(address);
      return seen||i<0?[]:[{address,to,in:i+1,condition:'unverified-landing'}];
    }));
    uncertain.push({code:r.code,arm,at:j+1,conditions,
      payable:requires.length,trials:attempts.map(t=>t.bypass),
      resolved:p.decision.rejected.filter(t=>t.reason==='unestablished-continuation').length});
  }
  return {...report,uncertain};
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
  console.log('checks',report.audit.filter(t=>!t.direct||!t.stable||!t.simple));
}
