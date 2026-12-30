import test from 'node:test';
import assert from 'node:assert/strict';
import {CommitmentEffects,scopeOf,settlement,contractBounds} from '../../src/gsa/factors/commitment-effects.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {grade} from '../../scripts/unified/commitment-observations.mjs';

const scene=scan(Array.from({length:8},()=>Array(8).fill(3)));
const c={d:1},plan={relation:'apply'},facts=[{id:1,relation:'apply'},{id:2,relation:'position',position:true}];
const observed=matched=>[{id:1,matched},{id:2,matched:!matched}];
const read=ok=>({facts:{shifted:true,region:ok},delta:{pairs:[]}});
test('Recognize a more selective effect from past observations without treating it as a forecast',()=>{
  const learner=new CommitmentEffects();
  for(const [i,outcome] of [false,true,false,true,true].entries()){
    const q=learner.begin(plan,facts,scene,c,i);
    if(i<4)assert.equal(q.recognizer.status==='fit',false);
    else assert.deepEqual(q.recognizer.selected,['region']);
    const r=learner.end(plan,facts,observed(outcome),scene,read(outcome));
    assert.equal(r.status,outcome?'held':'refuted');
    assert.equal(r.recognized.value,i<4?undefined:outcome);
  }
  const q=learner.begin(plan,facts,scene,c,5);
  assert.deepEqual(q.recognizer.selected,['region']);
  const conflict=learner.end(plan,facts,observed(false),scene,read(true));
  assert.equal(conflict.recognized.value,true);
  const changed=learner.begin(plan,facts,scene,c,6);
  assert.equal(changed.recognizer.status,'unexplained');
  assert.throws(()=>learner.begin(plan,facts,scene,c,7));
  assert.equal(learner.end(plan,facts).status,'interrupt');
});
test('Scope ignores incidental readings, keeps distinct roles apart and never proxies a terminal claim',()=>{
  const key=scopeOf(plan,facts,c);
  assert.equal(scopeOf(plan,[facts[0]],c),key);
  assert.notEqual(scopeOf({...plan,inference:{phase:'verify'}},facts,c),key);
  assert.notEqual(scopeOf(plan,facts,{d:6,p:[0,0]}),key);
  assert(!scopeOf(plan,[{credit:true,relation:'end'}],c));
  assert(!scopeOf(plan,[{relation:'other'}],c));
  assert.equal(settlement(plan,facts,observed(true)),'held');
  assert.equal(settlement(plan,facts,observed(null)),'unmeasured');
  const both=facts.map(x=>({...x,projection:true}));
  assert.equal(settlement({relation:'unknown'},both,observed(false)),'mixed');
});
test('Oversubscribed roles and observations do not grow the episode indefinitely',()=>{
  const g=new CommitmentEffects();
  for(let i=0;i<=contractBounds.keys;i++){
    const p={...plan,inference:{phase:i}};
    g.begin(p,facts,scene,c,i);g.end(p,facts,observed(true),scene,read(true));
  }
  assert.equal(g.scopes.size,contractBounds.keys);
  for(let i=0;i<=contractBounds.records;i++){
    g.begin(plan,facts,scene,c,100+i);g.end(plan,facts,observed(true),scene,read(true));
  }
  assert.equal(g.scopes.get(scopeOf(plan,facts,c)).length,contractBounds.records);
  assert.equal(g.scopes.size,contractBounds.keys);
});
test('An intervention is compared with guessing success on the very same observations',()=>{
  const log=[true,false,true].map((truth,i)=>({checked:true,request:true,outcome:'alias',
    scope:'contract',name:'changed',focus:true,changed:true,truth,state:truth?'held':'refuted',
    before:{value:i===0?undefined:false,attempts:1},after:{attempts:1}}));
  const {methods}=grade(log);
  assert.equal(methods.predicted.answers,2);assert.equal(methods.predictedAlways.answers,2);
  assert.equal(methods.predicted.refused,1);assert.equal(methods.predicted.falseAlarm,1);
  assert.equal(methods.chosen.answers,3);assert(!methods.recognized);
});

test('Recompute the two cohorts and keep the concentration of evidence visible',async()=>{
  const {read}=await import('../../scripts/unified/harness.mjs');
  const {subset}=await import('../../scripts/unified/condition-admissions.mjs');
  const covered=[];
  for(const k of ['a','b']){
    const v=read('docs/unified/evidence/U604'+k+'-conduct.json.gz');
    assert.deepEqual(v.data.map(r=>r.code),subset(v.part));
    assert.deepEqual(grade(v.data.flatMap(x=>x.log)),v.summary);
    assert.equal(v.summary.methods.predicted.flagged,0);
    assert.equal(v.summary.methods.predictedAlways.right,v.summary.methods.predicted.right);
    const {unresolved:n}=v.summary.methods;
    assert(n.falseAlarm>n.refused);
    const users=v.data.filter(t=>t.log.some(x=>typeof x.after?.value==='boolean'));
    covered.push(users.length);
  }
  assert.deepEqual(covered,[3,1]);
});
