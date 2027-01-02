import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {path,authorityCheck,mergePartitions} from '../../scripts/unified/relational/service-frontiers.mjs';
import {output} from '../../scripts/unified/relational/service-contrasts.mjs';
import {plansFor} from '../../scripts/unified/relational/service-cases.mjs';

test('join disjoint cohorts by refining rather than replacing equivalences',()=>{
  assert.deepEqual(mergePartitions([[0,1,2],[3]],[[0,1,3],[2]],4),[[0,1],[2],[3]]);
  assert.throws(()=>mergePartitions([[0]],[[1]],2));
});
for(const k of ['allocate','maintain'])test('witnesses for newly distinguishable cases '+k,()=>{
  const older=read(output(k)),current=read(path(k));
  assert.equal(current.old,digest(older));
  assert.equal(current.combined.length,k==='allocate'?24:20);
  assert.equal(current.ties.length,k==='allocate'?2:18);
  const earlier=older.overall.answers.groups;
  const q=i=>older.details[i].terms;
  for(const {i,j,n,witness:w}of current.ties){
    assert(earlier.some(g=>g.includes(i)&&g.includes(j)));
    if(!n){
      assert.equal(k,'maintain');
      assert.equal(q(i).identity,'initial');
      assert.equal(q(j).identity,'initial');
      assert(!w);continue;
    }
    const r=terms=>k==='allocate'?!!plansFor(w.sample,terms):authorityCheck(w.sample,terms,false);
    assert.notEqual(w.left,w.right);assert.equal(r(q(i)),w.left==='yes');assert.equal(r(q(j)),w.right==='yes');
  }
});