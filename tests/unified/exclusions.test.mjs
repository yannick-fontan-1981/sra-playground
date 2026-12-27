import assert from 'node:assert/strict';
import test from 'node:test';
import {avoidUse,editTrial} from '../../src/gsa/factors/exclusions.mjs';
import {passageTests} from '../../src/gsa/factors/transport.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const model=(edges,start=0,goal=3)=>({
  initial:start,occupies:s=>[s],key:x=>x,accept:s=>s===goal,
  successors:s=>(edges[s]??[]).map(to=>({command:to,state:to}))
});
const forbid=(...members)=>[{role:'passage',members}];
test('withdraw a whole family from the reference, not just the initial step',()=>{
  const a=model([[1,2],[3],[3]]);
  let [v]=avoidUse(a,[1,3],forbid(1));
  assert.equal(v.status,'avoidable');assert.deepEqual(v.witness,[2,3]);
  [v]=avoidUse(a,[1,3],forbid(1,2));
  assert.equal(v.status,'required in model');
  [v]=avoidUse(a,[1,3],forbid(0));
  assert.equal(v.status,'undetermined');
  assert.deepEqual(avoidUse(a,[1],forbid(2)),[]);
  assert.deepEqual(avoidUse(a,[2,1,3],forbid(1)),[]);
});
test('an over-budget detour refutes necessity, truncation does not establish it',()=>{
  const a=model([[1,2],[3],[4],[],[3]]);
  const [x]=avoidUse(a,[1,3],forbid(1),{remaining:2});
  assert.equal(x.status,'avoidable');assert.equal(x.within,false);assert.equal(x.different,1);
  assert.deepEqual(x.witness,[2,4,3]);
  const [y]=avoidUse(a,[1,3],forbid(1),{remaining:2,limit:1});
  assert.equal(y.status,'undetermined');assert.equal(y.cause,'search limit');
  assert.deepEqual(avoidUse(a,[1,3],forbid(2),{remaining:1}),[]);
});
test('ambiguous commands cannot certify either a reference or an exhaustive failure',()=>{
  const a=model([[1,2,2],[3],[3]]);
  assert.deepEqual(avoidUse(a,[2,3],forbid(1)),[]);
  assert.equal(avoidUse(a,[1,3],forbid(1))[0].status,'undetermined');
});
test('the same argument works for a program with a consumable resource and two distinct users',()=>{
  const ask={initial:{material:true,delivered:false},key:JSON.stringify,accept:s=>s.delivered,
    successors:s=>s.material?[
      {command:'borrow',state:{material:false,delivered:true},uses:['loan']},
      {command:'produce',state:{material:false,delivered:false},uses:['factory']}
    ]:[{command:'dispatch',state:{material:false,delivered:true},uses:['shipping']}]};
  const [v]=avoidUse(ask,['borrow'],forbid('loan'));
  assert.deepEqual(v.witness,['produce','dispatch']);
  assert.equal(avoidUse(ask,['borrow'],forbid('loan','shipping'))[0].status,'required in model');
});
test('forbidden entry and redirected exit, repeated location under a different duty',()=>{
  const options=[0,1,2,3,4].map(to=>({edge:s=>[[1,3],[],[0],[],[0]][s.at]?.includes(to)?{to}:null}));
  const a={initial:{at:0,initial:true,flags:0n},goal:{holds:s=>s.at===3},
    laws:new Map([[1,{effects:[{set:1n,redirect:2}]}],[3,{require:1n}]]),
    options,path:[1,0,3],remaining:5,classes:forbid(1).concat(forbid(2))};
  const v=passageTests(a);
  assert.deepEqual(v.map(t=>t.status),['required in model','required in model']);
  assert.deepEqual(v.map(t=>t.first),[1,1]);
  a.laws.get(3).require=0n;
  assert.deepEqual(passageTests(a).map(t=>t.witness),[[3],[3]]);
});
test('a changed precondition does not inherit the final effect of the reference',()=>{
  const relation={initial:0,advance:(n,cmd)=>cmd==='use'?(n?0:undefined):n+1,observe:n=>({stock:n,unknown:null})};
  const v=editTrial(relation,['add','use'],[{name:'omit',actions:['use']},{name:'skip',actions:[]}]);
  assert.equal(v.trials[0].stopped,1);
  assert.deepEqual(v.trials[0].changes,{stock:'unknown',unknown:'unknown'});
  assert.deepEqual(v.trials[1].changes,{stock:'same',unknown:'unknown'});
});
test('withdrawal restores the preceding policy exactly',()=>{
  assert(configuration('factoredexclusions').exclusions);
  assert.deepEqual(configuration('factoredexclusionswithoutpathexclusions'),configuration('factoredcontracts'));
});
