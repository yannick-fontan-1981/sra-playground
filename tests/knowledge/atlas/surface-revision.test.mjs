import assert from 'node:assert/strict';
import test from 'node:test';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { account } from '../../../src/gsa/knowledge/atlas/consult.mjs';
import { directAccount } from '../../../src/gsa/knowledge/atlas/direct.mjs';
import { residuals, inferBindings } from '../../../src/gsa/knowledge/atlas/surface-revision.mjs';
import { remainingSupply } from '../../../src/gsa/knowledge/atlas/project-revision.mjs';
const atlas=compileAtlas();
const sample={outside:[[4,4,4,1],[4,4,2,4]],stem:[[9,9],[9,9]],core:[[2],[2]]};

test('The observed disagreements can motivate comparing inferred values within each unit',()=>{
  const run=(q,settings={},rows=sample)=>{
    const a=inferBindings(rows,new Set([9]),q,settings,32);
    return [a.regular,a.vary()];
  };
  const expected=[[{axis:'core',token:2}],[{axis:'outside',token:4}]];
  assert.deepEqual(run(account(atlas)),expected);
  assert.deepEqual(run(directAccount({limit:32})),expected);
  assert.deepEqual(run(account(atlas),{strictBinding:true}),[expected[0],[]]);
  assert.deepEqual(run(account(atlas,{withdraw:['reasoning.induction.mode']})),[expected[0],[]]);
  for(const outside of [[[4,4,1,1],[4,4,2,4]],[[4,4,1,4],[2,4,2,2]]])
    assert.deepEqual(run(account(atlas),{},{...sample,outside}),[expected[0],[]]);
  assert.deepEqual(run(account(atlas),{enumerateBindings:true})[1].map(x=>x.token),[4,1,2]);
});
test('A moving object, a predicted arrival or an unstable mark is insufficient',()=>{
  const mark={code:2,flat:false,source:[17,43]};
  const g={cells:[mark,mark],sites:[],gates:[],conditions:[]};
  const state={agents:[0],mirrors:[],threats:[],bridges:[],crates:[]};
  const f={indices:[0],projections:[{state}]},r={state:{...state,crates:[1]},map:{cells:[mark,mark]}};
  assert.deepEqual(residuals({g},state,f,r),[{kind:'crates',site:1}]);
  assert.deepEqual(residuals({g},r.state,f,r),[]);
  assert.deepEqual(residuals({g},state,{...f,projections:[r]},r),[]);
  assert.deepEqual(residuals({g},state,f,{...r,map:{cells:[mark,{...mark,code:1}]}}),[]);
  assert.deepEqual(residuals({g:{...g,sites:[1]}},state,f,r),[]);
});
test('A distant source is not an obligation if a local surplus suffices',()=>{
  const g={count:9,w:9,h:1,wall:[],water:[],step:[[],[],[],
    Array.from({length:9},(_,i)=>i-1),Array.from({length:9},(_,i)=>i===8?-1:i+1)]};
  const task={line:[2,3,4],p:1,exit:[-1,-1,-1,0,1,2,3,4,5],c:{plates:[7]}};
  const order=remainingSupply(g,task,()=>1);
  const test=crates=>({agents:[5],crates});
  assert.equal(order.profile(test([0,3,6])).deficit,1);
  assert.equal(order.profile(test([0,3,6,8])).deficit,0);
  assert.equal(order.profile(test([2,3,4])).missing,0);
  assert.equal(order.profile(test([2,3,4])).near,2);
  assert.equal(order.rank(test([1,4,8])),1);
  assert.notEqual(order.signature(test([0,3,6])),order.signature(test([0,2,6])));
});
