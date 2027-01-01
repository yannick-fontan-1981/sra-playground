import test from 'node:test';
import assert from 'node:assert/strict';
import {asset,results,lineage} from '../../scripts/unified/realization-relay-verdict.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';
const b=read(asset),r=b.report;
const get=(c,arm='model')=>b.items.find(t=>t.arm===arm&&t.origin.code===c).result;

test('joint scores are actual outcomes, including the losses of a late handoff',()=>{
  assert.equal(b.items.length,80);
  assert.equal(digest(results(b)),digest(r));
  for(const [arm,n,k,t,g]of [['model',248,78,170,6311],['prior',252,75,177,6444]]){
    const a=r.stats[arm].all;
    assert.deepEqual([a.full,a.won,a.modelLevels,a.tailLevels,a.steps],[35,n,k,t,g]);
    assert(!a.released&&!a.used);
    assert.equal(a.lost,270-n);
  }
  assert.deepEqual(r.stats.model.all.lineage,
    {sole:9,initial:23,takeover:8,mixed:4,credit:2,short:5,exhausted:0});
  assert.deepEqual(Object.keys(r.audit).filter(c=>!r.audit[c].sameActions),['SS07','SS08']);
  assert.deepEqual([r.audit.SS07.balance,r.audit.SS08.balance],[1,-5]);
});
test('the counters reflect the actual cost both at a boundary and during an uncertain level',()=>{
  const z=get('SS08'),prior=get('SS08','prior');
  assert.deepEqual([z.hand.at,z.hand.used,z.hand.remaining[0],z.won],[173,58,22,3]);
  assert.deepEqual([prior.hand.at,prior.hand.used,prior.hand.remaining[0],prior.won],[56,32,30,8]);
  assert.equal(r.audit.SS08.changes['prior/model'].at,57);
  for(const name of ['SS02','SS04','SS05','SS09']){
    const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records.find(t=>t.code===name);
    const u=get(name),n=h.cost.slice(0,u.modelCredits).reduce((s,x)=>s+x,0);
    assert.equal(u.hand.used,0);
    assert.equal(u.hand.received,h.steps[n-1].after);
  }
  const altered=structuredClone(z);altered.hand.used=3;
  assert.throws(()=>lineage(altered,prior));
});
test('a contribution to the same level does not imply that both contributors were necessary',()=>{
  assert.deepEqual(Object.keys(r.audit).filter(c=>r.audit[c].authors.model.credit),['SS10','SS18']);
  for(const c of ['SS10','SS18']){
    const t=get(c);
    assert(t.modelSteps&&!t.modelCredits);
    assert.equal(t.delegatedCredits,8);
  }
});