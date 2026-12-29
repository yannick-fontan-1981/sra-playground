import test from 'node:test';
import assert from 'node:assert/strict';
import {Reasoner,configuration} from '../../src/gsa/factors/agent.mjs';

test('the agent re-enters another episode with or without the experimental probes',()=>{
  for(const extra of [{},{inferences:true},{inferences:true,contactExperiments:true},
    {inferences:true,contactExperiments:true,deferredQuestions:true}]){
    const p=new Reasoner([],extra);
    p.boundary();
    const before=p.world;
    p.boundary();
    assert.notEqual(p.world,before);
    assert.equal(!!p.stats.questionOrder,!!extra.deferredQuestions);
    if(extra.contactExperiments)assert.equal(p.stats.contactExperiments,p.inferences.contactExperiments.counts);
  }
  assert.equal(configuration('factoreddeferredquestions').deferredQuestions,true);
  assert.equal(configuration('factoredcontactexperiments').deferredQuestions,false);
});
