import test from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {
  adoptCondition,consolidate,discriminate,features,inferCondition,permits,reclassify
} from '../../src/gsa/knowledge/atlas/condition-induction.mjs';

const atlas=compileAtlas();
const row=(x,label,k='compact')=>({label,inputs:Object.fromEntries(features.map(name=>[name,name===k?x:2]))});
const train=[row(0,0),row(2,1),row(1,1),row(0,0)];
const check=[row(1,1),row(0,0)];
test('A change can be delayed background activity and a silence can be saturation',()=>{
  const pairs=[
    {pass:[2,1,0],idle:[1,1,0]},
    {pass:[1,1,0],idle:[1,0,0]},
    {pass:[1,1,0],idle:[1,1,0]},
    {pass:[0,0,0],idle:[0,0,0]}
  ];
  const expected=['idle','pass','unmeasured','refuted'];
  for(const q of [account(atlas),undefined]){
    const outcomes=discriminate(pairs,[1,1,0],q);
    assert.deepEqual(outcomes,expected);
    const history=[{at:2,inputs:row(1).inputs,outcomes}];
    const label=live=>reclassify(history,live)[0].label;
    assert.equal(label([0,1,2]),null);
    assert.equal(label([0,2]),null);
    assert.equal(label([0]),0);
    assert.equal(label([1]),1);
    assert.equal(label([]),null);
    assert.deepEqual(history[0].outcomes,expected);
  }
  const q=account(atlas,{withdraw:['reasoning.revision.disprove']});
  assert.equal(discriminate(pairs,[1,1,0],q),undefined);
});

test('Only a unique boundary confirmed on both sides can cross episodes',()=>{
  const q=account(atlas);
  const result=consolidate(train,check,q);
  assert.deepEqual(result,consolidate(train,check));
  assert.equal(q.cost.branches,2*features.length);
  assert.deepEqual(result.memory,{feature:'compact',limit:1,sign:1,scope:'paired-public-change'});
  assert(Object.isFrozen(result.memory));
  assert.equal(permits(result.memory,row(3).inputs),true);
  assert.equal(permits(result.memory,row(0).inputs),false);
  assert.equal(permits(result.memory,{own:1}),undefined);
  assert.equal(consolidate(train,[check[0]]).memory,undefined);
  assert.equal(consolidate(train,[...check,row(3,0)]).reason,'contradiction');
  assert.equal(inferCondition([row(0,0),row(2,1)]).reason,'missing-boundary');
  assert.equal(inferCondition([row(0,0),row(0,1)]).reason,'counterexample');
  assert.equal(inferCondition(train.map(t=>({...t,inputs:{...t.inputs,own:t.inputs.compact}}))).reason,
    'more-than-one-role');
  assert.equal(inferCondition([row(0,null),row(1,1)]).reason,'no-contrast');
  assert.equal(inferCondition(train,account(atlas,{withdraw:['reasoning.induction.threshold']})).reason,
    'unavailable');
  assert.throws(()=>adoptCondition({...result.memory,route:[]}));
});

test('No priority to a role, direction or threshold',()=>{
  for(const k of features)for(const cut of [1,2,3])for(const reversed of [true,false]){
    const input=[0,1,2,3,4].map(x=>row(x,Number((x<cut)===reversed),k));
    const q=account(atlas);
    const a=inferCondition(input,q);
    assert.deepEqual(a,inferCondition(input));
    assert.equal(a.relation.feature,k);
    for(const s of input)assert.equal(permits(a.relation,s.inputs),!!s.label);
  }
});
