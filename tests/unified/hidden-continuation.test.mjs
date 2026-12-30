import test from 'node:test';
import assert from 'node:assert/strict';
import {choices,summary} from '../../scripts/unified/hidden-continuation.mjs';
import {count} from '../../scripts/unified/hidden-prefix.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';

test('Combine every offered displacement with each kind of restoration',()=>{
  const v=choices({actions:[{action:6,point:{x:0,y:1}}]},[1,2,3,4,6]);
  assert.equal(v.length,16);
  assert.equal(v[0].steps.length,0);
  for(const x of ['substitute','reset','undo'])
    assert.deepEqual(v.filter(t=>t.policy===x).map(t=>t.steps[0].action),[6,1,2,3,4]);
  const d=summary([{choice:{policy:'undo'},reason:'no-undo'}]);
  assert.equal(d.undo.unavailable,1);assert.equal(d.undo.continued,0);
});

test('Check both public cohorts and link every altered context to its later trajectory',()=>{
  const pairs=['U602a','U602b'].map(k=>read('docs/unified/evidence/'+k+'-pairs.json.gz'));
  const control=read('docs/unified/evidence/U602d-continuation.json.gz');
  const altered=[];
  for(const [i,v] of pairs.entries()){
    assert.equal(v.records,digest(v.data));
    assert.equal(v.source,control.source);
    assert.equal(v.records,control.checks[i]);assert.deepEqual(count(v.data),v.summary);
    for(const r of v.data)for(const t of r.items)if(t.evidence.altered)altered.push([r.code,t.index,t.before,r.hash]);
  }
  assert.equal(pairs[0].summary.contexts+pairs[1].summary.contexts,45);
  assert.equal(altered.length,1);
  assert.deepEqual(control.data.map(r=>[r.code,r.index,r.opening,r.hash]),altered);
  for(const r of control.data){
    const {results}=r;
    assert.deepEqual(summary(results),r.summary);
    assert(results.every(t=>t.aligned));
    const omit=results.find(t=>t.choice.policy==='omit');
    assert.equal(omit.reason,'open');
    const played=results.find(t=>t.choice.policy==='substitute');
    assert.equal(played.reason,'credit');assert.notEqual(played.hash,omit.hash);
    for(const t of results){
      const kept=t.choice.policy==='substitute';
      assert.equal(t.hash,kept?played.hash:omit.hash);
      assert.equal(t.identified,kept);
      assert.equal(t.tail,r.end-r.index-1);
    }
    assert.equal(r.costs.paid,results.reduce((n,t)=>n+t.choice.steps.length+t.tail,0)+r.costs.repeated);
  }
});
