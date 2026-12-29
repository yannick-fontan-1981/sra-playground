import assert from 'node:assert/strict';
import test from 'node:test';
import {ConcurrentReadings} from '../../src/gsa/factors/concurrent-readings.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
const command={d:2},actor={command},identity=x=>x;
const forecast=(suffix=3)=>({command,proof:{law:'approach'},goal:'corner',
  frame:'board',origin:4-suffix,expected:5-suffix,suffix,terminal:suffix===1});
const offer=(study,t,parallelSupport)=>({study,command,trialInference:t,parallelSupport});
test('intent and actual input must both match a concurrent forecast',()=>{
  let checks=0;
  const study={effect(){checks++;return true}};
  const log=new ConcurrentReadings({learn:true}),t=forecast();
  const ask=(winner,realize=identity)=>log.prepare(study,offer(study,t),winner,realize);
  assert.equal(ask({command,study}),undefined);
  log.read(ask({command:{d:3}}),{d:3},{},false);
  log.read(ask(actor,()=>({d:1})),command,{},false);
  assert.equal(checks,0);
  log.read(ask(actor),command,{},false);
  assert.equal(checks,1);
  const {opposed,changedKey,aligned,chosen}=log.counts;
  assert.deepEqual([opposed,changedKey,aligned,chosen],[1,1,1,1]);
  assert.equal(log.support(study,forecast(2)),1);
  assert.equal(log.support(study,forecast(2)),0);
});
test('a witnessed trajectory must remain continuous on the same referent and map',()=>{
  const study={effect:()=>true};
  const log=new ConcurrentReadings({learn:true});
  let support=0;
  for(const length of [3,2]){
    const t=forecast(length);
    const question=log.prepare(study,offer(study,t,support),actor,identity);
    log.read(question,command,{},false);
    support=log.support(study,forecast(length-1));
    assert.equal(support,4-length);
  }
  assert.equal(log.counts.trusted,1);
  for(const wrong of [{frame:'another'},{origin:0},{goal:'edge'},{suffix:3}]){
    const q=log.prepare(study,offer(study,forecast()),actor,identity);
    log.read(q,command,{},false);
    assert.equal(log.support(study,{...forecast(2),...wrong}),0);
  }
  log.read(log.prepare(study,offer(study,forecast()),actor,identity),command,{},false);
  log.boundary();
  assert.equal(log.support(study,forecast(2)),0);
});
test('a measured arrival and a completed objective can disagree',()=>{
  const challenged=[];
  const study={effect:n=>n.agree,challenge:(t,ok)=>challenged.push([t.suffix,ok])};
  const log=new ConcurrentReadings({learn:true});
  const trial=(k,agree,credit=false)=>{
    const q=log.prepare(study,offer(study,forecast(k)),actor,identity);
    log.read(q,command,credit?undefined:{agree},credit);
  };
  trial(1,true);trial(2,undefined);trial(3,false);trial(1,undefined,true);trial(2,undefined,true);
  assert.deepEqual(challenged,[[1,true],[3,false]]);
  const {terminal,won,missed,otherCredit,correct,contradicted,unknown}=log.counts;
  assert.deepEqual([terminal,won,missed,otherCredit,correct,contradicted,unknown],[2,1,1,1,1,1,3]);
});
test('the observational control leaves predictions and preferences untouched',()=>{
  const study={effect:()=>false,challenge(){assert.fail()}};
  const log=new ConcurrentReadings();
  const q=log.prepare(study,offer(study,forecast()),actor,identity);
  log.read(q,command,{},false);
  assert.equal(log.counts.contradicted,1);
  assert.equal(log.counts.trials,0);
  assert.equal(log.support(study,forecast(2)),0);
  assert.deepEqual(configuration('factoredsharedroutewithoutlearnroute'),configuration('factoredmeasuredroute'));
  assert.deepEqual(configuration('factoredmeasuredroutewithoutmeasureroute'),configuration('factoredreservedarrival'));
});
test('the simple arrival and the shared witness are independent of prerequisites',()=>{
  const passive=configuration('factoredobservedcontact'),active=configuration('factoredlearnedcontact');
  assert.equal(active.conditionalArrival,false);
  assert.equal(active.learnRoute,true);
  assert.equal(passive.learnRoute,false);
  assert.deepEqual(configuration('factoredlearnedcontactwithoutlearnroute'),passive);
  assert.deepEqual(configuration('factoredobservedcontactwithoutmeasureroute'),configuration('factoredcontactintent'));
});
