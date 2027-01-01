import assert from 'node:assert/strict';
import test from 'node:test';
import {attainable} from '../../src/gsa/knowledge/common/attainable.mjs';
import {formGroups} from '../../src/gsa/knowledge/common/witnesses.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/constraint-inquiry.mjs';

const meter=(width=32)=>measure(initialEffort(),{}, {capacity:width});
function launch(candidates,width=32,exhaustive=false){
  const cost=meter(width),visited=[];
  const result=attainable(candidates,{cost,grade:t=>t[0],charge:()=>4,
    realize:t=>{visited.push(t[1]);return t[2]},reserve:2,exhaustive});
  return {result,visited,paid:cost.report()};
}
test('a strong but infeasible relation opens the next complete tier',()=>{
  const input=[[8,'a',null],[7,'b',0],[7,'c',1],[3,'d',2],[8,'e',undefined]];
  for(const data of [input,input.toReversed()]){
    const {result:r,visited,paid}=launch(data,6);
    assert.deepEqual(r.admitted.map(t=>t.value).sort(),[0,1]);
    assert.equal(r.score,7);
    assert.deepEqual(visited.toSorted(),['a','b','c','e']);
    assert.equal(paid.branches,4);
    assert.equal(r.stats.skipped,1);
    assert.equal(r.stats.complete,2);
    assert.equal(r.stats.examined,2);
    assert(launch(data,6,true).result.cut);
    const baseline=launch(data,7,true);
    assert.deepEqual(baseline.result.admitted,r.admitted);
    assert.equal(baseline.paid.branches,5);
  }
});
test('unfunded ties cannot nominate the first object reached',()=>{
  const tied=[[3,'a',1],[3,'b',1],[3,'c',2]];
  for(const data of [tied,tied.toReversed()]){
    const {result:r,visited,paid}=launch(data,4);
    assert(r.cut&&!r.admitted);
    assert.deepEqual(visited,[]);
    assert.equal(paid.branches,0);
    assert.equal(launch(data,5).result.admitted.length,3);
  }
  assert.throws(()=>createInquiry({reference:{allGrades:true}}));
  assert.throws(()=>launch([[NaN,'bad',0]]));
  const cap=meter();
  assert.throws(()=>attainable([1,2],{cost:cap,grade:()=>0,charge:i=>i===1?5:-2,realize:()=>0}));
});
test('dominance is tested before consequences, never erasing a counterexample at equal grade',()=>{
  const data=Array.from({length:1000},(_,i)=>[i%3,i,i===654?undefined:i]);
  data.push([4,1000,'new']);
  const {result,visited}=launch(data,3);
  assert.deepEqual(visited,[1000]);
  assert.equal(result.stats.skipped,1000);
  const more=launch([...data,[4,1001,'other']],3);
  assert(more.result.cut);
  assert.deepEqual(more.visited,[]);
  assert.equal(launch(data,3,true).result.cut,true);
});
test('the same association survives permutations with full, deferred and direct calculation',()=>{
  // Independent evidence in four origins. Vary colour assignments, the
  // reference, and the current orientation. Keep all ambiguous outcomes.
  const domain=[2,4],m=16;
  const consult=(a,values,options)=>formGroups(a,values,domain,measure(initialEffort(),{direct:!!options.direct}),options);
  const extract=t=>({reason:t.reason,rules:t.rules,targets:t.targets});
  let bound=0,abstain=0,skipped=0;
  for(let j=0;j<256;j++){
    const rows=Array.from({length:m},(_,i)=>({
      origin:Math.floor(i/4),at:i,features:[Number(i%4<2),i%2],reference:domain[(i>>2)&1]
    }));
    const a=[{relation:0,rows},{relation:1,rows:rows.map((r,i)=>({...r,features:[Number(i%4===0),i%2]}))}];
    const values=rows.map((r,i)=>domain[r.features[0]^Number(i%2===0&&!!(j&(1<<(i>>1))))]);
    const old=consult(a,values,{}),v=consult(a,values,{deferred:true});
    assert.deepEqual(extract(v),extract(old));
    assert.deepEqual(extract(v),extract(consult(a,values,{deferred:true,allGrades:true})));
    assert.deepEqual(extract(v),extract(consult(a,values,{deferred:true,direct:true})));
    const reverse=consult(a.toReversed(),values,{deferred:true});
    assert.deepEqual(v.targets,reverse.targets);
    assert.equal(v.reason,reverse.reason);
    if(v.targets)bound++;else abstain++;
    skipped+=v.log.activation.skipped;
  }
  assert(bound>0&&abstain>0&&skipped>0);
});
