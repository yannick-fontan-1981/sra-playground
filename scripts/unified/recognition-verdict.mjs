import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest} from './harness.mjs';
import {asset as previous} from './readiness-verdict.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {inspect} from './role-recall-verdict.mjs';
import {names,policies} from './recognition-trials.mjs';
import {frozenBatch} from './open-batches.mjs';
import {acceptToken} from '../../src/gsa/knowledge/common/role-token.mjs';

export const source='eff9ef79694c6a848d71536f8319bf68cebff4ca';
export const asset='docs/unified/evidence/U756b-native.json.gz';

export function assess(batch){
  const table=confirm(batch,{source,names,arms:policies});
  const prior=read(previous).items.filter(t=>t.arm==='model');
  const occurrences=[];
  for(const {arm,result:r}of batch.items){
    const old=prior.find(t=>t.origin.code===r.code).result;
    inspect(r,arm,policies[arm]);
    assert.equal(r.hash,old.hash);
    assert.equal(r.events.length,old.events.length);
    // A read after abstaining cannot affect an earlier projection.
    if(!['direct','flat','permuted'].includes(arm))
      assert.equal(digest(r.events.slice(0,r.steps.length)),digest(old.events.slice(0,r.steps.length)));
    for(const [j,t]of r.events.entries()){
      const x=t.proof.recognition;
      if(!x)continue;
      assert.equal(j,r.steps.length);
      assert.equal(t.proof.command,undefined);
      assert(t.proof.lack&&!t.applied&&!t.review);
      if(x.status==='present'){
        assert.equal(policies[arm].roles.preserve,x.preserve);
        for(const v of [x.visible,x.earlier])assert.deepEqual(v,acceptToken(v));
        assert.equal(x.visible.pattern,x.earlier.pattern);
        const roots=r.events.filter(u=>u.review?.credit&&u.review.induction?.measured==='receiver'&&
          u.review.induction.identity===x.earlier.pattern);
        assert(new Set(roots.map(u=>u.proof.scope)).size>=2);
        for(const u of roots)assert.deepEqual(u.applied.prospect.mark,x.earlier);
      }
      occurrences.push({arm,code:r.code,at:j+1,status:x.status,preserved:x.preserve,
        contrast:x.contrast,checks:t.proof.cost.spent});
    }
  }
  return JSON.parse(JSON.stringify({...table,occurrences}));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=assess(batch);
  if(root)save(out,{...batch,report});
  assert.deepEqual(read(out).report,report);
  console.log(batch.items.length,'paths',report.occurrences.map(t=>[t.arm,t.code,t.at,t.status]));
  for(const a of names){const r=report.data[a].all;console.log(a,r.won,r.steps,r.duration.p95)}
}
