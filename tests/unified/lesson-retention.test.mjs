import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contrast,intact,teachers} from '../../scripts/unified/lesson-retention.mjs';
import {digest,read,evidence,matchSet} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

test('the in-sample control is a single anonymous prior and keeps the standard exclusions intact',async()=>{
  const bank=await intact();
  const folds=read(evidence+'U83-analogy.json.gz').folds;
  assert.equal(teachers.length,50);
  const outside=folds.filter(f=>f.donors.length===teachers.length);
  for(const f of outside)assert.deepEqual(f.donors.slice().sort(),teachers.slice().sort());
  const held=folds.filter(f=>f.donors.length<teachers.length);
  matchSet(held.flatMap(f=>f.test.filter(c=>teachers.includes(c))).map(code=>({code})),teachers);
  for(const f of held){
    const c=f.test.find(t=>teachers.includes(t));
    assert(!f.donors.includes(c));
    assert.notEqual(digest(await trainingPacket('counted-factoredrelative',c)),digest(bank));
  }
  assert(!JSON.stringify(bank).match(/"(steps|frame|code|seed|opening|level|trajectory|kinship)":/));
});
test('contrasts require identical executable and starting point, and report per-game differences',()=>{
  const study=read(evidence+'U146s-results.json.gz');
  const arm=study.arms.find(a=>a.manifest.policy==='counted-factoredrelative');
  const cases=arm.rows.filter(r=>teachers.includes(r.code)).map(row=>({
    row,...arm.manifest,cpuUs:row.cpuUs,memoryDigest:row.memoryDigest
  }));
  const result=contrast(study,cases);
  assert.equal(result.rows.length,teachers.length);
  assert.equal(result.changed,0);
  assert.deepEqual(result.differences,[]);
  const [valid]=cases;
  assert.throws(()=>contrast(study,[{...valid,fingerprint:'other'}]));
  assert.throws(()=>contrast(study,[{...valid,row:{...valid.row,opening:'other'}}]));
  assert.throws(()=>contrast(study,[valid,valid]));
});
