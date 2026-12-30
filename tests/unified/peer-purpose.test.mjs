import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {inferPeerIssue,peerCounts,editPath,verifyEdits,PeerPurpose,means,residual} from '../../src/gsa/factors/peer-purpose.mjs';import {scan} from '../../src/gsa/factors/scene.mjs';
function example(wrong=[],size=9,f=([x,y])=>(x+2*y)%3+1){
 const rows=Array.from({length:3*size+1},()=>Array(3*size+1).fill(0));
 for(let i=0;i<size*size;i++){
   const x=i%size,y=Math.floor(i/size),d=wrong.find(([j])=>i===j)?.[1]??f([x,y]);
   for(let a=0;a<2;a++)for(let b=0;b<2;b++)rows[1+x*3+a][1+y*3+b]=d;
 }
 return scan(rows);
}
const ask=(p,s)=>p.consider(s,[6],{command:{d:6,p:[0,0]},relation:'responseTo'},()=>false,c=>c,false,false,24);
const active=()=>new PeerPurpose(peerCounts(),{active:true,continueAfter:true});

test('Equal material has different purposes at different positions',()=>{
  const s=example([[2,1],[44,1]]);
  const issue=inferPeerIssue(s);
  const plan=editPath(issue,()=>false,2);
  assert.equal(issue.preserved,27);
  assert.equal(plan.steps.length,2);
  assert.deepEqual(new Set(plan.steps.map(t=>t.after)),new Set([2,3]));
  for(const {index,before,after}of plan.steps){
    assert.equal(before,1);
    for(const j of issue.support.get(index)){
      assert.notEqual(index,j);
      assert.equal(issue.values[j],after);
      assert.equal(issue.desired[j],after);
    }
  }
  assert.equal(editPath(issue,()=>false,1),undefined);
  assert.equal(inferPeerIssue(example()),undefined);
});

test('A known transition creates a necessary intermediate step on another member',()=>{
  const p=active(),a=example([[2,1],[44,1]]),b=example([[44,1]]),c=example([[44,3]]);
  const first=ask(p,a);
  assert.equal(first.proof.cohort.uncertain,2);
  assert.deepEqual(first.p,[1,7]);
  p.observe(a,first,b,false);
  const next=ask(p,b);
  assert.equal(next.proof.cohort.remaining,1);
  assert.equal(next.proof.cohort.cost,2);
  assert.equal(next.proof.cohort.expected,3);
  assert.equal(next.proof.cohort.uncertain,1);
  p.observe(b,next,c,false);
  const last=ask(p,c);
  assert.equal(last.proof.cohort.expected,2);
  assert.equal(last.proof.cohort.cost,1);
  p.observe(c,last,undefined,true);
  assert.equal(p.stats.completed,1);assert.equal(p.stats.witnessed,2);
  assert.equal(p.stats.known,1);
  assert(!p.issue&&!p.considered);
});

test('A mistaken one-step prediction is distinct from an unattained final purpose',()=>{
  const p=active(),a=example([[0,3]]),b=example([[0,2]]),c=example();
  p.observe(a,ask(p,a),b,false);
  assert.equal(p.stats.refuted,1);
  p.observe(b,ask(p,b),c,false);
  assert.equal(p.stats.completed,0);
  assert.equal(p.stats.insufficient,1);
  assert(!p.issue);
});

test('A non-local effect, an inert command or a new displacement rejects the current causal law',()=>{
  const a=example([[2,1],[44,1]]);
  for(const [n,reason] of [[a,'stable'],[example([[2,1]]),'remote'],[example(),'disproportionate']]){
    const p=active();p.observe(a,ask(p,a),n,false);
    assert.equal(p.stats[reason],1);
    assert(!p.issue);
    assert.equal(ask(p,n),undefined);
    p.interrupt();
    assert(ask(p,a));
  }
});

test('Cycles, excess cost and damage to a preserved witness invalidate a proposed continuation',()=>{
  const history={successors:new Map([[2,new Set([1])],[1,new Set([2])]])};
  assert.equal(means(history,0,2,3),undefined);
  const steps=means(history,0,2,1);
  assert(verifyEdits([2,1],[1,1],steps,1));
  assert(!verifyEdits([2,1],[1,1],steps,0));
  assert(!verifyEdits([2,1],[1,1],[{index:1,before:1,after:2},...steps],3));
  assert(!verifyEdits([2,1],[1,1],[{index:0,before:4,after:1}],2));
});

test('Equal-cost conflicting relations cannot supply a unique obligation',()=>{
  assert.equal(residual([1,2,1,2],[{operation:'group',groups:[[0,1],[2,3]]}]),undefined);
  const p=active(),s=example([[2,1],[44,1]]);
  assert.equal(p.consider(s,[6],{route:[6]},()=>false,c=>c,false,false,23),undefined);
  assert.equal(p.consider(s,[1,2,3,4],undefined,()=>false,c=>c,false,true,23),undefined);
  assert.equal(p.stats.formed,0);
});

test('Direct treatment, single intervention and passive evidence preserve a removable control',()=>{
  const left=configuration('factoredpeerresolution');
  assert(left.studyPeers&&left.applyPeers&&left.continuePeers);
  assert.deepEqual(configuration('factoredpeerresolutionwithoutcontinuepeers'),configuration('factoredpeerintervention'));
  assert.deepEqual(configuration('factoredpeerresolutionwithoutapplypeerscontinuepeers'),configuration('factoredpeerdeviation'));
  assert.deepEqual(configuration('factoredpeerresolutionwithoutstudypeersapplypeerscontinuepeers'),
    configuration('factoredcreditagreement'));
});
