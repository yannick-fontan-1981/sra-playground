import assert from 'node:assert/strict';
import {revise,removeEach,compareTest,inferScope} from './control.mjs';
const contract={goal:'pair',premises:{binding:true,address:true,orientation:true},claims:[
  {id:'pose',needs:['binding','orientation'],tested:true,witness:true},
  {id:'pair',needs:['binding','address'],tested:true,witness:false}]};
const mixed=revise(contract);
assert.deepEqual([mixed.global,mixed.selective,mixed.retract],[[],['pose'],['pair']]);
const cut=removeEach(contract);
assert.deepEqual(cut.binding.suspend,['pose','pair']);
assert.deepEqual(cut.orientation.retract,['pair']);
assert.deepEqual(cut.address.selective,['pose']);
assert.deepEqual(revise(contract),mixed);
const q={session:'s',epoch:'v',subject:'x',view:'a',command:'c',goal:'m',property:'z',conditions:'u',
  cost:2,remaining:2,purpose:'information',alternatives:2};
const r={...q,source:'witness',verified:true,value:false,goal:'k'};
const choose=(t,rows)=>compareTest(t,rows).decision;
assert.equal(choose(q,[r]),'avoid');
assert.equal(choose({...q,purpose:'execution'},[r]),'keep');
for(const key of ['session','epoch','subject','view','command','property','conditions']){
  assert.equal(choose({...q,[key]:'new'},[r]),'keep');
  assert.equal(choose({...q,[key]:null},[r]),'abstain');
}
for(const mutation of [{remaining:1},{purpose:null},{alternatives:1}])
  assert.equal(choose({...q,...mutation},[r]),'abstain');
assert.equal(choose(q,[r,{...r,value:true,source:'other'}]),'abstain');
assert.equal(choose(q,[{...r,verified:false}]),'abstain');
assert.equal(choose(q,[]),'keep');
assert.equal(choose(q,[r]),'avoid');
assert.equal(inferScope([]),null);
const training=[true,false].map((effect,i)=>({context:{a:effect,b:true},effect,source:String(i)}));
assert.equal(inferScope(training).key,'a');
assert.equal(inferScope(training.slice(1)),null);
assert.equal(inferScope(training.map(p=>({...p,context:{...p.context,b:p.effect}}))),null);
console.log('IV-05 · global, selective, missing, shared, conflicting, other goal, scoped proposal OK');
