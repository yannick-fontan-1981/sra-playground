import test from 'node:test';
import assert from 'node:assert/strict';
import {batch} from '../../src/gsa/factors/material-flow.mjs';
import {applyContact} from '../../src/gsa/factors/line-contact.mjs';

test('cycles, consumption and conversion can be composed across ordered and unordered locations',()=>{
  const bin=new Map([['counter',[0,1]],['buffer',[2,3]],['void',[]]]);
  const steps=[
    {site:'counter',from:[1],to:[2]},
    {site:'buffer',from:[2],to:[5]},
    {site:'counter',from:[0],to:[8]},
    {site:'void',to:[6]}
  ];
  const run=list=>batch(list,k=>bin.get(k),k=>k==='void'?1:2,k=>k==='counter');
  assert.deepEqual(run(steps),new Map([['counter',[2,8]],['buffer',[3,5]],['void',[6]]]));
  assert.equal(run(steps.toReversed()),undefined);
  assert.equal(run([...steps,{site:'void',from:[6]}]),undefined);
  assert.equal(run([...steps,{site:'buffer',to:[9]}]),undefined);
  assert.equal(run([...steps,{site:'outside'}]),undefined);
  assert.deepEqual(bin,new Map([['counter',[0,1]],['buffer',[2,3]],['void',[]]]));
});
test('at most one debit per source item, tested against exhaustive assignments, including collisions',()=>{
  const lists=[[],[0],[1],[0,0],[0,1],[1,0],[1,1]];
  const possible=(s,t)=>!t.length||s.some((v,i)=>v===t[0]&&possible(s.toSpliced(i,1),t.slice(1)));
  for(const stock of lists)for(const from of lists)for(const to of lists)for(const cap of [0,1,2,3]){
    const ok=possible(stock,from)&&stock.length-from.length+to.length<=cap;
    const changed=batch([{site:0,to},{site:0,from}],()=>stock,()=>cap);
    assert.equal(!!changed,ok);
    if(ok)assert.deepEqual(changed.get(0).concat(from).sort(),stock.concat(to).sort());
  }
});
test('released locations admit a transformed arrival, a third party blocks it',()=>{
  const before=new Map([[0,[2,7]],[1,[3,8]],[2,[5,9]]]);
  const move=(end,victim=1)=>applyContact(before,{paint:{k:end,ink:6}},{origin:0,victim,end});
  for(const end of [0,1,3])assert.deepEqual([...move(end)],[[2,[5,9]],[end,[6,7]]]);
  assert.equal(move(2),undefined);assert.equal(move(0,0),undefined);
  assert.equal(move(3,3),undefined);assert.equal(before.size,3);
});
