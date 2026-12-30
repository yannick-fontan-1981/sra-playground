import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {CohortPurpose,differences,closeDifference,purposeCounts} from '../../src/gsa/factors/cohort-purpose.mjs';

const shape=['aaab','bbaa','ccba','babb'];
function view(lines=shape,colors={a:4,b:6,c:3},noise=0){
  const w=18+noise*2;
  const rows=Array.from({length:18},()=>Array(w).fill(0));
  for(const [j,row] of lines.entries())for(const [i,v] of [...row].entries())
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)rows[2+4*j+b][2+4*i+a]=colors[v];
  for(let i=0;i<noise;i++)rows[1][18+i*2]=9;
  return scan(rows);
}
const middle=['aaab','bbaa','acba','babb'];
const done=['aaab','bbaa','abba','babb'];
const main={relation:'responseTo',command:{d:6,p:[1,1]}};
const normal=()=>new CohortPurpose(purposeCounts(),{active:true,continueAfter:true});
const ask=(p,s,left=6,other=main)=>p.consider(s,[6],other,()=>false,c=>c,false,false,left);

test('Membership, consequences and a continuation are constructed without a terminal example',()=>{
  const p=normal(),a=view(),b=view(middle);
  const first=ask(p,a);
  assert.deepEqual(first.p,[2,10]);
  assert.deepEqual(first.proof.cohort.forecast,[[2,10],[6,10]]);
  p.observe(a,first,b,false);
  assert.equal(p.stats.validated,1);
  const last=ask(p,b);
  assert.deepEqual(last.p,[6,10]);
  assert.deepEqual(last.proof.cohort.evidence,[1]);
  p.observe(b,last,undefined,true);
  assert.equal(p.stats.completed,1);assert.equal(p.stats.continued,1);
  assert.equal(p.stats.acted,2);
  assert.equal(p.claim,undefined);
  assert.equal(p.memory.book.size,0);
});
test('The first inquiry and the right to act can be removed separately',()=>{
  const a=view(),b=view(middle);
  const p=new CohortPurpose(purposeCounts(),{active:true});
  const q=ask(p,a);p.observe(a,q,b,false);
  assert.equal(ask(p,b),undefined);
  assert.equal(ask(new CohortPurpose(),a),undefined);
  const full=configuration('factoredcohortclosure');
  assert.deepEqual(configuration('factoredcohortclosurewithoutfollowcohort'),configuration('factoredcohortprobe'));
  assert.deepEqual(configuration('factoredcohortclosurewithoutapplycohortfollowcohort'),configuration('factoredcohortreview'));
  assert.deepEqual(configuration('factoredcohortclosurewithoutstudycohortapplycohortfollowcohort'),
    configuration('factoredcreditagreement'));
  assert(full.studyCohort&&full.applyCohort&&full.followCohort);
});
test('Reappearance, loss of an unaddressed peer, and simultaneous changes stop pursuit',()=>{
  const a=view(),b=view(middle);
  for(const result of [a,view(done),view(['aaab','bbca','acba','babb'])]){
    const p=normal(),q=ask(p,a);p.observe(a,q,result,false);
    assert.equal(p.stats.validated,0);
    assert(!p.claim&&p.stats.inconsistent);
  }
  const p=normal();p.observe(a,ask(p,a),b,false);
  assert.equal(closeDifference(a,p.claim,3,()=>false).failure,'returned');
  assert.equal(closeDifference(view(done),p.claim,3,()=>false).failure,'missing');
});
test('Completion without a level transition falsifies sufficiency',()=>{
  const a=view(),b=view(middle),p=normal();
  p.observe(a,ask(p,a),b,false);p.observe(b,ask(p,b),view(done),false);
  assert.equal(p.stats.refuted,1);assert.equal(p.stats.completed,0);
  assert(!p.claim);
});
test('Equivalent roles persist under a change of palette and unrelated objects',()=>{
  const a=view(),b=view(shape,{a:7,b:3,c:4},100);
  const x=ask(normal(),a),y=ask(normal(),b);
  assert.deepEqual(x.proof,y.proof);
  assert.equal([...differences(a)].length,[...differences(b)].length);
});
test('A short allowance, a tie or an existing route can suspend an experiment',()=>{
  const a=view(),p=normal();
  assert.equal(ask(p,a,1),undefined);
  assert.equal(ask(p,a,6,{...main,route:[6]}),undefined);
  assert.equal(ask(p,view(['aaaa','cccc','bbbb','aaaa'])),undefined);
  assert.equal(p.stats.authorized,0);
  const plan=ask(p,a);assert(plan);
  p.interrupt();
  assert(!p.pending&&!p.claim);
});
test('Repeated choices are skipped without assuming an unobserved effect',()=>{
  const s=view(),[claim]=differences(s);
  const q=closeDifference(s,claim,9,c=>c.p[0]===2);
  assert.deepEqual(q.moves[0].command.p,[6,10]);
  assert.equal(q.cost,2);
  assert.equal(closeDifference(s,claim,9,()=>true).failure,'tried');
  const p=normal();ask(p,s);p.observe(s,{d:6,p:[0,0]},view(middle),false);
  assert.equal(p.stats.overruled,1);
  assert.equal(p.stats.validated,0);
});
