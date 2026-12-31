import assert from 'node:assert/strict';
import test from 'node:test';
import {SurfaceAdvisor,canTestRoute} from '../../src/gsa/factors/surface-advisor.mjs';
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
