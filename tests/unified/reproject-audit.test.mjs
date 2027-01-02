// Read only the four exposed development cases. No native launch.
import '../../scripts/unified/readiness/closed.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const {review,pilot}=await import('../../scripts/unified/readiness/reproject-results.mjs');
const batch=JSON.parse(gunzipSync(readFileSync(pilot.file)));
test('reject changing the prior commitments, plan or one paid receipt',()=>{
  const {manifest:m,cases}=batch;
  for(const manifest of [{...m,stamp:'unknown'},{...m,plan:m.plan.slice(1)}]){
    assert.throws(()=>review({...batch,manifest},pilot),assert.AssertionError);
  }
  const [one,...others]=cases;
  assert.throws(()=>review({...batch,cases:[{...one,result:{...one.result,won:0}},...others]},pilot),assert.AssertionError);
});
test('rebuild every paired decision through first authorisation and verify delivery',()=>{
  const report=review(batch,pilot);
  assert.deepEqual(JSON.parse(JSON.stringify(report)),batch.report);
  const {details,commands}=report;
  assert.equal(commands,7326);
  for(const [code,v]of Object.entries(details)){
    for(const key of ['active','restart','direct'])assert.equal(v.runs[key].seal,v.runs.careful.seal);
    assert.equal(v.runs.old.hash,v.runs.quiet.hash);
    assert.equal(v.checks.careful?.at??null,code==='SS08'?174:null);
  }
  const {checks,contrasts,runs}=details.SS08;
  assert.equal(checks.careful.walks,0);
  assert.equal(checks.careful.checked,9);
  const {from,to,sameBudget,turn,level}=contrasts['quiet-careful'].first;
  assert.deepEqual([from,to.d,sameBudget,turn,level],[null,4,true,60,4]);
  assert.deepEqual(runs.careful.checks.filter(t=>t.reused).map(t=>[t.at,t.length]),[[174,9],[177,6]]);
  assert.equal(runs.careful.won-runs.quiet.won,1);
  assert.equal(runs.quiet.issued,0);
});
