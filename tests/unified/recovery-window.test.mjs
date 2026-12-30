import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RecoveryWindow,counts} from '../../src/gsa/factors/recovery-window.mjs';

const seek={relation:'response'},move=n=>({relation:'approach',route:new Array(n)});
const c={d:1},d={d:2},e={d:3};
function step(w,a,b,{want=c,proposal=want,actual=proposal,plan=seek,credit=false,match=null}={}){
  const permission=w.request(a,plan,want,[plan]);
  const proof=w.propose(plan,proposal);
  w.observe(a,plan,actual,b,[{id:1,relation:plan.relation}],[{id:1,matched:match}],credit);
  return {permission,proof};
}
test('early release needs a real return, grants no duplicate credit, and clears on a successful episode',()=>{
  const w=new RecoveryWindow(counts(),true);
  assert.equal(step(w,'a','b').permission,false);
  assert.equal(step(w,'b','a').permission,false);
  const {permission,proof}=step(w,'a','c',{proposal:d});
  assert.ok(permission&&proof.returned&&proof.changed&&!proof.released);
  assert.equal(step(w,'c','d',{credit:true}).permission,true);
  assert.equal(step(w,'a','b').permission,false);
  assert.equal(w.counts.credits,1);
  assert.equal(w.counts.afterChange,1);
  assert.equal(w.counts.episodes,2);
  assert.equal(w.counts.executed,1);
});
test('a protected plan stays protected and shortening the route must also be confirmed',()=>{
  const w=new RecoveryWindow(counts());
  step(w,'a','b');step(w,'b','a');
  assert.equal(step(w,'a','b').permission,false);
  const {permission,proof}=step(w,'b','c',{proposal:d,actual:e});
  assert.ok(permission&&proof.released);
  assert.equal(w.counts.interrupted,1);
  assert.equal(w.counts.executed,0);
  assert.equal(step(w,'c','d',{plan:move(4)}).permission,false);
  assert.equal(step(w,'d','e',{plan:move(3),match:false}).permission,false);
  assert.equal(w.active,true);
  step(w,'e','f',{plan:move(2),match:true});
  assert.equal(w.counts.progress,1);
  assert.equal(step(w,'f','g').permission,false);
  assert.equal(w.counts.checked,w.counts.decisions);
});
test('a deliberate restore closes permission but preserves earlier trials',()=>{
  const w=new RecoveryWindow(counts(),true);
  step(w,'a','b');step(w,'b','a');step(w,'a','b');
  assert.equal(w.active,true);w.restore();
  assert.equal(step(w,'a','b').permission,false);
  assert.equal(w.counts.restored,1);
  assert.equal(w.review.age,4);
  assert.throws(()=>{w.request('b',seek,c);w.observe('c',seek,c,'d',[],[],false)},/mismatch/);
});
