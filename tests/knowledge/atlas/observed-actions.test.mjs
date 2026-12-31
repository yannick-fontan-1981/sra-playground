import test from 'node:test';
import assert from 'node:assert/strict';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';

// Local examiner. The learner receives only raster, vocabulary, horizon,
// commands and credit. Neither displacement, target nor index is an input.
const primary={observedActions:true,invertOcclusion:true,reportEffort:true,exportAccess:true};
function view([x,u]=[5,13],mode='front'){
  const rows=Array.from({length:48},()=>Array(56).fill(3));
  function rect(x,y,w,h,c){
    for(let j=y;j<y+h;j++)rows[j].fill(c,x,x+w);
  }
  const actors=()=>{rect(x,9,2,2,8);rect(u,26,3,2,5);};
  if(mode!=='front')actors();
  for(const [i,j,w] of [[31,9,2],[21,26,3]]){
    rect(i-1,j-1,w+2,1,7);rect(i-1,j+2,w+2,1,7);
    rect(i-1,j,1,2,7);rect(i+w,j,1,2,7);
    if(mode==='opaque')rect(i,j,w,2,3);
  }
  rect(6,35,4,4,9);rect(18,35,4,4,4);
  if(mode==='front')actors();
  return rows;
}
const request=(frame=view(),remaining=12)=>({frame,remaining,menu:[6]});
function conduct(opts={},mode='front',choice=()=>{},award=true) {
  let x=5,u=13,credit=false;
  const reader=createLearner({...primary,...opts}),trace=[];
  for(let step=0;step<12;step++){
    const proposal=reader.consider(request(view([x,u],mode),12-step));
    const command=choice(step,proposal)??proposal?.command;
    if(!command)break;
    assert.equal(command.d,6);
    const forecast=reader.commit({command});
    const [a,b]=command.p[0]<12?[6,-1]:[1,6];
    x+=a;u+=b;
    credit=award&&x===31&&u===21;
    const answer=reader.receive(credit?{credit}:{credit,frame:view([x,u],mode)});
    trace.push({proposal,command,forecast,answer});
    if(credit)break;
  }
  return {credit,trace,report:reader.report()};
}

test('A joint command is produced from missing occupants and independently measured effects',()=>{
  const {credit,trace,report}=conduct();
  assert(credit);assert.equal(trace.length,6);
  assert.equal(trace[0].proposal.proof.displacement.search.gap,'no-measured-operator');
  assert.equal(trace[0].answer.status,'participant-effects');
  assert.deepEqual(trace[0].answer.contrast.pair,[0,1]);
  assert.equal(trace[1].proposal.proof.displacement.search.gap,'no-route-in-horizon');
  assert.deepEqual(trace[1].answer.covered,[1]);
  assert.deepEqual(trace[2].answer.reappeared,[1]);
  const plan=trace[2].proposal.proof.displacement.search.path;
  assert.equal(plan.length,4);
  assert.deepEqual(plan.map(e=>e.command),trace.slice(2).map(e=>e.command));
  assert.deepEqual(plan.map(e=>e.state).slice(0,-1),trace.slice(2,-1).map(e=>e.answer.actual));
  assert(trace.at(-1).answer.predicted);
  assert(report.diagnostics.every(d=>d.branches<=32));
  assert.equal(report.budget.probes,10);
  assert.equal(report.budget.walks,6);
  assert.deepEqual(trace.slice(3).map(t=>t.proposal.proof.displacement.search.source),
    ['rechecked','rechecked','rechecked']);
});

test('Direct arithmetic agrees. Disabling the necessary transformations removes the continuation',()=>{
  const full=conduct();
  assert.deepEqual(conduct({direct:true}).trace.map(t=>[t.command,t.forecast]),
    full.trace.map(t=>[t.command,t.forecast]));
  assert(!conduct({observedActions:false,invertOcclusion:false}).trace.length);
  for(const control of [{uniformControl:true},{oneStepOnly:true},{fixedDynamics:true},{requireContours:true},
    {withdraw:['reasoning.revision.disprove']}])assert.equal(conduct(control).trace.length,2);
  for(const id of ['world.shapes.hollow','world.goal.occupy','mobilization.attention.coverage',
    'mobilization.protection.funding'])assert(!conduct({withdraw:[id]}).trace.length);
  assert(!conduct({without:['places']}).trace.length);
  assert(conduct({without:['grid']}).credit);
  assert(!conduct({limit:3}).trace.length);
});

test('A third party can teach both commands without supplying a goal or a method',()=>{
  const run=conduct({noProbe:true},'front',i=>[{d:6,p:[18,35]},{d:6,p:[7,36]}][i]);
  assert(run.credit);
  assert.equal(run.report.budget.probes,12);
  assert.equal(run.trace[0].proposal,undefined);
  assert.equal(run.trace[1].proposal,undefined);
  assert(!run.trace[0].answer.aligned);
  assert.deepEqual(run.trace[0].answer.change,[[1,0],[6,0]]);
  assert.equal(run.trace[2].proposal.proof.displacement.search.path.length,4);
  const swapped=conduct({},'front',i=>i===0?{d:6,p:[18,35]}:undefined);
  assert(swapped.credit);assert(!swapped.trace[0].forecast.aligned);
  assert.deepEqual(swapped.trace[0].forecast.forecast.alternatives[0].positions,[[5,9],[14,26]]);
  assert.deepEqual(swapped.trace[0].answer.operator.command,{d:6,p:[19,36]});
});

test('Only a unique fit behind the same visible contour can be inferred',()=>{
  const run=conduct({},'behind');
  assert(run.credit);
  assert.deepEqual(run.trace[1].answer.estimated,[{i:1,visible:4,hidden:2}]);
  assert.deepEqual(run.trace[4].answer.estimated,[{i:0,visible:2,hidden:2}]);
  assert(!run.trace[4].answer.confirmed);
  assert.equal(conduct({invertOcclusion:false},'behind').trace.length,2);
  const lost=conduct({},'opaque');
  assert(!lost.credit);
  assert.equal(lost.trace[4].answer.status,'unmeasured-correspondence');
});

test('Local contradiction withdraws one law. An unawarded occupation refutes sufficiency',()=>{
  const reader=createLearner(primary);
  let frame=view();
  for(const state of [[11,12],[12,18],[12,18]]){
    const {command}=reader.consider(request(frame));
    reader.commit({command});
    frame=view(state);
    const answer=reader.receive({credit:false,frame});
    if(answer.at===2){
      assert.equal(answer.status,'withdrawn');
      assert.deepEqual(answer.operator.conflict.prior,[[6,0],[-1,0]]);
    }
  }
  const noSuccess=conduct({},'front',()=>{},false);
  assert.equal(noSuccess.trace.length,6);
  assert.equal(noSuccess.report.reason,'occupancy-not-sufficient');
});

test('A premise, budget or contour that is absent cannot be supplied by the adapter',()=>{
  const reader=createLearner(primary);
  assert(!reader.consider(request(view(),1)));
  reader.boundary();
  let frame=view();
  frame[9][2]=frame[10][2]=frame[9][3]=frame[10][3]=1;
  assert(!reader.consider(request(frame)));
  reader.boundary();
  assert(!reader.consider({...request(),menu:[7]}));
  reader.boundary();
  const {command,proof}=reader.consider(request());
  proof.displacement.operators[0].command.p[0]=55;
  proof.goals[0].sites[0][0]=1;
  assert.deepEqual(command,{d:6,p:[7,36]});
  reader.commit({command});reader.receive({credit:false,frame:view([11,12])});
  reader.boundary({host:true});
  const next=reader.consider(request());
  assert.equal(next.proof.displacement.search.gap,'no-measured-operator');
  assert.deepEqual(next.proof.goals[0].sites[0],[31,9]);
});
