import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareRoutes,witnesses,asset} from '../../scripts/unified/route-continuation-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const batch=read(asset);
const path=arm=>batch.items.find(t=>t.arm===arm&&t.origin.code==='CAVA').result;
test('joint observation and availability are necessary in the measured factorial',()=>{
  const z=compareRoutes(batch);
  assert.deepEqual(z,batch.report);
  const x=z.byCode.CAVA;
  assert.deepEqual(x.levels,[2,2,2,3]);
  assert.equal(x.synergy,1);
  assert.equal(x.evidence.model.decision,22);
  assert.equal(x.deltas.model.at,23);
  assert.deepEqual(x.evidence.model.identified,[37]);
  assert.deepEqual(x.evidence.model.realized,[25,37]);
  assert.deepEqual(x.evidence.model.closures,[7,19,38]);
  assert.deepEqual(x.evidence.model.misses,[{at:42,cause:'lost-carrier'}]);
  assert.equal(z.data.model.all.newProof.less,0);
  assert.equal(z.data.model.all.newProof.changed,1);
  assert(z.audit.every(t=>t.direct&&t.stable&&t.flat));
});

test('a different schedule can achieve the same score and decisions at another cost',()=>{
  const v=batch.report;
  assert.equal(v.deltas.CAVA.reactive,undefined);
  assert.equal(path('model').hash,path('reactive').hash);
  assert.equal(path('reactive').won,path('model').won);
  assert(v.data.reactive.all.spent.walks>v.data.model.all.spent.walks);
  assert.equal(v.deltas.CAVA.noparts.at,38);
  assert.equal(path('anticipate').steps.length,40);
});

test('the examiner rejects rewriting the observation or its prerequisite',()=>{
  for(const f of [r=>r.events[36].review.reads[0].material[0].released=0,
    r=>r.events[24].review.reads[0].access.seen.reverse(),
    r=>r.events[21].proof.project.access.changes[0].in=0]){
    const r=structuredClone(path('model'));
    f(r);assert.throws(()=>witnesses(r));
  }
});
