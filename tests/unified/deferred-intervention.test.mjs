import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';

function paired(tag){
  const r=read('docs/unified/evidence/'+tag+'-roles.json.gz');
  const p=r.pairs.find(x=>x.a==='deferred'&&x.b==='directDeferred');
  assert.deepEqual(p.changes,[]);
  assert.deepEqual(p.interpretations,[]);
  for(const {rows}of r.arms)for(const [i,x] of rows.entries()){
    assert.equal(x.opening,r.arms[0].rows[i].opening);
    assert.equal(x.replay,x.decisions.length);
    assert.equal(x.won,x.decisions.filter(y=>y.credit).length);
    assert(x.maxBranches<=32);
    assert(Object.values(x.budget).every(n=>Number.isSafeInteger(n)&&n>=0));
  }
  return Object.fromEntries(r.arms.map(x=>[x.key,x]));
}

test('The five recoveries require both resuming a question and valuing the confirmed role',()=>{
  const v=paired('U648c');
  assert.deepEqual([v.effects.won,v.recallOnly.won,v.pricesOnly.won,v.deferred.won],[6,6,6,11]);
  assert.equal(v.immediate.won,v.deferred.won);
  assert.equal(v.deferred.rows.length,11);
  for(const [i,r]of v.deferred.rows.entries()){
    const base=v.effects.rows[i];
    if(base.won){
      assert.equal(r.hash,base.hash);
      continue;
    }
    assert.equal(r.won,1);
    assert.deepEqual(r.decisions.slice(0,2),base.decisions.slice(0,2));
    assert.equal(r.decisions[2].second.d,6);
    assert.notDeepEqual(r.decisions[2].second,base.decisions[2].second);
    const [a,b,c,d]=r.trials;
    assert.equal(a.resumed,true);
    assert.equal(b.index,3);
    assert.equal(b.status,'selected');
    assert(b.role.reopened.product>b.role.reopened.walks);
    assert(b.role.reopened.checks.some(x=>x.site===b.role.site&&x.d===c.command.d));
    assert.deepEqual([c.left,d.left],[3,1]);
  }
});

test('Acting immediately also works on those views but costs a level on another opening',()=>{
  const v=paired('U648d');
  assert.equal(v.deferred.won,42);
  assert.equal(v.immediate.won,41);
  assert.deepEqual(v.deferred.rows.map(t=>t.hash),v.effects.rows.map(t=>t.hash));
  assert.deepEqual(v.deferred.rows.filter((t,i)=>t.won>v.immediate.rows[i].won).map(t=>t.code),['SS08']);
  assert.equal(v.deferred.rows.find(t=>t.code==='SS08').trials[0].resumed,true);
});
