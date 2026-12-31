import {test} from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {preferTransfer,transferEffect} from '../../../src/gsa/knowledge/atlas/role-reception.mjs';
import {anticipateConversion,checkConversion} from '../../../src/gsa/knowledge/atlas/projected-signs.mjs';

const book=compileAtlas();
const settings={testProjection:true,studyReception:true,traceConversion:true};
const allowance=()=>({edges:40,tests:90});
const state=(a,b)=>({agents:[3],turn:0,mirrors:[2],crates:a,bridges:b,threats:[]});
function rival(from,ink,role,cmd=5){
  const to=1-from;
  const a=state([from],[]),b=state([to],[]),c=state([],[to]);
  const g={ink,cells:[0,1].map(i=>({x:i*3,y:0,lines:[0,0,0]}))};
  return {g,state:a,candidates:[[{},{}]],forecast:(s,op)=>{
    const effects=op===cmd?{loose:[b],installed:[c],both:[b,c],unsafe:[{...c,turn:1}]}[role]:[a];
    return {indices:effects.map((_,i)=>i),projections:effects.map(state=>({state}))};
  }};
}
function study(a='loose',b='installed',cmd=5){
  const primary=rival(0,14,a,cmd),second=rival(1,11,b,cmd);
  primary.surface={distinction:{candidates:[primary,second].map((m,from)=>({
    material:m.g.ink,stable:true,tests:[{from,to:1-from,i:2}]}))}};
  return {primary,alternatives:[second]};
}

test('Reciprocal transitions discriminate a provisional carrier across operation labels and menu order',()=>{
  for(const d of [1,2,3,4,5])for(const menu of [[1,2,3,4,5,6],[6,5,4,3,2,1]]){
    const a=study('loose','installed',d);
    const q=account(book),budget=allowance();
    const chosen=preferTransfer(a,menu,q,budget,32,settings);
    const direct=preferTransfer(study('loose','installed',d),menu,directAccount({limit:32}),allowance(),32,settings);
    assert.deepEqual(chosen.proof,direct.proof);
    assert.equal(chosen.primary,a.alternatives[0]);
    assert.equal(chosen.alternatives[0],a.primary);
    assert.deepEqual(chosen.proof.choices.map(r=>r.floor),['gap','ground']);
    assert.equal(chosen.proof.candidates[0].command,d);
    assert.equal(chosen.proof.switched,true);
    assert(q.cost.branches<=32&&budget.edges<40&&budget.tests<90);
    assert.deepEqual(chosen.primary.state.crates,[1]);
  }
});
test('Support prior is conditional and independent of authority to change the reading',()=>{
  const run=(s,v={},q=account(book),menu=[5],b=allowance())=>preferTransfer(s,menu,q,b,32,v);
  assert.equal(run(study('installed','loose')).proof.selected,0);
  for(const [a,b]of [['loose','loose'],['installed','installed']])
    assert.equal(run(study(a,b)).proof.selected,-1);
  const measured=run(study(),{observeOrigins:true});
  assert.equal(measured.proof.selected,1);
  assert.equal(measured.proof.switched,false);
  assert.equal(run(study(),{noMaterialPremise:true}).proof.selected,-1);
  assert.equal(run(study(),{},account(book,{withdraw:['reasoning.deduction.contrapose']})),undefined);
  for(const r of ['both','unsafe'])assert.equal(run(study('loose',r)),undefined);
  assert.equal(run(study(),{},account(book),[1,2,3,4]),undefined);
  const b={edges:1,tests:2};
  assert.equal(run(study(),{},account(book),[5],b),undefined);
  assert.deepEqual(b,{edges:0,tests:0});
  const h=study();
  h.primary.surface.distinction.candidates[1].tests[0].i=4;
  assert.equal(run(h),undefined);
  assert.equal(transferEffect(state([0],[]),[state([], [3])],0,3),undefined);
  assert.throws(()=>createLearner({studyReception:true}));
  assert.throws(()=>createLearner({traceConversion:true}));
  assert.throws(()=>createLearner({...settings,preferSupport:true}));
});
function drawing(a,b){
  function mark(v){return v===null?[[3,3,3],[3,3,3],[3,3,3]]:[[7,v,7],[v,7,v],[7,v,7]];}
  return mark(a).map((r,i)=>[...r,...mark(b)[i]]);
}
test('Converting a marked location requires all projections and both observed changes',()=>{
  const {primary,alternatives:[m]}=study();
  const next=state([],[0]);
  const before=drawing(14,11);
  const witness=anticipateConversion(primary,m,[next],allowance(),before);
  assert(witness);
  assert.equal(checkConversion(witness,drawing(11,null)).matches,true);
  for(const pair of [[14,null],[null,null],[11,11],[14,11]])
    assert.equal(checkConversion(witness,drawing(...pair)).matches,false);
  assert.equal(checkConversion(witness,undefined),undefined);
  assert.equal(anticipateConversion(primary,m,[next,m.state],allowance(),before),undefined);
  assert.equal(anticipateConversion(primary,m,[next],allowance(),drawing(11,14)),undefined);
  assert.equal(anticipateConversion(primary,m,[next],{tests:2},before),undefined);
});
