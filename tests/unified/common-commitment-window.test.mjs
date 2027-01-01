import test from 'node:test';
import assert from 'node:assert/strict';
import {openingWindow,responsibility} from '../../src/gsa/knowledge/common/commitment-window.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/motion-disclosures-verdict.mjs';
function decide(p,m='guarded'){return responsibility(openingWindow(p),m)}
function project(basis,dates=[2],exposure=1){
  return {basis,steps:[1,2,3],info:dates.map(n=>({in:n})),exposure};
}
test('a contrast is not a sufficient reason to give up an inquiry',()=>{
  const both=project([{contact:3},{contact:2}]);
  assert.equal(decide(both).reason,'inquiry');
  assert.equal(decide(both).defer,false);
  assert.equal(decide(both,'cautious').defer,true);
  assert.equal(decide(project([{contact:2},{}])).defer,true);
  assert.equal(decide(project([{contact:4}])).reason,'contingent');
  assert.equal(decide(project([{contact:3},{}]),'permissive').defer,false);
});
test('a date must be in the projection and signal exposure',()=>{
  assert.equal(decide().defer,false);
  assert.equal(decide(project([{}],[1],0)).defer,false);
  assert.equal(decide(project([{}],[0,4,0.5])).defer,false);
  assert.equal(decide(project([],[])).reason,'undated');
  assert.equal(decide(project([])).defer,false);
  assert.throws(()=>decide(project([{}],[],-1)));
  assert.throws(()=>decide(project([{}]),'other'));
});
test('the aperture receives dates and counts, never proposals or names',()=>{
  const p=project([{id:'private',contact:2,sites:[19]}]);
  Object.defineProperty(p,'command',{get(){throw Error()}});
  p.steps.fill({d:9});p.info[0].site=9;
  assert.deepEqual(openingWindow(p),{present:true,horizon:3,exposure:1,readings:[2],obligations:[2]});
  p.steps.fill(4);p.info[0].site=52;
  assert.equal(decide(p).reason,'inquiry');
});
test('development expectations are fixed before new action sequences',()=>{
  const {items}=read(asset);
  assert.equal(items.length,40);
  const p=items.map(t=>t.result.events[0].proof).map(t=>t.command?t.project:undefined);
  assert.deepEqual(['guarded','cautious','permissive'].map(m=>p.filter(u=>decide(u,m).defer).length),[7,10,0]);
  assert.equal(p.filter(u=>!u).length,23);
});
