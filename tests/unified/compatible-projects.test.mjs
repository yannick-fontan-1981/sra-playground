import assert from 'node:assert/strict';
import {test} from 'node:test';
import {alignProjects,compareObligations,replayProjection} from '../../src/gsa/factors/compatible-projects.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const centers=[[1,1],[3,1],[5,1],[7,1]];
function choices(){
  const g={roles:[{a:7,b:11,walk:[0]},{a:3,b:12,walk:[0]}],
    docks:[{i:3,dock:7},{i:1,dock:3}],bays:[],conditions:[],portals:[],
    step:[[],[],[],[-1,0,1,2],[1,2,3,-1]],
    m:{cells:centers.map(([x,y])=>({x:x-1,y:y-1})),stride:2}};
  const state={turn:1,p:[3,0],v:[0,0,0,0]};
  const incumbent={d:5};
  const plan={study:{g,state,path:[5,5,4]},trialInference:{command:incumbent},inference:{remaining:3}};
  const goal={destinations:[1,3],sockets:[[],[]]};
  const proof={project:{length:1,intent:'complete'},trajectory:{ops:[4],centers,agents:[0,3],turn:0},
    evidence:{prior:{agents:[0,3],turn:0},scope:{goal,states:[{turn:0,agents:[1,3]}]}}};
  const r={command:{d:4},proof};
  const context={incumbent,menu:[3,4,5,6],remaining:3,allowance:2,
    assessment:{status:'supported',assumptions:1,consistent:1},verified:true,retained:true};
  return {plan,r,context,run:opt=>compareObligations(plan,r,context,opt)};
}

test('An identical set of occupied cells can assign two obligations in opposite ways',()=>{
  const {plan,run,r}=choices(),before=structuredClone(plan);
  const t=run({requirePrefix:true});
  assert.deepEqual([t.pairs,t.cost,t.status,t.prefer],[[1,0],1,'concordant',true]);
  assert.deepEqual(plan,before);
  r.proof.evidence.scope.goal.destinations.reverse();
  const bad=run({matchOnly:true});
  assert.deepEqual([bad.cost,bad.status,bad.prefer],[0,'different obligations',false]);
  r.proof.evidence.scope.goal.destinations.reverse();
  plan.study.state.turn=0;
  assert.equal(run().status,'different anchor');
});

test('A later physical contradiction overrides common targets and a lower declared price',()=>{
  const {plan,run}=choices();
  plan.study.g.roles[1].walk=[];
  assert.equal(run({matchOnly:true}).prefer,true);
  const v=run();
  assert.deepEqual([v.status,v.cost,v.prefer],['blocked',1,false]);
  plan.study.g.roles[1].walk=[0];
  plan.study.g.portals[1]=2;
  assert.equal(run().status,'different motion');
});

test('Reservations, payment, terminal forecasts and price ties preserve the existing decision',()=>{
  const {plan,run,context}=choices();
  context.allowance=0;
  assert.deepEqual([run().cost,run().prefer],[0,false]);
  context.allowance=2;
  context.retained=false;
  assert.equal(run({requirePrefix:true}).status,'untried prefix');
  context.assessment.assumptions=2;
  assert.equal(run({requireConsensus:true}).status,'uncertain effect');
  context.busy=true;
  assert(!run());
  context.busy=false;
  plan.inference.terminal=true;
  assert(!run());
  plan.inference.terminal=false;
  plan.inference.remaining=1;
  plan.study.path=[5];
  assert(!run());
});

test('A borrowed sequence cannot address an identity at the wrong physical place',()=>{
  const peer={origin:{turn:1,agents:[3,0]},agents:s=>s.agents,claims:['3,1','7,1'],
    done:()=>false,place:i=>centers[i],advance:()=>assert.fail('incorrect selection must not be executed')};
  const trajectory={agents:[0,3],centers,ops:[-2],turn:0};
  const evidence={prior:{agents:[0,3],turn:0},scope:{states:[{}],goal:{role:'agents',sites:[3,1]}}};
  const match=alignProjects(peer,trajectory,evidence);
  assert.deepEqual(match.map,[1,0]);
  assert.equal(match.same,true);
  peer.origin.agents[0]=1;
  const proof={project:{length:1},trajectory,evidence};
  assert.deepEqual(replayProjection(peer,match.map,proof,[6],2),{status:'selection moved',cost:0});
  assert(!alignProjects(peer,trajectory,evidence));
});

test('The comparison is disabled on all earlier editions and can lose its right to intervene',()=>{
  assert(!configuration('factoredmodelregionbound').compareProjectsByGoal);
  assert.equal(configuration('factoredmodelaligned').compareProjectsByGoal,true);
  assert.equal(configuration('factoredmodelalignedcost').retainIncumbent,true);
  assert.equal(configuration('factoredmodelalignedfresh').allowFresh,true);
  assert.equal(configuration('factoredmodelalignedmatched').matchOnly,true);
  assert.equal(configuration('factoredmodelalignedfirst').consensusOnly,true);
  assert(!configuration('factoredmodelalignedwithoutcompareprojectsbygoal').compareProjectsByGoal);
});
