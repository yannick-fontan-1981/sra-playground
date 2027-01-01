import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {results,asset} from '../../scripts/unified/approach-verdict.mjs';

test('operator and load constraints interact on an entire observed continuation',()=>{
  const batch=read(asset),report=results(batch);
  assert.equal(digest(report),digest(batch.report));
  assert.deepEqual(report.joint,[{code:'SS02',levels:[2,2,2,3],steps:[51,51,51,98],interaction:1,exclusive:1}]);
  const {data,trials,differences}=report;
  assert.deepEqual(Object.keys(differences.model),['SS02']);
  assert.deepEqual([data.model.all.complete,data.model.all.won,data.prior.all.won],[9,79,78]);
  for(const arm of ['model','direct','permuted','first']){
    const [entry,refusal]=trials[arm].SS02;
    assert.deepEqual([entry.at,entry.context,entry.placement,entry.resume,entry.length],[52,47,34,13,47]);
    assert(entry.intact);
    assert(!refusal.used);
  }
  for(const arm of ['simple','free','absent','both'])assert.equal(trials[arm].SS02[0].used,false);
  for(const {result:r,arm}of batch.items){
    if(!['direct','permuted'].includes(arm))continue;
    const witness=batch.items.find(t=>t.arm==='model'&&t.result.code===r.code).result;
    assert.equal(r.hash,witness.hash);
  }
});
