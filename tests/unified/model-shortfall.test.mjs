import assert from 'node:assert/strict';
import {test} from 'node:test';
import {attachedShortfall,reasonToTest} from '../../src/gsa/knowledge/atlas/project-evidence.mjs';
import {publicPolicy} from '../../src/gsa/factors/model-advisor.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

function sample(){
  const shortage={from:18,to:3,required:5,available:2,premise:'one unit per gap'};
  const support={from:18,consumers:[15,8],alternatives:[2],shortage};
  const open=[{i:2,from:false,sites:[8,15],receivers:[]}];
  const plan={intent:'expose',priority:[2],support,conditions:[2],
    readout:[{index:2,sites:[8,15],from:false,to:true}]};
  return {plan,open,goal:{missing:[3]},shortage};
}
test('An additional explanation of how to reach a measurement preserves its reason',()=>{
  const {plan,goal,open,shortage}=sample();
  assert.deepEqual(attachedShortfall(plan.support,open[0]),shortage);
  const flat=reasonToTest({...plan,support:shortage},goal,open);
  assert.equal(reasonToTest(plan,goal,open),undefined);
  assert.deepEqual(reasonToTest(plan,goal,open,true),flat);
  assert.deepEqual(flat,[{kind:'shortfall',target:3,subject:2,gap:3,premise:shortage.premise}]);
});
test('A different origin, receiver, experiment, population, unknown price or closed goal cannot borrow that reason',()=>{
  for(const change of [
    ({plan})=>plan.support.from++,
    ({plan})=>plan.support.alternatives=[],
    ({plan})=>plan.support.consumers=[8,8],
    ({plan})=>plan.support.consumers=[8,16],
    ({plan})=>plan.priority=[0],
    ({plan})=>plan.intent='complete',
    ({plan})=>plan.conditions=[],
    ({plan})=>plan.readout[0].to=false,
    ({open})=>open[0].receivers=[17],
    ({open})=>open[0].from=true,
    ({open})=>open[0].i++,
    ({goal})=>goal.missing=[5],
    ({shortage})=>shortage.from++,
    ({shortage})=>shortage.to++,
    ({shortage})=>shortage.available=shortage.required,
    ({shortage})=>shortage.required=Infinity,
    ({shortage})=>shortage.available=-1,
    ({shortage})=>shortage.premise='',
    ({plan})=>plan.support={unrelated:plan.support}
  ]){
    const t=sample();
    change(t);
    assert.equal(reasonToTest(t.plan,t.goal,t.open,true),undefined);
  }
});
test('Revisions and linking are independently removable, including under deprivation',()=>{
  const policy=(suffix)=>publicPolicy(configuration('factoredmodel'+suffix));
  const old=policy('means');
  assert.equal(old.bindShortfall,undefined);
  assert.equal(old.reconsiderPopulation,undefined);
  const joint=policy('regionbound');
  assert.deepEqual(policy('bound'),{...old,bindShortfall:true});
  assert.deepEqual(joint,{...policy('region'),bindShortfall:true});
  assert.deepEqual(policy('regionboundwithoutnominationrelative'),joint);
  assert.deepEqual(policy('regioncomputed'),{...joint,direct:true});
  assert.deepEqual(policy('regionrecorded'),joint);
  assert.equal(configuration('factoredmodelregionwatch').actModel,false);
  assert.equal(configuration('factoredmodelregionrelay').silentRelay,true);
  assert.equal(configuration('factoredmodelregionbound').actModel,true);
  assert.equal(joint.reconsiderPopulation,true);
  assert.equal(joint.afterExhaustion,true);
});
