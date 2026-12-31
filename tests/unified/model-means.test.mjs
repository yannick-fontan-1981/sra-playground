import {test} from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {ModelAdvisor,constructivePolicy,publicPolicy} from '../../src/gsa/factors/model-advisor.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {policies} from '../../scripts/unified/project-occasions.mjs';
import {trials} from '../../scripts/unified/model-comparison.mjs';

const mode=s=>configuration('factoredmodelmeans'+s);
const scene={o:{available_action_refs:['ACTION1','ACTION2'],levels_completed:0},rows:[[0,1],[0,1]],left:4};
function advisor(kind,log,select=1){
  return new ModelAdvisor(mode(kind),options=>({
    effort:()=>({effort:initialEffort(),branches:1}),
    consider(input){log.push(input);return {command:{d:select},proof:{project:{intent:'probe',length:1}}}},
    commit(input){log.push(input)},
    receive(input){log.push(input);return {aligned:true,continued:true,explained:true}},
    boundary(reason){log.push(reason)}
  }));
}
test('Only the frozen isolated capabilities cross the host boundary',()=>{
  assert.deepEqual(constructivePolicy,policies.jointRanking);
  const reference=publicPolicy(configuration('factoredmodelgrounds'));
  assert.deepEqual(publicPolicy(mode('')),{...reference,...policies.jointRanking});
  assert.deepEqual(publicPolicy(mode('watch')),publicPolicy(mode('')));
  assert.deepEqual(publicPolicy(mode('relay')),publicPolicy(mode('')));
  assert.deepEqual(publicPolicy(mode('recorded')),publicPolicy(mode('')));
  assert.deepEqual(publicPolicy(mode('forget')),publicPolicy(mode('')));
  assert.deepEqual(publicPolicy(mode('computed')),{...publicPolicy(mode('')),direct:true});
  assert.deepEqual(publicPolicy(mode('relations')),{...publicPolicy(mode('')),relateFrames:true,relateReadings:true});
  for(const [kind,group]of Object.entries(trials)){
    if(!['observation','privation','sharing'].includes(kind))continue;
    for(const x of Object.values(group)){
      const options=configuration('factored'+x);
      assert.equal(options.withholdProposal,kind==='privation'?'relative':undefined);
      if(options.readModel)new ModelAdvisor(options);
    }
  }
});
test('Only an actual absence admits a silent relay, incomplete evidence cannot renew an old claim',()=>{
  const p=advisor('relay',[]);
  p.before(scene);
  p.finding={goal:{role:'agents',sites:[1]}};
  assert.equal(p.arbitrate({command:{d:2},utility:-1},v=>v,{busy:false,exhausted:true}),undefined);
  assert.equal(p.stats.protected,1);
  const ready=advisor('relay',[]);
  ready.before(scene);
  assert.equal(ready.arbitrate(undefined,v=>v,{busy:false,exhausted:true}).d,1);
  const busy=advisor('relay',[]);
  busy.before(scene);
  assert.equal(busy.arbitrate(undefined,v=>v,{busy:true,exhausted:true}),undefined);
});
test('Retention and authority are independent, input to the learner is public in all four cases',()=>{
  for(const suffix of ['','forget','watch','forgetful']){
    const events=[],p=advisor(suffix,events);
    const active=mode(suffix).actModel,forget=mode(suffix).forgetModel;
    p.before(scene);
    const result=p.arbitrate(undefined,v=>v,{busy:false,exhausted:true});
    assert.equal(!!result,active);
    p.commit({action:{action_ref:active?'ACTION1':'ACTION2'}});
    p.receive(scene);
    assert.equal(events.length,forget?4:3);
    assert.deepEqual(Object.keys(events[0]).sort(),['frame','menu','remaining']);
    assert.deepEqual(events[1],{command:{d:active?1:2}});
    assert.deepEqual(Object.keys(events[2]).sort(),['credit','frame','menu']);
    if(forget){
      assert.deepEqual(events[3],{forget:true});
      assert.equal(p.verified,false);
    }
  }
});
test('Forgetting after a return does not replenish any allowance',()=>{
  const p=new ModelAdvisor(mode('forget'));
  const r=p.channel.reader;
  r.consider({frame:scene.rows,menu:[1,2],remaining:6});
  r.debit(31);
  r.commit({command:{d:1}});
  r.receive({frame:scene.rows,menu:[1,2],credit:false});
  const before=r.effort().effort;
  r.boundary({forget:true});
  r.consider({frame:scene.rows,menu:[1,2],remaining:5});
  const after=r.effort().effort;
  assert(after.edges<=initialEffort().edges-31);
  for(const k of Object.keys(before))assert(after[k]<=before[k]);
});
