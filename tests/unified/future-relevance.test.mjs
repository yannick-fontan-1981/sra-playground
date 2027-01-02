import {test} from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {monitor,relevance,review,restore} from '../../src/gsa/knowledge/common/future-relevance.mjs';
import {reuse} from '../../src/gsa/knowledge/common/evidence-preservation.mjs';
import {courses,requests,bundle} from '../../scripts/unified/relational/relevance-controls.mjs';
import {cohort,opening} from '../../scripts/unified/relational/facility-examples.mjs';
import {tests} from '../../scripts/unified/relational/facility-transfer.mjs';
import {finalRequests} from '../../scripts/unified/relational/relevance-examples.mjs';
import {bill} from '../../scripts/unified/relational/service-trials.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {leased} from '../../scripts/unified/relational/sealed-room.mjs';

const tasks=cohort(),source=requests(tasks);
function study(key,control={},prior=[]){
  const reader=monitor(prior,control);
  for(const seq of courses[key]){
    for(const i of seq){
      const q=structuredClone(source[i]);
      if(control.permute)q.memory.maintain.reverse();
      const r=reader.consider(q);
      bill(r.cost);
    }
    reader.boundary();
  }
  return reader.save();
}

test('only the temporal order changes which unneeded comparison becomes relevant',()=>{
  const stable=study('steady'),change=study('alternating');
  assert.deepEqual(courses.steady.flat().sort(),courses.alternating.flat().sort());
  assert.deepEqual(stable.map(t=>[t.seen,t.needed]),[[2,0],[2,0]]);
  assert.deepEqual(change.map(t=>[t.seen,t.needed]),[[2,2],[2,2]]);
  for(const key of Object.keys(courses))
    assert.deepEqual(study(key),study(key,{permute:true}));
  const x=monitor();
  for(const q of source){x.consider(q);x.boundary()}
  assert.deepEqual(x.save(),[]);
  assert.throws(()=>x.consider({...source[0],winner:true}));
  assert.throws(()=>restore([...stable,...stable]));
  for(const patch of [{receipts:[]},{quiet:20},{needed:-1},{left:['unrecognized']},
    {names:['source']},{seen:0},{quiet:1}]){
    assert.throws(()=>restore([{...stable[0],...patch}]));
  }
});

const pair=(i,j)=>({maintain:[...tasks[i].task.memory.maintain].filter((_,k)=>k!==j)});
const decide=(model,terms,mode={})=>{
  const ledger=account();ledger.start();
  return relevance(model,mode)(terms,ledger);
};

test('an unrecognized question keeps its probe, a later contradiction can reopen it',()=>{
  const stable=study('steady'),change=study('alternating'),exact=study('steady',{full:true});
  const cleared=study('steady',{},change),reopened=study('alternating',{},stable);
  for(const i of tests)for(const j of [0,1]){
    const terms=pair(i,j);
    assert(decide(stable,terms).release);
    assert(!decide(change,terms).release);
    assert(!decide([],terms).release);
    assert(!decide(reopened,terms).release);
    assert(decide(cleared,terms).release);
    assert(!decide(cleared,terms,{cumulative:true}).release);
    const full=terms.maintain[0].interval==='continuous';
    assert.equal(decide(exact,terms,{full:true}).release,full);
    const first=study('first');
    assert.deepEqual(decide(first,terms),decide(first,terms,{scan:true}));
    assert.notEqual(decide(first,terms).release,decide(study('second'),terms).release);
  }
  assert(!decide(stable,pair(tests[0],2)).release);
});

test('a reserved but withheld measurement remains charged, a current uncertainty takes precedence',()=>{
  const memory=study('steady'),terms=pair(tests[0],0);
  function action(state,peak=4,settings={}){
    const cost=account();cost.start();cost.debit({branches:peak,probes:1,investigations:1,tests:peak});
    const item=()=>({terms,state,proposal:{},cost:{...cost.report(),cuts:0}});
    return review({step:item},relevance(memory),settings).step();
  }
  assert(action('unknown').proposal);
  assert(action('yes',4,{passive:true}).proposal);
  const t=action('no');
  assert(!t.proposal&&t.reflection.suppressed);
  assert.equal(t.cost.spent.probes,1);
  assert.equal(t.cost.spent.investigations,1);
  assert.equal(t.cost.peak,5);
  assert.throws(()=>action('yes',32));
  bill(t.cost);
});

test('the two novel tasks differ in only one link and their histories were not in training',()=>{
  for(const i of tests){
    const task=tasks[i].task;
    const questions=finalRequests(task);
    assert.deepEqual(questions[0].sample.hold.frames,questions[1].sample.hold.frames);
    for(const x of questions){
      const d=digest(x.sample);
      assert(source.every(q=>digest(q.sample)!==d));
      assert.notEqual(digest(opening(tasks[i],{}).sample),d);
      const r=reuse({memory:task.memory,sample:x.sample,limits:x.limits});
      assert.deepEqual(r.permission.map(Number),x.key==='forward'?[1,0,1]:
        x.key==='backward'?[1,0,0]:[1,1,1]);
    }
  }
});

test('the sealed pupil is given only public problems at induction',async()=>{
  const b=bundle();
  assert(!b.manifest.listing.some(([k])=>/examples|controls|afterma|workshop|before|history-of-games/.test(k)));
  const x=await leased(b,{mode:'study'},async reader=>{
    await reader.send({reset:true,prior:[],settings:{}});
    for(const sequence of courses.first){
      for(const i of sequence)await reader.send(source[i]);
      await reader.send({endOfPair:true});
    }
    return (await reader.send({conclude:true})).result.memory;
  });
  assert.deepEqual(x.result,study('first'));
  assert.equal(x.result.length,2);
});
