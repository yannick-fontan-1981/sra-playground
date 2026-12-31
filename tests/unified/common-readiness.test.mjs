import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {archive} from '../../scripts/unified/readiness-arcade-verdict.mjs';
import {asset,source} from '../../scripts/unified/readiness-verdict.mjs';
test('on exposed cases only the old budget stops change, against both paired baselines',()=>{
  const r=read(archive);
  assert.equal(r.source,source);
  assert(r.reduced&&r.replicated.early&&r.replicated.late);
  for(const [name,count] of [['guard',4],['model',5]]){
    const {altered,pairs}=r.pairing[name];
    assert.equal(altered.length,count);
    assert.equal(pairs.losses,0);
    assert(altered.every(t=>t.base==='capacity'&&!t.prior&&t.after&&t.proof&&
      t.charged===4&&t.previous===8));
  }
  assert.deepEqual(r.versus.first.pairs,{gains:3,losses:1});
});
test('on the native panel early consideration removes a detour without a credit gain',()=>{
  const {report,items}=read(asset);
  assert(report.audit.every(t=>t.direct&&t.stable&&t.flat));
  const {model,early,guard,late}=report.data;
  assert.deepEqual([late,guard,early,model].map(t=>t.all.steps),[439,439,437,437]);
  assert([late,guard,early,model].every(t=>t.all.won===35&&t.A.won===0));
  assert.equal(report.byCode.CAVA.deltas.model.at,21);
  assert.equal(items.length,560);
});
