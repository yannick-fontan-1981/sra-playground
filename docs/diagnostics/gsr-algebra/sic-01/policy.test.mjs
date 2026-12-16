import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decide,laboratory,observe} from './policy.mjs';

function view(cell,ink=5,boxes=[]){
  const active={cell,ink};
  return {active,actors:[active],goals:['2,0'],boxes,walk:new Set(['0,0','1,0','2,0','3,0'])};
}
const ids=['ACTION1','ACTION2'];
function train(ink,commands){
  const lab=laboratory();
  let before=view('0,0',ink);
  for(const [i,target] of ['1,0','0,0'].entries()){
    const d=decide(before,commands,lab);
    assert.equal(d.id,commands[i]);
    const after=view(target,ink);
    observe(lab,d,before,after,'obs'+i);
    before=after;
  }
  return lab;
}
test('the measured command determines the first step under permutation',()=>{
  for(const [ink,commands] of [[5,ids],[3,ids.toReversed()]]){
    const lab=train(ink,commands);
    const d=decide(view('0,0',ink),ids,lab);
    assert.equal(d.id,commands[0]);
    assert.equal(d.to,'1,0');
    assert.ok(d.evidence.includes('obs0'));
  }
});
test('unknown identity gives no evidence',()=>{
  const lab=laboratory(),a=view('0,0');
  const d=decide(a,ids,lab);
  assert.equal(observe(lab,d,a,view('1,0',8),'ambiguous'),null);
  assert.equal(lab.samples.size,0);
});
test('a failed push rejects that local prediction without discarding measured free steps',()=>{
  const lab=train(5,ids),b=view('0,0',5,['1,0']);
  const d=decide(b,ids,lab);
  assert.equal(d.push,'2,0');
  assert.equal(observe(lab,d,b,b,'contact'),false);
  assert.equal(decide(b,ids,lab),undefined);
  assert.equal(lab.samples.size,2);
  assert.equal(decide(view('1,0'),ids,lab).to,'2,0');
});
