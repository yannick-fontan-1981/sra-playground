import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {verifyStudy} from './scope-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './attainable-verdict.mjs';
import {assess} from './projection-measure.mjs';
import {names,policies} from './scope-alternatives.mjs';

export const source='37cb9b3e57ff13501e0f701a48a1dd76fb4db86d';
export const asset='docs/unified/evidence/U776d-native.json.gz';
export function results(batch){
  const report=verifyStudy(batch,{source,names,policies,previous,control:'prior',factors:['inspect','laws']});
  const controls={prior:'model'};
  const archived=read(previous);
  const reads={};
  for(const {arm,result:r}of batch.items){
    if(controls[arm]){
      const x=archived.items.find(t=>t.arm===controls[arm]&&t.origin.code===r.code);
      assert.equal(digest(x.result.events),digest(r.events));
    }
    const checked=[],reopened=[];
    const verdicts={};
    for(const [i,e]of r.events.entries()){
      const test=assess(e);
      if(test)verdicts[test.verdict]=(verdicts[test.verdict]??0)+1;
      const p=e.proof,review=e.review;
      const trial=p.attempts.find(t=>t.operation==='reopen-scope');
      if(trial){
        assert(policies[arm].reference.reopenEffects&&trial.primary===0);
        reopened.push({at:i+1,...trial});
      }
      if(!test||!p.project.premise)continue;
      const outcome=review.outcome,expected=test.verdict==='matched'?'confirmed':'contradicted';
      assert(policies[arm].reference.inspectChoice);
      assert.equal(outcome,review.credit||test.verdict==='unknown'?'unmeasured':expected);
      if(review.continued)assert.equal(outcome,'confirmed');
      checked.push({at:i+1,nominal:test.read.status,outcome,selected:test.verdict,carry:test.carry,reused:test.reused});
    }
    if(reopened.length||Object.keys(verdicts).length)(reads[arm]??={})[r.code]={reopened,verdicts,checked};
  }
  return JSON.parse(JSON.stringify({...report,reads}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [a,{all:t}]of Object.entries(report.data))
    console.log(a,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges,Object.keys(report.differences[a]));
  console.log(report.joint,report.total,report.audit.filter(x=>!x.direct||!x.stable).map(x=>x.code));
}
