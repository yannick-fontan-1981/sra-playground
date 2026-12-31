import {test} from 'node:test';
import assert from 'node:assert/strict';
import { markAt, measureMark, previewReadings, compareReadings, proposeFrame } from '../../../src/gsa/knowledge/atlas/projected-signs.mjs';
import { createLearner } from '../../../src/gsa/knowledge/atlas/learner.mjs';
import { scan } from '../../../src/gsa/factors/scene.mjs';

const flat=(d,c)=>Array.from({length:d},()=>Array(d).fill(c));
function site(d,base,hue){
  const rows=flat(d,base),mid=(d-1)>>1;
  for(const i of [0,d-1])rows[mid][i]=rows[i][mid]=hue;
  return rows;
}
test('A projection anticipates a fresh shape at a public location, independently of the assignment of roles',()=>{
  for(const d of [3,5,7])for(const hue of [11,0]){
    const test={x:0,y:0,d,hue,site:13};
    const fresh=site(d,8,hue);
    const before=markAt(test,flat(d,8));
    const check=measureMark({...test,before},fresh);
    assert.equal(check.matches,true);
    assert.equal(measureMark({...test,before:check},fresh),undefined);
    assert.equal(measureMark({...test,before},flat(d,hue)).matches,false);
    assert.equal(markAt({...test,x:1},fresh),undefined);
    const wrong=fresh.map(t=>t.slice());
    wrong[0][(d-1)>>1]=4;
    assert.equal(measureMark({...test,before},wrong).matches,false);
    assert.equal(measureMark(test,fresh),undefined);
  }
});

const mark={x:0,y:0,d:5,site:4,hue:0,before:{uniform:false}};
const state={agents:[5,2],turn:1},ok={state};
function alternative(color,value=ok,explained=true){
  const model={g:{ink:color},read:()=>value,receive:()=>({explained})};
  return {model,proof:{material:color,mark}};
}
function answer(rivals,explained=false,options={},rows=site(5,1,0),scope=false){
  return compareReadings(rivals,{rows},undefined,{g:{ink:0}},ok,{explained,scope},options);
}
test('The rival must predict the actual return uniquely without changing the public control',()=>{
  const a=alternative(2),b=alternative(3);
  assert.equal(answer([a,b]).review.status,'inconclusive');
  assert.equal(answer([a],true).review.status,'retain');
  assert.equal(answer([a],false,{ignoreEvidence:true}).review.status,'withdrawn');
  assert.equal(answer([a],false,{},flat(5,1)).review.status,'unconfirmed');
  assert.equal(answer([a],false,{},undefined,true).review.status,'out-of-scope');
  const changed=alternative(1,{state:{...state,turn:0}});
  assert.equal(answer([a,changed]).review.status,'out-of-scope');
  assert.equal(answer([a,alternative(3,null)]).review.status,'out-of-scope');
  assert.equal(answer([a,alternative(3,ok,false)]).selected,a.model);
  assert.equal(answer([a]).review.selected,2);
});
test('A second interpretation has no authority to propose a command or overdraw the common limit',()=>{
  const q={cost:{branches:1}},calls=[],s={turn:0,agents:[5]};
  const alt={g:{ink:0,reflectors:[],base:{crates:[]},w:3,h:2},state:s,candidates:[[{},{}]],
    forecast:(v,op)=>{calls.push(op);return {indices:[0],projections:[{state:v}]}}};
  const first={g:{ink:9,base:{crates:[]}},state:{crates:[]}};
  const budget={edges:2,tests:3};
  assert.equal(previewReadings(first,[alt],{d:1},budget,q,1),undefined);
  assert.equal(previewReadings(first,[alt],{d:1},{edges:1},q,2),undefined);
  assert.deepEqual(calls,[]);
  const items=previewReadings(first,[alt],{d:1},budget,q,2);
  assert.deepEqual(calls,[1]);
  assert.deepEqual([budget.edges,q.cost.branches,items[0].proof.op],[0,2,1]);
});
test('An unobservable grid or a resource cut cannot supply a registration',()=>{
  const scene=scan(flat(17,4));
  assert.equal(proposeFrame(scene,{cost:{branches:0}},{tests:1200},{},32),undefined);
  scene.objects.push({a:3,b:3});
  assert.equal(proposeFrame(scene,{cost:{branches:32}},{tests:1200},{},32),undefined);
  assert.equal(proposeFrame(scene,{cost:{branches:0}},{tests:1},{},32),undefined);
  assert.throws(()=>createLearner({ignoreEvidence:true}));
  assert.throws(()=>createLearner({testProjection:true,preferSupport:true,anyAssignment:true}));
});
