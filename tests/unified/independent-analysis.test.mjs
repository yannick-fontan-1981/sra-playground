import test from 'node:test';
import assert from 'node:assert/strict';
import {versioned} from '../../scripts/unified/relational/anticipation-log.mjs';
import {first} from '../../scripts/unified/relational/independent-forecast.mjs';
import {second} from '../../scripts/unified/relational/independent-decision.mjs';
import {third} from '../../scripts/unified/relational/independent-verdict.mjs';
import {summary,evaluate} from '../../scripts/unified/relational/independent-analysis.mjs';
const a=versioned(first),b=versioned(second),c=versioned(third),s=versioned(summary);
test('the frozen code, issued decisions and received stories reconstruct the report',()=>{
  assert.equal(a.record.revision,'f82031c9cdbe9366552c041d676c3b1b85f59fab');
  assert.equal(a.hash,'f585a360936a88cbb3bcf1dc00d15e7e407fe7d9771323dd5bf351b4f57de8dd');
  assert.equal(b.hash,'eee2ec4486e540ce23e6e40a06466d6fc849168a24a1fb6ef366a856cc6d02b6');
  assert.equal(c.hash,'16385be1548e5ba67891a825b9ad6d31313f2db7c947a016ffd1bec7533ec8ce');
  assert.equal(s.hash,'407cb3f3bed23c55d26bb1b275e543b93d13246ae8303a04283f7cc3473a3918');
  const actual=evaluate(a,b,c);
  assert.deepEqual(JSON.parse(JSON.stringify(actual)),s.record);
  assert.throws(()=>evaluate(a,{...b,sealedAt:c.sealedAt},c));
});
test('every counted case requires both services and has a realized isolated control',()=>{
  const {observed,measures}=c.record,{screen}=s.record;
  const unique=Object.values(Object.groupBy(screen.points,p=>p.token));
  assert.equal(unique.length,156);
  const robust=f=>unique.filter(g=>g.every(f)).length;
  assert.deepEqual([robust(p=>p.success),robust(p=>p.withheld),robust(p=>p.necessary),
    robust(p=>p.unique),screen.all.anyHarm],[94,85,86,56,0]);
  for(const p of screen.points.filter(t=>t.necessary)){
    const {primary,search}=measures[p.i];
    assert(!primary.known&&primary.seen);
    assert.deepEqual(primary.observed.rights,[0,0,0,1]);
    assert(!search.available.some(x=>x.path.length<2));
    assert.equal(observed.ranked[p.i].actual.actions,2);
    assert.equal(observed.ranked[p.i].actual.solved,1);
    assert.equal(observed.ranked[p.i].actual.orders[0],p.first);
    assert.equal(observed.alone[p.i].actual.solved,0);
  }
  assert.deepEqual(s.record.metrics.withheld.pressure.early,s.record.metrics.ranked.pressure.early);
  assert.equal(s.record.metrics.direct.changes.trajectory,0);
});
test('favorable twins missed within the same input remain in the accounts',()=>{
  const {screen}=s.record;
  const omitted=screen.points.filter(x=>!x.success&&c.record.measures[x.i].search.fastest!==null);
  assert.equal(omitted.length,16);
  for(const t of omitted){
    const same=screen.points.filter(x=>x.index===t.index);
    assert.equal(same.length,2);
    assert(same.every(t=>!t.receipt.length));
    assert(same.some(x=>c.record.measures[x.i].search.fastest===null));
  }
});
