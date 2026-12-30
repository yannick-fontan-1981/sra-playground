import {test} from 'node:test';
import assert from 'node:assert/strict';
import {common,conflicts,partitions,assess,decide} from '../../src/gsa/factors/continuation-conflicts.mjs';
import {allowed,imagine} from '../../src/gsa/factors/imagined-permissions.mjs';
import {inquiry} from '../../src/gsa/factors/decision-tree.mjs';
import {measure,withhold} from '../../scripts/unified/unforeseen-explanation.mjs';

test('three jointly incompatible explanations can all be pairwise compatible',()=>{
  const masks=[6,10,12];
  const tests=partitions([[0,0],[0,0],[0,1]]);
  const r=assess(masks,tests,[2,0]);
  assert(!common(masks));assert.equal(r.pairs,0);
  assert.deepEqual(r.cert.cores,[7]);assert.equal(r.selected.ordinary.coverage,0);
  assert.equal(r.selected.core.coverage,3);assert.equal(r.selected.decision.j,1);
  assert.deepEqual(decide(masks,tests[1],1),{action:4});
  assert.deepEqual(decide(masks,tests[1],5),{unknown:true});
  assert.equal(decide(masks,tests[0],0).action,0);
  assert(conflicts(masks,{maximumFrontier:0}).incomplete);
  assert.equal(assess(masks,tests,[2,0],{certificate:false}).selected.decision.coverage,3);
});
test('one safe continuation can make a perfect identification unnecessary',()=>{
  const masks=[6,10,8,12],tests=partitions([[0,1],[1,1],[0,0],[2,0]]);
  const r=assess(masks,tests,[0,0]);
  assert.equal(r.selected.information.j,0);assert.equal(r.selected.decision.j,1);
  const plan=inquiry({allow:masks.map(m=>[2,4,8].filter(k=>m&k)),tests:tests.map(t=>masks.map((_,i)=>
    [t.groups.findIndex(g=>g&(1<<i))])),priceLimit:2});
  assert(plan.within);
  assert.equal(plan.policy.test,r.selected.decision.j);
  assert.equal(assess([6,2],partitions([[0],[1]]),[1]).immediate,2);
  assert.throws(()=>conflicts([0]));assert.throws(()=>conflicts([3]));
  assert.throws(()=>partitions([[0],[undefined]]));
});
test('exact agreement with explicit subsets for four laws and three possible actions',()=>{
  const rows=[1,2,4,6,8,10,12,14],tests=partitions([[1,2,3],[1,1,3],[0,2,4],[0,1,3]]);
  for(const a of rows)for(const b of rows)for(const c of rows)for(const d of rows){
    const masks=[a,b,c,d],expected=[];
    for(let m=1;m<16;m++){
      if(common(masks,m))continue;
      if(expected.every(g=>(g&m)!==g))expected.push(m);
    }
    assert.deepEqual(conflicts(masks).cores.sort(),expected.sort());
    const q=assess(masks,tests,[0,1,2]);
    if(!expected.length)assert(q.immediate);
    else for(const t of q.options)
      assert.equal(t.coverage===4,t.core===expected.length);
  }
});
test('generate needs without specifying which hypothesis or operation is right',()=>{
  const a=new Map([['a',2],['b',4]]),b=new Map([['a',2],['b',6]]);
  const t=imagine([a,b]);assert.equal(t.length,4);
  assert.equal(allowed(a,{left:'a',right:'b',mode:'both'}),1);
  assert.equal(allowed(b,{left:'a',right:'b',mode:'both'}),2);
  assert.equal(allowed(a,{left:'a',right:'b',mode:'either'}),6);
});
test('an unknown response is distinct from deciding that no current means applies',()=>{
  const x=measure([{truth:1,fallback:2,probes:{k:{action:0,unknown:true}}},
    {truth:1,fallback:2,probes:{k:{action:1}}}], 'k');
  assert.equal(x.correct,1);assert.equal(x.negative,1);
  assert.equal(x.open,1);assert.equal(x.unknown,1);assert.equal(x.wrong,0);
});
test('withheld consequences do not set the objective or choose a question',()=>{
  const q={method:'probe',formula:'intersection'},a={initial:[]};
  const get=t=>withhold(q,a,[[[1],[]],[[],[1]],t],2,{arity:2}).map(r=>
    [r.intent,r.fallback,Object.values(r.probes??{}).map(x=>x.j)]);
  const left=get([[3],[5]]),right=get([[],[]]);assert(left.length>0);
  assert.deepEqual(left,right);
});
