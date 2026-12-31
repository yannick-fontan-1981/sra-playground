import test from 'node:test';
import assert from 'node:assert/strict';
import {assessOutcome,openingFor,renewal,pledge,continuationOf,canResume}
  from '../../src/gsa/factors/model-outcome.mjs';
import {completeProjection,allowProposal} from '../../src/gsa/factors/model-advisor.mjs';

const state=p=>({turn:0,agents:[p,7],crates:[8],mirrors:[],bridges:[]});
const candidate=(start=0,end=3)=>{
  const states=[];
  for(let i=start+1;i<=end;i++)states.push(state(i));
  const goal={role:'agents',sites:[end,7]};
  const scope={intent:'complete',goal,states,horizon:states.length};
  return {command:{d:4},proof:{
    continuing:start>0,project:{intent:'complete',length:scope.horizon},
    trajectory:{ops:states.map(()=>4)},evidence:{prior:state(start),scope,op:4,
      alternatives:[{positions:states[0],live:true}]}}};
};
test('An existing effect must be missing and the first simulation must be live',()=>{
  const r=candidate();
  assert(completeProjection(r,4));
  const assessment=assessOutcome(r,true);
  assert.equal(assessment.status,'supported');
  assert.deepEqual(assessment.missing,[{role:'agents',site:3}]);
  const e=r.proof.evidence;
  e.prior=state(3);
  assert.equal(assessOutcome(r,true).status,'already present');
  e.prior=state(0);e.scope.states[2]=state(2);
  assert.equal(assessOutcome(r,true).status,'unproved');
  e.scope.states[2]=state(3);e.alternatives[0].live=false;
  assert.equal(assessOutcome(r,true).status,'unconfirmed start');
  e.alternatives[0].live=true;e.scope.goal={role:'unrecognized',sites:[3]};
  assert.equal(assessOutcome(r,true).status,'unbound');
});
test('An assigned location cannot be satisfied by a visually different role',()=>{
  const r=candidate();
  const {prior,scope}=r.proof.evidence;
  scope.goal={destinations:[3,null],sockets:[[],[7]]};
  prior.boxes=[[],[6]];
  const end=scope.states.at(-1);
  end.boxes=[[7],[]];
  assert.equal(assessOutcome(r,true).status,'unproved');
  end.boxes=[[],[7]];
  assert.equal(assessOutcome(r,true).status,'supported');
});
test('A technical prediction alone is insufficient to terminate a verified project',()=>{
  const plan={relation:'responseTo',delivery:{available:.3,vote:0,witness:{occurred:0,refused:0}}};
  const context={verified:true};
  const opt={renewModel:true};
  const a=renewal(plan,context,opt);
  assert.equal(a.advice.protect,false);
  assert.equal(a.plan.delivery,undefined);
  assert(plan.delivery);
  assert.equal(renewal(plan,{},opt).plan,plan);
  assert.equal(renewal(plan,context,{}).plan,plan);
  plan.delivery.vote=1;assert.equal(renewal(plan,context,opt).plan,plan);
  const objective=assessOutcome(candidate(),true);
  assert(openingFor({relation:'response'},context,true,objective));
  assert(!openingFor({relation:'response',route:[4,4]},context,true,objective));
  assert(!openingFor({relation:'response'},context,true,{status:'unproved'}));
  assert(!openingFor(plan,context,true,objective));
  assert(!allowProposal(plan,context,true,{nomination:true},{preferModel:true}));
});
test('Reconsider a promise if positions, remaining actions, support or target diverge',()=>{
  const p=pledge(candidate());
  const r=candidate(1),a=assessOutcome(r,true);
  assert(continuationOf(p,r));
  const guards=['continued','receipt','access','ending','possibleEnd','agreement'];
  assert(canResume({relation:'contact',route:[4,2]},{confirmed:true},a));
  for(const guard of guards)assert(!canResume({[guard]:true},{confirmed:true},a));
  assert(!canResume({trialInference:{terminal:true}},{confirmed:true},a));
  assert(!canResume({},{confirmed:false},a));
  assert(!canResume({},{confirmed:true,busy:true},a));
  assert(!canResume({},{confirmed:true},{status:'unproved'}));
  for(const breakIt of [x=>x.proof.evidence.prior.agents[0]++,
    x=>x.proof.trajectory.ops[0]++, x=>x.proof.continuing=false,
    x=>x.proof.evidence.scope.goal.sites[0]++,x=>x.proof.trajectory.ops.pop()]){
    const instance=candidate(1);
    breakIt(instance);
    assert(!continuationOf(p,instance));
  }
});

import {inquiryWarrant,carryFinding,samePurpose,tentative} from '../../src/gsa/factors/model-outcome.mjs';
test('A question earns a continuation only from a specified future difference or a genuine revision',()=>{
  const r=candidate(),p=r.proof,a=p.evidence.scope;
  a.intent=p.project.intent='expose';a.goal.missing=[3];p.project.conditions=[4];
  p.open=[{i:4,from:false,sites:[2]}];
  a.readout=[{index:4,from:false,to:true,sites:[2]}];
  const assessment=inquiryWarrant(r,5);
  assert.equal(assessment.status,'testable');
  assert(!completeProjection(r,5));
  assert(!inquiryWarrant(r,3));
  assert.equal(openingFor({relation:'response'}, {},true,assessment),true);
  for(const change of [
    q=>q.open[0].sites=[3],
    q=>q.open[0].from=true,
    q=>q.project.conditions=[0],
    q=>q.evidence.scope.readout[0].to=false,
    q=>q.evidence.scope.states.pop(),
    q=>q.evidence.scope.goal.missing=[]
  ]){
    const b=structuredClone(r);
    change(b.proof);
    assert(!inquiryWarrant(b,5));
  }
  const measured=carryFinding(r,{aligned:true,changed:[4]});
  assert.equal(measured.basis,'anticipated change');
  assert(samePurpose(measured.goal,a.goal));
  assert(!samePurpose(measured.goal,{...a.goal,role:'mirrors'}));
  for(const patch of [{changed:[3]},{left:3,prior:3,explained:true},
    {left:0,prior:1,explained:true},{aligned:false,changed:[4]},{scope:true,changed:[4]},
    {status:'credit',changed:[4]}])assert.equal(carryFinding(r,{aligned:true,...patch}),undefined);
  assert.equal(carryFinding(r,{aligned:true,left:1,prior:2,explained:true}).basis,'fewer alternatives');
});
test('Only a verified completion may defer an approach to a conjectured match',()=>{
  const c={confirmed:true,compareClaims:true,continued:true};
  const a={status:'supported'};
  const p={agreement:{},route:[3,4]};
  assert(canResume(p,c,a));
  for(const patch of [{confirmed:false},{compareClaims:false},{continued:false},{busy:true}])
    assert(!canResume(p,{...c,...patch},a));
  for(const patch of [{route:[1]},{route:[]},{route:null},{continued:true},{ending:true},
    {access:{}},{possibleEnd:true},{trialInference:{terminal:true}},{receipt:true}])
    assert(!canResume({...p,...patch},c,a));
  assert(!canResume(p,c,{status:'testable'}));
});

test('A one-step tentative destination competes while an established or protected one does not',()=>{
  const plan={relation:'contact',route:[2],field:{receipt:{target:3},corroborated:false}};
  assert(tentative(plan,{}));
  for(const patch of [{route:[2,3]},{instrumental:true},{experiment:true},{study:{}},
    {possibleEnd:true},{sequence:{accepted:true}},{field:{receipt:{target:3},corroborated:true}}])
    assert(!tentative({...plan,...patch},{}));
  assert(!tentative(plan,{busy:true}));
});
