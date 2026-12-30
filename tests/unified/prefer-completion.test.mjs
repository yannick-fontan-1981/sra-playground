import test from 'node:test';
import assert from 'node:assert/strict';
import {preferCompletion} from '../../src/gsa/factors/search.mjs';
import {resumeSearch} from '../../src/gsa/factors/condition-approach.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {examine} from '../../scripts/unified/role-retention.mjs';
import {probeRecord} from '../../scripts/unified/condition-interventions.mjs';

function search(limit,remaining=4){
  let attempts=0;
  const graph={a:['b','c'],b:['a'],c:['d'],d:['e'],e:[]};
  const plan=preferCompletion(x=>x==='e',x=>x==='b').search('a',
    x=>graph[x].map(k=>({command:k,project:()=>{attempts++;return {state:k}}})),
    {limit,remaining,identify:x=>x});
  return {plan,attempts,path:plan.paths[0]?.path.map(t=>t.command)};
}
test('An early subgoal remains a fallback when a better continuation is found in the same frontier',()=>{
  const {plan,path,attempts}=search(7);
  assert.equal(attempts,5);
  assert(plan.settled&&plan.intermediate);
  assert.deepEqual(path,['c','d','e']);
  const short=search(2);
  assert(short.plan.cut&&!short.plan.settled);
  assert.equal(short.plan.expanded,2);
  assert.deepEqual(short.path,['b']);
  assert.deepEqual(search(8,2).path,['b']);
  assert.equal(search(0).path,undefined);
});
test('A new search order requires an observed effect. Forecast compatibility can be required separately.',()=>{
  const x={options:{reconsider:'joint'}};
  assert.equal(resumeSearch(x),undefined);
  x.received=true;
  assert.equal(resumeSearch(x).investigate,true);
  x.options.requireForecast=true;
  assert.equal(resumeSearch(x),undefined);
  x.witnessed=true;
  const {retainProgress,order}=resumeSearch(x);
  assert(retainProgress);
  assert.equal(order({remote:[1],orient:1,ranked:2}),1);
  assert.equal(order({remote:[],orient:1,ranked:2}),2);
});

test('A reserved intermediate plan improves on a longer single-goal search at a shared episode limit',()=>{
  const readGroup=(tag,name)=>examine(read('docs/unified/evidence/'+tag+'-isolated.json.gz'),name);
  const reference=readGroup('U613d','exposure').renew;
  const a=readGroup('U614a','restart'),b=readGroup('U614b','staging');
  const variants=Object.values({...a,...b});
  assert.deepEqual(variants.map(x=>x.won),[26,27,28,28,28,29,29]);
  assert.equal(variants.reduce((n,t)=>n+t.moves,0),9154);
  for(const x of variants)for(const [i,r]of x.records.entries()){
    assert.equal(r.seed,reference.records[i].seed);
    assert.equal(r.opening,reference.records[i].opening);
    assert.equal(r.stats.onPlan,r.won);
    probeRecord(r);
  }
  const hashes=x=>x.records.map(t=>t.hash);
  assert.deepEqual(hashes(a.stage),hashes(a.simple));
  assert.deepEqual(hashes(b.joint),hashes(b.ordinary));
  assert(b.ordinary.records.every((x,i)=>x.won>=reference.records[i].won));
  assert.equal(b.ordinary.finished,2);
  assert.equal(b.ordinary.records.reduce((n,t)=>n+t.stats.imagined,0),0);
  assert.equal(b.joint.records.reduce((n,t)=>n+t.stats.imagined,0),1981);
  const applied=b.joint.records.flatMap(t=>t.decisions.filter(d=>d.proof.intermediate&&d.proof.remaining===1));
  assert.equal(applied.length,4);
  assert.equal(applied.filter(d=>d.credit).length,3);
  const intermediate=applied.filter(d=>d.proof.subgoal);
  assert.equal(intermediate.length,1);
  assert.equal(intermediate[0].answer.condition.exposed,1);
  assert.equal(intermediate[0].answer.condition.nominal,false);
  assert.equal(intermediate[0].answer.condition.matching,1);
});

import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';

test('The public treatments separate assistance, conditional experiments, staging and priority',()=>{
  const base=configuration('factoredrequestedroles');
  const request=configuration('factoredseekingroles');
  assert.deepEqual(request,{...base,seekCondition:true,retryCondition:true});
  const stage=configuration('factoredstagedroles');
  assert.deepEqual(stage,{...request,stageCondition:true});
  assert.deepEqual(configuration('factoredstagedroleswithoutstagecondition'),request);
  assert.deepEqual(configuration('factoredindependentroles'),{...stage,unconditionalRole:true});
  const learner=new Inferences([],stage).coupled;
  assert.equal(learner.options.seek,'change');
  assert.equal(learner.options.retry,true);
  assert.equal(learner.options.reconsider,'joint');
  assert.equal(new Inferences([],base).coupled.options.seek,undefined);
});
