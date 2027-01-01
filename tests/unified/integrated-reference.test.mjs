import assert from 'node:assert/strict';
import test from 'node:test';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {compact,divergence,totals,firstGap} from '../../scripts/unified/integrated-reference.mjs';
import {registry} from '../../scripts/unified/discovery-roster.mjs';

const config=registry[0];
function entry(moves){
  const steps=moves.map((action,i)=>({level:1,action,after:'obs'+i}));
  return {code:config.code,levels:config.levels,opening:'public',seed:1,view:'native',
    won:0,finished:false,steps,hash:digest(steps)};
}
test('a shared prefix with a stopped player is not an alternative at the same opportunity',()=>{
  const a=compact(entry([1,3])),b=compact(entry([1]));
  const x=divergence(a,b);
  assert.equal(x.prefix,1);assert.equal(x.right,null);assert.equal(x.at,2);
  assert.equal(totals([a.record]).jobCpuMs,null);
  assert.throws(()=>compact({...entry([1]),code:'not-in-development'}));
  assert.throws(()=>compact({...entry([1]),modelCredits:1,modelSteps:1,delegated:0,delegatedCredits:0}));
});
test('no attribution after the wrong opening, state or seed',()=>{
  const a=compact(entry([1]));
  for(const k of ['seed','opening']){
    const b=compact(entry([1]));
    b.record[k]='different';
    assert.throws(()=>divergence(a,b));
  }
  const b=compact(entry([1]));
  b.trajectory[0][3]='other';
  assert.throws(()=>divergence(a,b));
});
test('an alternative is present only at the exact current position',()=>{
  const t={code:config.code,right:[1,6,[8,9]],at:1};
  const k={views:[{offers:[{d:6,p:[8,7]}]}],record:{won:0}};
  assert.equal(firstGap(t,k,k).offered,false);
  k.views[0].offers.push({d:6,p:[8,9]});
  assert.equal(firstGap(t,k,k).offered,true);
});
test('totals never pool isolated successes, even with matched seeds',()=>{
  const {matrix,versus,gaps}=read('docs/unified/evidence/U828-integrated.json.gz');
  assert.equal(matrix.V.list.length,3);
  for(const [name,t]of Object.entries(matrix)){
    assert.equal(t.list.length,new Set(t.list.map(x=>x.code)).size,name);
    assert.deepEqual(totals(t.list),t.table.all);
  }
  assert.equal(versus['HP/H'].summary.all.same,40);
  assert.equal(versus['K0/O'].summary.all.diverging,5);
  assert.equal(versus['K/R'].summary.all.less,18);
  assert.equal(gaps.length,5);
  assert(gaps.every(t=>!t.offered&&t.candidate.offers.length===1));
});