import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';

const revisions={
  U654:'993d2474bbf4930791a09d8aa4a709f50bd3963f',
  U655:'e58c12fc17f19610189acb81b82c2587eea1927f',
  U656:'179bce9b6d30f6e4e7c6454a54b53f4e4b8d3dda'
};
const row=(x,k,id,v='native')=>x.arms[k].records.find(r=>r.code===id&&r.view===v);
function checked(tag,ref,main,direct){
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  const key=tag.slice(0,-1),earlier='U'+(Number(key.slice(1))-1);
  for(const [arm,rev] of Object.entries(x.sources))assert.equal(rev,revisions[arm===ref?earlier:key]);
  const pair=verifyComparison(x);
  assert.equal(pair(ref,main).lost,0);
  assert(pair(main,direct).differences.every(t=>t.review&&t.equal));
  for(const arms of Object.values(x.arms))assert(arms.metrics.maxBranches<=32);
  for(const t of x.details??[]){
    const r=row(x,main,t.code,t.view);
    assert.equal(t.hash,r.hash);
    assert.equal(t.proof.count,r.proof.count);
    for(const item of t.samples){
      assert.equal(item.seal,digest(item.prior));
      const i=item.i-1,steps=x.sequences[r.hash];
      assert.equal(item.prior.state,i?steps[i-1].after:r.opening);
      assert.equal(item.prior.proposed.d,steps[i].action);
    }
  }
  return {x,pair};
}
const activation=label=>checked('U655'+label,'warranted','actors','directActors');
test('U655 compares admitted public starts and transformed views separately',()=>{
  for(const [tag,n,actions,won]of [['b',10,2011,43],['d',100,19216,416]]){
    const {x,pair}=activation(tag);
    const m=x.arms.actors.metrics;
    assert.deepEqual([m.attempts,m.actions,m.won],[n,actions,won]);
    const changes=pair('warranted','actors').differences.filter(d=>d.delta);
    assert.equal(changes.length,tag==='b'?1:3);
    for(const d of changes){
      assert.equal(d.code,'SS10');
      assert.equal(d.first.at,66);
      assert.equal(d.first.old,undefined);
      assert.equal(d.first.issued.action,6);
    }
  }
});
test('U655 keeps the regressions of premature staging and the equivalent simpler control',()=>{
  const {x,pair}=activation('c');
  assert.equal(x.details.length,55);
  assert.equal(pair('warranted','staged').lost,80);
  assert.equal(pair('warranted','terminal').lost,36);
  assert.equal(pair('actors','whole').lost,4);
  assert.equal(pair('actors','assigned').lost,4);
  assert(pair('actors','geometric').differences.every(t=>t.equal));
  assert(pair('actors','unchanged').differences.every(t=>t.equal));
  const r=row(x,'actors','SS10'),event=x.observations[r.trace].find(t=>t.i===66);
  const query=event.prior.project.phases.supply;
  assert.equal(query.impasse.expanded,query.impasse.limit);
  assert.deepEqual(query.cuts[0].plates,[243,252]);
  assert.deepEqual(query.changes,[{after:12,active:[252],passage:[2]}]);
  assert.deepEqual([query.cost.expanded,query.cost.steps],[36,418]);
  const price=row(x,'priced','SS10').cuts[0].price;
  assert.deepEqual([price.old,price.price],[28,14]);
  assert.equal(row(x,'unpriced','SS10').cuts[0].price.price,undefined);
  const samples=x.details.find(t=>t.code==='SS10'&&t.view==='native').samples;
  assert.deepEqual(samples.filter(t=>t.i>65).map(t=>[t.i,t.result.status]),
    [[68,'narrowed'],[74,'narrowed'],[131,'credit']]);
});
