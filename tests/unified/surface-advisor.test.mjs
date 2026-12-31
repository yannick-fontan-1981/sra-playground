import assert from 'node:assert/strict';
import test from 'node:test';
import {SurfaceAdvisor,canTestRoute,weighSurface,forecastSupport} from '../../src/gsa/factors/surface-advisor.mjs';
import {keepsCourse} from '../../src/gsa/factors/surface-intentions.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const b={left:8,rows:[[1,3,2]],o:{levels_completed:0,
  state:'NOT_FINISHED',available_action_refs:['ACTION6','ACTION7']}};
const command={d:6,p:[1,0]},r={terminal:true,command,
  proof:{scope:'association',contrast:{},calculations:{expanded:2}}};
const other={relation:'responseTo',command:{d:6,p:[0,0]}};
const decision=(x=1)=>({action:{action_ref:'ACTION6',data:{x,y:0}}});
const projected=x=>x;
function setup(options={actSurface:true},choice=r){
  const received=[];
  const reader=new SurfaceAdvisor(options,undefined,()=>({
    consider(x){received.push(x);return choice},
    commit(x){received.push(x)},receive(x){received.push(x);return x.credit?
      {status:'credit',predicted:true}:{status:'moved',expected:false,revised:true}},
    boundary(x){received.push(x)}
  }));
  reader.before(b);
  return {reader,stats:reader.stats,received};
}
test('New policies and both withdrawals are separated from historical choices',()=>{
  const names=['contactstakes','surfaceobserver','surfaceactive','surfaceactivewithoutactsurface',
    'surfaceactivewithoutreadsurface'];
  const options=names.map(t=>configuration('factored'+t));
  assert.deepEqual(options.map(t=>[t.readSurface,t.actSurface]),
    [[false,false],[true,false],[true,true],[true,false],[false,true]]);
  for(const t of options)assert(t.compareStakes);
});
test('Consent to a public click retains the two coordinates before credit',()=>{
  const {reader,stats,received}=setup();
  const plan=reader.arbitrate(other,projected,{});
  assert.deepEqual(plan.p,[1,0]);
  assert.deepEqual(plan.proof.alternatives,[other.command]);
  reader.commit(decision());
  reader.receive({o:{levels_completed:1,available_action_refs:[]},rows:[]});
  assert.deepEqual(received,[{frame:b.rows,menu:[6,7],remaining:8},{command},{credit:true},undefined]);
  assert.deepEqual([stats.considered,stats.accepted,stats.substituted,stats.forecast,stats.credited,stats.own],[1,1,1,1,1,1]);
});
test('An observer receives the actual click without any hint about the decision',()=>{
  const {reader,received,stats}=setup({});
  assert(!reader.arbitrate(other,projected,{}));
  reader.commit(decision(0));reader.receive(b);
  assert.deepEqual(received[1],{command:other.command});
  assert.deepEqual(received[2],{credit:false,frame:b.rows,menu:[6,7]});
  assert.equal(stats.forecast,0);
  assert.equal(stats.withheld,1);
  assert.equal(stats.outside,1);
  assert.equal(stats.revised,1);
});
test('Protection covers supported work and experiments already in progress',()=>{
  assert(canTestRoute(undefined,false,true));
  assert(canTestRoute({...other,sequence:{gain:0}},false,false));
  assert(!canTestRoute({...other,sequence:{gain:1}},false,true));
  assert(!canTestRoute(other,true,true));
  for(const key of ['transactionProof','receipt','ending','study','movement','delivery','trialInference'])
    assert(!canTestRoute({...other,[key]:true},false,true));
});
test('The action actually issued can differ from a provisionally accepted suggestion',()=>{
  const {reader,stats}=setup();
  assert(reader.arbitrate(other,projected,{}));
  reader.commit(decision(0));reader.receive(b);
  assert.deepEqual([stats.accepted,stats.issued,stats.outside,stats.bypassed],[1,0,1,1]);
});
test('A public restoration interrupts a never selected project without a negative label',()=>{
  const {reader,received,stats}=setup();
  assert(!reader.arbitrate(other,projected,{busy:true}));
  reader.commit({host:'undo'});reader.receive(b);
  assert.deepEqual(received.at(-1),{host:'undo'});
  assert.equal(stats.protected,1);
  assert.equal(stats.observations,0);
  reader.before(b);reader.commit();reader.before(b);
  assert.equal(stats.considered,3);
});
test('No goal hypothesis can still receive an unowned transition',()=>{
  const {reader,stats,received}=setup({},null);
  assert(!reader.arbitrate(other,projected,{}));
  reader.commit(decision(0));reader.receive(b);
  assert.equal(received.length,3);
  assert.deepEqual([stats.absent,stats.proposed,stats.consultation,stats.outside],[1,0,0,1]);
});

test('Positive evidence of a response need not decide which destination is valuable',()=>{
  const plan={...other,sequence:{accepted:true},route:[6]};
  const past={to:4,sites:10,length:5,goal:3,scope:'arrival'};
  const p={proof:{resumed:true,position:4,to:7,sites:10,length:4,goal:3,scope:'arrival',
    contrast:{offered:[7,2]}}};
  const test=(patch={},opts={continueSurface:true},context={})=>
    weighSurface({...plan,...patch},p,past,context,opts);
  assert(test().allowed);
  assert(!test({},{}).allowed);
  assert(!test({route:[6,6]}).allowed);
  assert(!test({instrumental:true}).allowed);
  assert(!test({agreement:{}}).allowed);
  assert(!test({},undefined,{busy:true,reason:'placement'}).allowed);
  for(const key of ['to','sites','length','goal','scope']){
    const mismatch={...past,[key]:-1};
    assert(!weighSurface(plan,p,mismatch,{},{continueSurface:true}).allowed);
  }
  p.proof.contrast.offered=[2];
  assert(!test().allowed);
  p.proof.memory='released';
  assert(test().allowed);
});
test('An earned continuation can follow a gesture made by a different reader',()=>{
  const proposal={...r,terminal:false,proof:{...r.proof,resumed:false,sites:7,position:0,
    to:3,length:3,goal:6,scope:'arrival',contrast:{offered:[3]}}};
  const learner=new SurfaceAdvisor({continueSurface:true,recordSurface:true,actSurface:true},
    undefined,()=>({consider(){return proposal},commit(){},receive(){return {status:'moved',expected:true,to:3}},boundary(){}}));
  learner.before(b);
  assert(!learner.arbitrate({...other,command},projected,{}));
  learner.commit(decision());learner.receive(b);
  proposal.proof={...proposal.proof,resumed:true,position:3,to:5,length:2,contrast:{offered:[5]}};
  learner.before(b);
  const next=learner.arbitrate({...other,sequence:{accepted:true}},projected,{});
  assert.equal(next.p[0],1);
  const item={...decision(),modeling:{question:{}}};
  learner.commit(item);
  const review=item.modeling.question.surfaceReview;
  assert(review.admitted&&review.decision.renewed);
  assert.deepEqual(review.incumbent,other.command);
  assert.equal(learner.stats.issued,1);
});

test('A delivery assessment carries neither absolute authority nor unconditional dismissal',()=>{
  const negative={available:.12,vote:0,witness:{occurred:0,refused:0}};
  const plausible={...negative,available:.83};
  assert.equal(forecastSupport(negative,false,false).protect,false);
  assert.equal(forecastSupport(plausible,false,true).protect,true);
  assert.equal(forecastSupport(plausible,true,true).protect,false);
  assert.equal(forecastSupport(plausible,true,false).protect,true);
  for(const record of [{},{...negative,vote:.1},{...negative,witness:{occurred:1,refused:0}},
    {...negative,available:2},{...negative,witness:{occurred:-1,refused:2}}])
    assert(forecastSupport(record,true,true).protect);
  const plan={...other,delivery:negative};
  assert(!weighSurface(plan,r,undefined,{},{}).allowed);
  assert(weighSurface(plan,r,undefined,{},{checkDelivery:true}).allowed);
  assert.equal(plan.delivery,negative);
  assert(!weighSurface({...plan,study:{}},r,undefined,{},{checkDelivery:true}).allowed);
});
test('Revalidation charges previous visits and keeps only a compatible continuation',()=>{
  const w={active:true,visited:new Set([0,1]),g:{cells:[0,1,2,3]},memory:'persistent'};
  const plan={goal:3,scope:'visit',path:[{to:1},{to:2},{to:3}]};
  const hold=p=>keepsCourse(w,{...plan,...p},'unsettled',{checkSuffix:true});
  assert(!keepsCourse(w,plan,'unsettled',{}));
  assert(hold());
  assert(!hold({path:[{to:1},{to:3}]}));
  assert(!hold({path:[{to:1},{to:0},{to:2},{to:3}]}));
  assert(!hold({goal:2}));
  w.memory='released';
  assert(!hold());
  assert(hold({scope:'arrival'}));
  w.active=false;
  assert(!hold({scope:'arrival'}));
});
