import test from 'node:test';
import assert from 'node:assert/strict';
import {publicPolicy,ModelAdvisor} from '../../src/gsa/factors/model-advisor.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {reviewAddress} from '../../src/gsa/factors/field-review.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {development,machine} from '../../scripts/unified/indicator-world.mjs';
import {cohort} from '../../scripts/unified/field-pilot.mjs';
import {edition} from '../../scripts/unified/address-pilot.mjs';

const policy=(arm='joint')=>configuration(edition(arm,'intact').slice('counted-'.length));
function make(arm,settings){
  const base=publicPolicy(policy(arm));
  return new PublicLearner(createLearner({...base,recordRequests:true,...settings}));
}
const context={busy:false,exhausted:false};
const display=t=>({o:{available_action_refs:['ACTION6','ACTION7'],levels_completed:0},rows:t.frame,left:t.remaining});

test('the public coordinate frame survives the rejection of a private world, and remains retractable',()=>{
  const open=machine(development()[0]).show();
  const hidden=make('joint',{without:['plane']});
  const reference=make('fields');
  assert(!reference.consider(open));
  assert(!hidden.consider(open));
  const terms=t=>t.reader.report().requests.filter(q=>q.term==='world.motion.drift');
  assert.equal(terms(reference).length,0);
  assert(terms(hidden).some(t=>t.reason==='model'&&t.status==='missing'));
  const assisted=make('joint'),direct=make('direct');
  const first=assisted.consider(open);
  assert.equal(first.proof.field.project.kind,'address');
  assert.deepEqual(first.command,direct.consider(open).command);
  assert(terms(assisted).some(t=>t.status==='found'));
  assert.equal(terms(direct).length,0);
});

test('a returning public operation by a third party is projected before feedback',()=>{
  const reader=new ModelAdvisor(policy('passive')),g=machine(development()[0]);
  reader.before(display(g.show()));
  const request=reader.suggestion;
  const away={d:6,p:[22,10]};
  assert.notDeepEqual(request.command,away);
  assert(!reader.arbitrate({command:away,relation:'response'},v=>v,context));
  const decision={action:{action_ref:'ACTION6',data:{x:22,y:10}},modeling:{question:{}}};
  reader.commit(decision);
  const trace=structuredClone(decision.modeling.question);
  assert.equal(trace.modelReview.actualField.forecast.reading.target,1);
  assert.equal(trace.modelReview.field.reason,'compatible');
  const result=reader.receive(display(g.send(away)));
  assert.deepEqual(trace,decision.modeling.question);
  assert.equal(result.field.status,'arrival');
  assert(!result.issued);
  assert(result.branches<=32);
  reader.before(display(g.show()));
  assert.equal(reader.suggestion.proof.field.project.site,1);
  assert.equal(reader.suggestion.proof.field.project.observed,1);
});

test('avoid breaking a live project, a justified investigation, or a choice in the same model',()=>{
  const g=machine(development()[0]),v=g.show();
  const candidate=make('joint').consider(v);
  const other={d:6,p:[2,2]};
  const invoke=(plan={},mode='supported',ctx=context)=>reviewAddress({
    candidate,plan,mode,context:ctx,remaining:v.remaining,incumbent:other
  });
  assert(invoke(null).eligible);
  assert(!invoke(null,'simple',{busy:true}).eligible);
  assert.equal(invoke({relation:'response'}).reason,'wait-for-measurement');
  assert.equal(invoke({},'relay').reason,'occupied');
  assert(invoke({},'simple').eligible);
  for(const prior of [{trialInference:{}},{continued:true},{agreement:true},{route:[0,1]},{course:{}}])
    assert(!invoke(prior,'simple').eligible);
});

test('all phases of a command share one ceiling even after an actual command differs',()=>{
  const ledger={cost:{branches:26},records:[]},budget=initialEffort();
  const a=measure(budget,{direct:true},{capacity:6,ledger});
  assert(a.assess(4,5));
  a.report();a.report();
  assert.equal(ledger.cost.branches,30);
  assert(!a.assess(3));
  assert(a.open()&&a.open());
  assert(!a.open());
  assert.equal(a.report().branches,6);
  assert.equal(ledger.cost.branches,32);
  assert.equal(budget.tests,initialEffort().tests-4);
  assert.equal(budget.edges,initialEffort().edges-5);
});

test('an interruption cannot refresh computational resources',()=>{
  const g=machine(development()[0]),c=make('passive');
  const first=c.consider(g.show());
  c.commit(first.command);
  c.receive(g.send(first.command));
  const prev=c.reader.effort().effort;
  assert(prev.walks<initialEffort().walks);
  c.boundary({host:'undo'});
  c.consider(g.send({host:'undo'}));
  const now=c.reader.effort().effort;
  for(const key of Object.keys(prev))assert(now[key]<=prev[key],key);
});

test('no arbitrary member can enter the native development cohort',()=>{
  assert.deepEqual(cohort('routes'),['AMZE','CAVA','ZIPP']);
  assert.throws(()=>cohort('reserved'));
  assert.throws(()=>edition('reference','all'));
  assert.throws(()=>edition('constructor','intact'));
  assert.equal(configuration(edition('passive','itinerary').slice(8)).withholdProposal,'itinerary');
  assert.equal(policy('reference').addressMode,undefined);
});
