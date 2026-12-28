import test from 'node:test';
import assert from 'node:assert/strict';
import {dictionaries} from '../../src/gsa/factors/permutation.mjs';
import {bindingSpace,inquiry,recall} from '../../src/gsa/factors/functional-bindings.mjs';

const table=(n,m=n)=>Array.from({length:n},()=>Array(m).fill(0));
test('recover each bijection in both directions, with an unused control by elimination',()=>{
  let cases=0;
  for(let n=2;n<=5;n++){
    const all=dictionaries(table(n).map(r=>r.map(()=>true)));
    assert(!all.truncated);
    for(const p of all.answers){
      const observed=table(n);
      observed[0][p[0]]=1;
      let w=bindingSpace([observed]);
      assert(w.unknownConstant);assert(!recall(w,p[0]));
      let paid=1;
      for(;paid<=n;paid++){
        if(w.decided)break;
        const q=inquiry(w,{remaining:n+3-paid,reserve:3});
        assert(q);assert(q.possible.includes(p[q.i]));
        assert(!observed[q.i].some(Boolean));
        observed[q.i][p[q.i]]=1;
        w=bindingSpace([observed]);
      }
      assert(w.decided);assert.equal(paid,Math.max(2,n-1));
      for(const [i,r] of p.entries())assert.equal(recall(w,r).input,i);
      cases++;
    }
  }
  assert.equal(cases,152);
});
test('a spontaneous response, disputed observation or missing answer cannot prove a mapping',()=>{
  const a=table(4),b=table(4);
  a[0][1]=3;a[1][1]=4;assert.equal(bindingSpace([a]),undefined);
  a[1][1]=0;a[1][2]=2;b[1][3]=2;
  const w=bindingSpace([a,b]);
  assert.deepEqual(w.contested,[1]);
  assert.equal(recall(w,1),undefined);
  assert.equal(inquiry(w,{remaining:4,reserve:4}),undefined);
  b[1][3]=0;b[1][2]=1;
  const ok=bindingSpace([a,b]);
  assert.equal(recall(ok,2).input,1);
  assert.equal(recall(ok,3),undefined);
  assert.equal(inquiry(ok,{denied:new Set([2,3])}),undefined);
  assert.equal(inquiry(ok,{denied:new Set([2])}).i,3);
});
test('many-to-one and underconstrained functions do not acquire an invented inverse',()=>{
  assert.equal(bindingSpace([table(4,3)]),undefined);
  const u=table(3,5);u[0][4]=1;u[1][1]=1;
  const w=bindingSpace([u]);assert.equal(w.answers.length,3);
  assert.equal(recall(w,4).input,0);assert.equal(recall(w,0),undefined);
  assert.equal(bindingSpace([table(7)]),undefined);
});
