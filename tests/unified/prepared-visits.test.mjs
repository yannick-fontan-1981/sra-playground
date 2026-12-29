import test from 'node:test';
import assert from 'node:assert/strict';
import {permissions,PreparedVisits} from '../../src/gsa/factors/prepared-visits.mjs';
import {pureArrival} from '../../src/gsa/factors/accord.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const marker={flat:false,copies:1,p:[2,1]},actor={p:[1,1]};
const view={m:{cells:[actor,marker]},actor};
const reading=(id,holds)=>new Map([[id,{site:1,reference:'x',value:holds?'x':'y',holds}]]);
test('a static match is insufficient and every assumption is local to the addresses in the episode',()=>{
  const task=new PreparedVisits({}),history=task.stream;
  const get=()=>permissions(history,view,task.induction,task.counts);
  history.observe(reading('a',true));history.observe(reading('a',true));
  assert.equal(get().size,0);
  history.observe(reading('a',false));
  assert.equal(get().get('2,1').open,false);
  history.observe(reading('a',true));
  const r=get().get('2,1');
  assert.equal(r.open,true);assert.equal(r.learned,undefined);
  task.induction.witness(r.facts,false);
  assert.equal(get().get('2,1').open,false);
  history.observe(reading('a',false));
  const q=get().get('2,1');
  task.induction.witness(q.facts,true);
  assert.equal(get().get('2,1').open,true);
  assert.equal(get().get('2,1').learned,true);
  history.observe(new Map());assert.equal(get().size,0);
  task.boundary();
  assert.equal(task.stream.tracks.size,0);
  assert.equal(task.induction.forecast(q.facts).value,true);
  assert.equal(new PreparedVisits({}).induction.forecast(q.facts).value,undefined);
});
test('equally grounded but incompatible comparisons abstain',()=>{
  const trial=new PreparedVisits({});
  trial.stream.observe(new Map([...reading('a',false),...reading('b',true)]));
  trial.stream.observe(new Map([...reading('a',true),...reading('b',false)]));
  assert.equal(permissions(trial.stream,view,trial.induction,trial.counts).size,0);
  assert.equal(trial.counts.conflicted,1);
});
test('withdrawal preserves all nominations requiring preparation or supply',()=>{
  const candidate={kind:'arrival',aligned:true,contacts:[],provisions:[]};
  assert(pureArrival(candidate));
  for(const extra of [{contacts:[1]},{provisions:[1]},{kind:'quantity'},{aligned:false}])
    assert(!pureArrival({...candidate,...extra}));
});
test('the controls withdraw only the prepared final trip and preserve the default path',()=>{
  const controls=['choiceprior','heldarrival','preparedvisits','rebuiltarrival','isolatedarrival'];
  const args=controls.map(k=>configuration('factored'+k));
  assert.deepEqual(args.map(x=>[x.hideArrival,x.preparedVisits,x.isolateVisits]),
    [[false,false,false],[true,false,false],[false,true,false],[true,true,false],[true,true,true]]);
});
