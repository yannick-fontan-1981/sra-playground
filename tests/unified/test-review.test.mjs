import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alternatives,reassess} from '../../scripts/unified/reassign-readings.mjs';
import {capacity,check,requests,count} from '../../scripts/unified/test-review.mjs';
import {signature,bench} from '../../scripts/unified/interventions.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

test('an absent donor is not the same as a matched empty response',()=>{
  const sample=(kind,i,n)=>({record:{kind},i,sides:[{measured:[]},{measured:[n]}]});
  const x=sample('move.move',1,3),other=sample('move.move',2,4);
  const all=[x,other,sample('move.press',3,7)];
  assert.deepEqual(alternatives(x,x.sides[1],all,true),[[4]]);
  assert.deepEqual(alternatives(x,x.sides[0],all,false),[[],[4]]);
  assert.deepEqual(alternatives(x,x.sides[1],[x],false),[]);
  const tasks=[{code:'one',sign:1,options:[true,false],original:true,mass:.5},
    {code:'one',sign:-1,options:[],original:true,mass:.5}];
  const p={seed:1,permutations:32},q=reassess(tasks,p);
  assert.deepEqual(q,reassess(tasks,p));assert.equal(q.mass,1);
  assert.equal(q.paired,.5);assert.equal(q.sensitive,.5);assert.equal(q.real,.5);
  assert.equal(q.reassigned.min,0);assert.equal(q.reassigned.max,.5);
});
test('both starting choices are charged separately, including possible harms',()=>{
  const row={i:4,required:true,sign:-1,prior:[1,-1].map(first=>({mass:.5,first,choices:{mean:true}}))};
  const a=requests({answers:[row]}).get(4);
  assert.deepEqual(a.map(t=>[t.starting,t.projected]),[[false,true],[true,false]]);
  assert(!capacity(11,5,9,2));assert(capacity(11,5,10,2));
  const z=count(a.map(t=>({...t,comparable:true,credit:t.projected,extra:2})));
  assert.equal(z.gains,.5);assert.equal(z.harms,.5);assert.equal(z.net,0);assert.equal(z.extra,2);
});
function setup({undo=true,wrong=false,first=0,max=5,initial=false}={}){
  const state=n=>({frame:[[n]],frames:[[[n]]],level:1,levelsCompleted:n===3?1:0,
    availableActionIds:[1,2],canUndo:undo,state:n===3?'WIN':'NOT_FINISHED'});
  const cmd=action=>({action,after:signature(state(action)),film:digest(state(action).frames)});
  const row={opening:signature(state(0)),steps:[cmd(1),cmd(2)]};
  const task={level:1,i:0,base:row.opening,original:{sequence:[0,1]},
    trials:[{at:1,won:false,history:[cmd(2)],sequence:[1,0]}]};
  let now=0;const sent=[];
  const h={async send({type,actionId}){
    sent.push(actionId??type);
    if(type==='load')now=0;
    else if(type!=='action')now=wrong?9:0;
    else now=now===1&&actionId===2?3:actionId;
    return state(now);
  }};
  const q={i:0,initial,starting:initial,projected:!initial,mass:1};
  return {sent,go:()=>check(bench(h,row),row,state(0),task,q,first,max)};
}
test('a discarded move and actual undo are paid before the opposite program',async()=>{
  const x=setup(),{outcome}=await x.go();
  assert.equal(outcome.credit,true);assert.equal(outcome.extra,2);assert.equal(outcome.reason,'verified');
  assert.deepEqual(x.sent,[2,'undo',1,2,'load']);
  const y=setup({initial:true,undo:false});assert.equal((await y.go()).outcome.credit,false);
  assert.equal(y.sent[1],'reset');
});
test('a lab prefix cannot rescue an unavailable or mismatched return',async()=>{
  const x=setup({wrong:true,initial:true}),q=await x.go();
  assert(!q.outcome.comparable);assert(!q.outcome.credit);assert.equal(q.outcome.extra,2);
  const y=setup({max:3});assert.equal((await y.go()).outcome.reason,'budget');assert.deepEqual(y.sent,[]);
  const z=setup({first:-1,undo:false,max:8,initial:true}),r=await z.go();
  assert.equal(r.outcome.reason,'unavailable');assert.equal(r.outcome.credit,true);
  assert.deepEqual(z.sent,[1,'load']);assert.equal(r.outcome.extra,0);
});
