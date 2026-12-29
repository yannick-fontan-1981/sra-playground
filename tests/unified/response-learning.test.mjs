import {test} from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {quality,interior,invent,applyCut,ResponseLearning,assess,features,checkLesson}
  from '../../src/gsa/factors/response-learning.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
import {fit,score,train} from '../../scripts/unified/teach-response-learning.mjs';

test('open vs online experience is a crossed intervention, without changing the earlier pilot',()=>{
  const base=configuration('factoredpossibilities');
  assert(!base.responseLearning);
  for(const [i,suffix]of ['control','prior','growth','both'].entries()){
    const policy=configuration('factoredchoice'+suffix);
    assert(policy.responseLearning);
    assert.equal(policy.responsePrior,!!(i&1));assert.equal(policy.responseDynamic,!!(i&2));
    for(const [k,v]of Object.entries(base)){
      if(k.startsWith('response')||typeof v!=='boolean')continue;
      assert.equal(policy[k],v,k);
    }
  }
});
test('no label is manufactured from an interrupted observation or a blinking border',()=>{
  const rows=Array.from({length:12},()=>Array(12).fill(1)),seen=new Set([interior(rows)]);
  rows[0][0]=7;
  assert.equal(quality(seen,rows,false,false),0);
  rows[5][4]=3;
  assert.equal(quality(seen,rows,false,false),1);
  assert.equal(quality(seen,undefined,false,false),undefined);
  assert.equal(quality(seen,undefined,true,false),2);
  assert.equal(quality(seen,undefined,false,true),-1);
});
test('the threshold must be invented from visible values, and move when those measurements move',()=>{
  const fit=scale=>invent([1,2,3,7,8,12].map(x=>({values:[null,x*scale],positive:x>4})));
  const a=fit(1),b=fit(3);
  assert.equal(a.best.threshold,5);assert.equal(b.best.threshold,15);
  assert(applyCut(a.best,[null,6])>.5);assert(applyCut(b.best,[null,6])<.5);
  assert.equal(applyCut(b.best,[null,null]),.5);
  assert.equal(invent([{values:[1],positive:true}]).best,undefined);
});
test('online learning has no future label and refuses to displace a forecasted route',()=>{
  const s=scan(Array.from({length:12},(_,y)=>Array.from({length:14},(_,x)=>x===3&&y===4?5:0)));
  const f=new ResponseLearning(undefined,true),plan={command:{d:6,p:[3,4]},relation:'responseTo',route:[1],utility:0};
  const prediction=f.decide(s,plan,[plan],4,()=>false,c=>c);
  assert.equal(prediction.proof.switched,false);assert.equal(prediction.proof.samples,0);
  assert.equal(prediction.proof.score,.5);assert.equal(f.records.length,0);
  f.observe(s,plan.command,s,false,false);
  assert.equal(f.records.length,1);
  f.restore();assert.equal(f.records.length,1);assert.equal(f.seen.size,0);
  assert.equal(assess(undefined,undefined,features(s,plan.command)).value,.5);
  assert.throws(()=>checkLesson({test:'id'}));
});
test('the offline model is reconstructed exclusively from historical completions in the allowed folds',()=>{
  const samples=read(evidence+'U350a-observations.json.gz');
  assert.equal(samples.length,60);
  const reference=read(evidence+'U350a-learning.json.gz'),bank=read(evidence+'U28-bank.json.gz');
  assert.equal(reference.inputs,digest(samples));
  const model=train(samples);
  assert.deepEqual(model,reference);
  for(const [i,f]of model.folds.entries()){
    const fold=bank.cohorts[i];
    assert.deepEqual(f.test,fold.test);
    assert(f.donors.every(x=>fold.train.includes(x)&&!f.test.includes(x)));
    assert.deepEqual(fit(samples.filter(t=>f.donors.includes(t.code))),f.models);
    assert.equal(f.hash,digest(f.models));
  }
  assert.equal(model.summary.results[0].distinct,0);
  assert.equal(model.summary.results[1].creditChoices,model.summary.results[3].creditChoices);
  assert(score([],undefined).results.every(t=>!t.decisions));
});
