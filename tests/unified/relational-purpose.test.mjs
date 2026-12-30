import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {evidence} from '../../src/gsa/factors/interventions.mjs';
import {continuation,letters,observeAlternative,intervention,RelationalPurpose,obligationCounts}
  from '../../src/gsa/factors/relational-purpose.mjs';

function issue(values=[0,0,0],allowed=[[1],[0],[1]]){
  const points=values.map((_,i)=>[i,0]);
  return {values,allowed,history:evidence(),read:n=>n.values,visited:new Set(),points,
    positions:points,signals:points.map((_,i)=>({variable:i,origin:i,sign:'same',linked:[]}))};
}
const projected={path:[0,2],masks:[[0,1],[],[1,2]]};
const choose=(p,prior=9)=>p.consider({},[6],{command:{d:6,p:[prior,0]},relation:'responseTo'},
  ()=>false,c=>c,false,false,4);
function inherited(listen){
  const p=new RelationalPurpose(obligationCounts(),{active:true,listen,reuse:true,revise:true});
  p.considered=true;p.issue=issue();
  return p;
}
const command=i=>({d:6,p:[i,0]});

test('A temporary loss of one satisfied condition is allowed if the projection recovers it',()=>{
  const g=issue(),r=continuation(g,projected,2);
  assert.deepEqual(r.projected,[[1,1,0],[1,0,1]]);
  assert.equal(r.conjectures,2);assert.equal(r.spent,2);
  assert.equal(continuation(g,projected,1),undefined);
  assert.equal(continuation(g,{...projected,masks:[[0,1],[],[2]]},2),undefined);
  g.history.specific.set(0,[0]);
  assert.equal(continuation(g,projected,2),undefined);
});

test('A decline and recovery of the total count have their own record',()=>{
  const g=issue([0,0,0],[[0],[0],[1]]);
  const r=continuation(g,{path:[0,1],masks:[[0,1],[0,1,2],[]]},2);
  assert.equal(r.restored,1);assert.equal(r.pending,0);
  assert.equal(continuation(g,{path:[1],masks:[[],[0,1,2],[]]},1),undefined);
});

test('Unknown and forbidden transitions cannot certify the rest of a plan',()=>{
  const g=issue([0,0,0],[[1],[0,2],[1]]);
  assert.equal(letters(g.values,g.allowed,g.history).next.size,0);
  assert.equal(continuation(g,projected,2),undefined);
  g.history.successors.set(0,new Set([1]));g.history.successors.set(1,new Set([0]));
  assert(continuation(g,projected,2));
  g.visited.add('0,0,0@0');
  assert.equal(continuation(g,projected,2),undefined);
});

test('A proposal by another organ teaches an edit without confirming our own prediction',()=>{
  const p=inherited(true),c=choose(p);
  assert.deepEqual(c.p,[0,0]);
  p.observe({},command(2),{values:[0,0,1]},false);
  assert.equal(p.stats.acted,0);assert.equal(p.stats.learned,1);
  assert.equal(p.stats.correct,0);assert.equal(p.stats.overruled,1);
  assert.deepEqual(p.issue.history.specific.get(2),[2]);
  const next=choose(p);
  assert.deepEqual(next.p,[0,0]);
  assert.equal(next.proof.cohort.remaining,1);
  p.observe({},next,undefined,true);
  assert.equal(p.stats.completed,1);
  assert.equal(p.stats.acted,1);
  assert(!p.issue);
});

test('With the share channel closed, the different intervention expires the projection',()=>{
  const p=inherited(false);choose(p);
  p.observe({},command(2),{values:[0,0,1]},false);
  assert(!p.issue);assert.equal(p.stats.learned,0);
  assert.equal(p.stats.lost,1);
  const g=issue();
  assert.equal(observeAlternative(g,command(4),{values:[1,0,0]}),undefined);
  assert.equal(observeAlternative(g,command(0),{values:[null,0,0]}),undefined);
  assert.equal(g.history.samples.length,0);
});

test('A changed successor or a smaller budget invalidates a previously affordable suffix',()=>{
  const g=issue(),p=continuation(g,projected,2);
  g.suffix=p;
  let m=obligationCounts();
  intervention(g,2,()=>false,{},m);
  assert.equal(m.renewed,1);
  g.values=[0,1,0];
  intervention(g,2,()=>false,{},m);
  assert.equal(m.lost,1);
  g.values=[0,0,0];
  intervention(g,1,()=>false,{},m);
  assert.equal(m.lost,2);
});
test('Each proposed use of common knowledge has a separate withdrawal',()=>{
  const all='factoredrelationalexchange';
  for(const [term,name] of [['shareedits','closure'],['testexamples','peers'],
    ['resumeeffects','rebuild'],['updatescope','constant']])
    assert.deepEqual(configuration(all+'without'+term),configuration('factoredrelational'+name));
  assert.deepEqual(configuration(all+'withoutreadobligationuseobligationtestexamplesupdatescoperesumeeffectsshareedits'),
    configuration('factoredcreditagreement'));
});

test('An approved continuation saves a reconstruction, and verification can be removed alone',()=>{
  const g=issue(),p=continuation(g,projected,2);
  g.suffix=p;
  for(const [options,checks,built,saved]of [
    [{},1,0,1],[{reuse:false},1,1,0],[{bypass:true},0,1,0]
  ]){
    const m=obligationCounts();
    const plan=intervention(g,2,()=>false,options,m);
    assert(plan);
    assert.equal(m.reviews,checks);
    assert.equal(m.constructed,built);
    assert.equal(m.avoided,saved);
    if(saved){assert.equal(m.transitions,2);assert.equal(plan.proof.spent,2)}
    if(options.bypass){assert.equal(m.transitions,0);assert(!plan.proof)}
  }
  const full=configuration('factoredrelationalhandover');
  const normal=configuration('factoredsharedrecovery');
  assert.deepEqual(configuration('factoredrelationalhandoverwithoutreadobligationuseobligationtestexamplesupdatescoperesumeeffectsshareedits'),normal);
  assert.deepEqual(configuration('factoredrelationalunverifiedwithoutbypasscheck'),configuration('factoredrelationalexchange'));
  assert(full.shareEdits&&full.resumeEffects&&full.exclusive&&full.continueDistribution);
});
