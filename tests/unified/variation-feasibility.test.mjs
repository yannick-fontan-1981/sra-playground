import test from 'node:test';
import assert from 'node:assert/strict';
import {linkedExperiment,measureCorrespondence} from '../../src/gsa/factors/linked-experiments.mjs';
import {demonstrate} from '../../src/gsa/factors/variation-links.mjs';
import {loadTransmission,roles} from '../../scripts/unified/variation-selection.mjs';
import {requirements,specimen} from '../../scripts/unified/variation-feasibility.mjs';

const prepare=(role='MP',negative=false)=>{
  const spec={source:'0001',target:'0110',negative,role};
  const proof=demonstrate(spec);
  const trial=specimen({...spec,left:proof.left,right:proof.right});
  return {proof,trial};
};

test('each kind of transmission requires its own identity check and two reachable branches',()=>{
  const transmission=loadTransmission();
  assert.equal(Object.keys(requirements(transmission)).length,32);
  transmission.types.untested={};
  assert.throws(()=>requirements(transmission));
});

test('a blocked continuation is not a negative observation and forbids asserting mediation',()=>{
  const {trial,proof}=prepare();
  assert.equal(linkedExperiment(proof).status,'open');
  trial.arms[0].primary={access:false};
  assert.deepEqual(linkedExperiment(proof,trial),{status:'blocked',stage:'primary',arm:0});
  trial.arms[0].primary.observed=0;
  assert.equal(linkedExperiment(proof,trial).status,'conflict');
  trial.arms[0].primary={access:true,observed:0};
  assert.equal(linkedExperiment(proof,trial).status,'open');
  trial.arms[0].primary={access:true,input:1,observed:0};
  assert.equal(linkedExperiment(proof,trial).status,'incompatible');
});

test('the two controls are independently necessary even after a matched primary contrast',()=>{
  for(const role of roles)for(const negative of [false,true]){
    const {proof,trial}=prepare(role,negative);
    assert.equal(linkedExperiment(proof,trial).status,'consistent');
    for(const key of ['shared','held']){
      assert.equal(linkedExperiment(proof,{...trial,[key]:false}).status,'incompatible');
      assert.equal(linkedExperiment(proof,{...trial,[key]:undefined}).status,'open');
    }
    for(const [i,arm] of trial.arms.entries())for(const stage of ['source','primary','fixed','boundary']){
      const saved=arm[stage];
      arm[stage]=null;
      assert.deepEqual(linkedExperiment(proof,trial),{status:'open',stage,arm:i});
      arm[stage]={...saved,observed:1-saved.observed};
      const verdict=linkedExperiment(proof,trial);
      assert.equal(verdict.status,'refuted');
      assert.equal(verdict.expected,saved.observed);
      assert.equal(verdict.stage,stage);
      assert.equal(verdict.arm,i);
      arm[stage]=saved;
    }
  }
});

test('non-binary readings, unrecognized arms and invalid forecasts are refused',()=>{
  const {trial,proof}=prepare();
  assert.throws(()=>linkedExperiment(null,trial));
  assert.throws(()=>linkedExperiment(proof,{shared:'yes'}));
  assert.throws(()=>linkedExperiment(proof,{arms:[{},{},{}]}));
  for(const bad of [{access:0},{input:-1},{observed:false},{input:4},{observed:2}]){
    trial.arms[0].source=bad;
    assert.throws(()=>linkedExperiment(proof,trial));
  }
});

test('the receiving domain is measured separately and cannot be inferred from a criterion alone',()=>{
  const pair=(local,world)=>({local,world});
  const status=pairs=>measureCorrespondence(pairs).status;
  assert.equal(status([]),'open');
  assert.equal(status([pair(null,1),pair(0,0),pair(1,null)]),'open');
  assert.equal(status([pair(0,0),pair(0,0)]),'open');
  assert.equal(status([pair(0,1),pair(1,1)]),'constant');
  assert.equal(status([pair(1,0),pair(0,1)]),'opposite');
  assert.equal(status([pair(1,1),pair(0,0)]),'aligned');
  assert.equal(status([pair(0,0),pair(0,1),pair(1,1)]),'ambiguous');
  assert.throws(()=>measureCorrespondence([pair(-1,1)]));
});
