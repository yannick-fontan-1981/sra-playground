import test from 'node:test';
import assert from 'node:assert/strict';
import {classify,summarize} from '../../src/gsa/sequence-classes.mjs';

function data(yes,no){
  return [yes,no].flatMap((words,label)=>words.split(' ').map(t=>({word:[...t],label})));
}
test('count, adjacency and compression preserve different distinctions',()=>{
  const first=summarize([2,2,3,3,4]),second=summarize([2,3,3,2,4]);
  assert.deepEqual([...first.counts],[...second.counts]);
  assert.deepEqual(first.blocks,[2,3,4]);
  assert.deepEqual(second.blocks,[2,3,2,4]);
  assert.equal(first.runs,first.distinct);
  assert.notEqual(second.runs,second.distinct);
});
test('a renaming and an exchange of class buttons change only the grounding',()=>{
  const a=data('k kr rk kk brk krk krr kb bk rkb','b bb r rb rr rbr rrbb brbr');
  const b=a.map(({word,label})=>({word:word.map(t=>['k','b','r'].indexOf(t)),label:1-label}));
  assert.equal(classify(a,[...'rbkr']).best.label,0);
  assert.equal(classify(b,[2,1,0,2]).best.label,1);
  assert(!classify([...a,{word:['k'],label:1}],['k']));
});
test('a conjunction and an equivalence separate when both conditions are absent',()=>{
  const a=data('c aca bcb acba bacab','ca cb ac bc a b cac aa aba bb abc cab cc caaac');
  const proof=classify(a,[...'cba']);
  assert.equal(proof.best.op,'and');
  assert.equal(proof.best.label,1);
  assert(proof.compatible>=2);
  assert(proof.contrast);
  const guide=classify([...a,{word:[...'ab'],label:1}],[...'aca']);
  assert.equal(guide.best.label,0);
});
test('the solver can abstain on a teaching set with incompatible labels',()=>{
  assert.equal(classify(data('ab ba','ab'),['a']),undefined);
});
