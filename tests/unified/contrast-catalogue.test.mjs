import assert from 'node:assert/strict';
import {test} from 'node:test';
import {uniformCuts,fits,predicts,distinguishable,experiments,resolve,inferTest} from '../../src/gsa/factors/contrast-catalogue.mjs';
import {allocations,parts} from '../../scripts/unified/invent-contrasts.mjs';

test('formerly interchangeable readings separate under different scales',()=>{
  const before=[{n:1,r:.5},{n:2,r:1}],catalogue=before.concat({n:3,r:.5},{n:2,r:.25});
  const rules=uniformCuts(catalogue);
  const history=before.map((features,j)=>({features,answer:!!j}));
  const good=fits(rules,history);
  assert.equal(distinguishable(good,before).length,1);
  const classes=distinguishable(good,catalogue);
  assert(classes.length>1);
  const tests=experiments(classes);
  const solved=resolve(classes,tests);
  assert.equal(solved.costs.length,classes.length);
  assert(solved.tree.worst>0);
  assert.equal(resolve(classes,tests,{limit:1}).open,'cut');
  assert.equal(resolve([],tests).open,'inadmissible');
  assert.throws(()=>predicts(good[0],{}));
  assert.throws(()=>fits(good,[{features:{n:1}}]));
});
test('a question cannot establish itself, even indirectly via its inverse',()=>{
  const rows=[[true,true,false,false],[false,false,true,true],[true,false,true,false],[true,false,false,true]];
  const tests=rows.map((answers,slot)=>({answers,slot,cost:1}));
  assert.equal(inferTest(tests.slice(0,3),0).open,'inseparable');
  const proof=inferTest(tests,0);
  assert.equal(proof.depth,2);
  assert.deepEqual(proof.choices,[2,3]);
  assert.equal(inferTest(tests,0,{branches:1}).open,'branches');
  assert.throws(()=>inferTest(tests,4));
});
test('even contradictory descriptions must not produce an invented discriminator',()=>{
  const catalogue=[{kind:'a',size:1},{kind:'b',size:2}];
  const rules=uniformCuts(catalogue);
  const history=[true,false].map(answer=>({features:catalogue[0],answer}));
  assert.deepEqual(fits(rules,history),[]);
  assert.equal(uniformCuts([]).length,0);
});
test('the hypothetical shares sum to the whole without double counting partners',()=>{
  assert.deepEqual([...parts(4)],[[1,1,1,1],[1,1,2],[1,3],[2,2],[4]]);
  const domain=allocations(6);
  assert.equal(new Set(domain.map(t=>JSON.stringify([t.x,t.other]))).size,domain.length);
  for(const t of domain){
    assert(t.x>0&&t.x<t.n);
    assert.equal(t.x+t.other.reduce((s,k)=>s+k,0),t.n);
    assert.equal(t.features.contestants,t.other.length+1);
  }
  assert(allocations(6,true).some(t=>t.features.exclusive));
});
