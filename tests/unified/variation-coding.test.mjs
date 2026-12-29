import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {observe,investigate,questions,variantsFor} from '../../src/gsa/factors/variations/collection.mjs';
import {execute,review,runAll} from '../../scripts/unified/variation-coding.mjs';
import {patterns} from '../../scripts/unified/variation-book.mjs';

const all=[];
for(const axis of questions)for(const [index,op]of variantsFor(axis)){
  test(axis+' '+index+' · '+op.name,()=>{
    const row=execute(axis,index);
    assert.equal(row.worlds.length,4);
    const first=row.response[0];
    const reverse=[3,2,1,0].map(k=>observe(axis,index,k).value).reverse();
    assert.equal(reverse.join(''),first);
    assert.equal(investigate(axis,index,{order:[1,3,0,2]}).identified,first);
    assert.equal(investigate(axis,index,{prices:[1,1,1,Infinity]}).possible.length,2);
    all.push(row.id);
  });
}
test('the register has one entry per executable, and changing an editorial forecast cannot change a reading',()=>{
  const first=runAll(),facts=review(first);
  assert.equal(facts.total.coded,first.length);
  assert.equal(new Set(all).size,first.length);
  const alternate=patterns();
  const changed=alternate.find(t=>t.id===first[0].id);
  changed.bits=changed.bits.split('').map(x=>1-Number(x)).join('');
  // A changed law with a stale criterion cannot be passed as reviewed.
  assert.throws(()=>review(first,alternate));
  assert.deepEqual(execute(first[0].axis,first[0].index),first[0]);
  for(const axis of questions){
    if(!variantsFor(axis).size)continue;
    const code=readFileSync('src/gsa/factors/variations/'+axis+'.mjs','utf8');
    assert(!/variation-book|variation-report|[.]bits\b|readFile|expectedSourceCriterion|docs\/unified/.test(code));
  }
  assert.throws(()=>observe(questions[0],0,0));
  assert.throws(()=>observe(questions[0],1,4));
});
test('a new label does not create independent evidence',()=>{
  assert.equal(observe('abstraction',19,1).value,0);
  assert.equal(observe('abstraction',19,2).value,1);
  assert.equal(observe('abstraction',19,3).value,1);
});
test('changing the process instead of a proposed answer can reverse a forecast',()=>{
  assert.notEqual(observe('temporality',55,2).value,observe('temporality',55,2,{context:{memory:true}}).value);
  assert.notEqual(observe('temporality',6,1).value,observe('temporality',6,1,{context:{hold:3}}).value);
  assert.notEqual(observe('conditionality',5,3).value,observe('conditionality',5,3,{context:{disturb:true}}).value);
  assert.notEqual(observe('inversion',48,2).value,observe('inversion',48,2,{context:{dependent:true}}).value);
  assert.throws(()=>observe('inversion',48,2,{context:{accessible:false}}));
});
test('fourteen banks of one hundred procedures work at every supported size',()=>{
  assert.equal(questions.length,14);
  for(const axis of questions){
    const indices=Array.from(variantsFor(axis).keys());
    assert.deepEqual(indices,Array.from({length:100},(_,i)=>i+1));
    for(const index of indices)for(let size=2;size<=8;size++)for(let input=0;input<4;input++){
      const result=observe(axis,index,input,{size});
      assert.deepEqual(JSON.parse(JSON.stringify(result)),result,axis+'/'+index);
    }
  }
});
test('invariances fail if the necessary precautions are removed',()=>{
  for(const [axis,k,i,context] of [
    ['recursion',53,3,{align:false}],['recursion',59,3,{reuseFullCost:true}],
    ['recursion',65,1,{testBoth:false}],['conditionality',7,3,{independentAccess:true}],
    ['reciprocity',19,1,{firstWall:1}]
  ])assert.notEqual(observe(axis,k,i).value,observe(axis,k,i,{context}).value);
});
