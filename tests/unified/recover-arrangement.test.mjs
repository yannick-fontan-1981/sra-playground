import assert from 'node:assert/strict';
import test from 'node:test';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {reinstate,keepTicket} from '../../src/gsa/factors/recover-arrangement.mjs';
import {score,paired} from '../../scripts/unified/contact-trials.mjs';
import {read} from '../../scripts/unified/harness.mjs';

const evidence=id=>read('docs/unified/evidence/U621'+id+'-contacts.json.gz').arms;
const proposal={frame:[[2]],menu:[1],remaining:4};
const factory=(events=[])=>({
  consider:()=>({host:'undo',proof:{steps:2}}),commit:x=>events.push(x),receive:x=>events.push(x),
  boundary:x=>events.push(x)
});

test('Only an issued host action closes the learner and costs a command, not a fabricated transition',()=>{
  const events=[],b=new PublicLearner(factory(events));
  const q=b.consider(proposal);
  assert.equal(q.host,'undo');assert.equal(q.command,undefined);
  assert.throws(()=>b.restore('reset',{selected:true}));
  assert.throws(()=>b.restore('unknown'));
  b.restore('undo',{selected:true});
  assert.deepEqual(events,[{host:'undo'}]);
  assert.equal(b.counts.observed,0);
  assert.equal(b.counts.restored,1);
  assert.equal(b.counts.restoreSelected,1);
  assert.throws(()=>b.receive({credit:true}));
  b.consider(proposal);
  b.commit({d:1},{selected:false});
  b.receive({...proposal,credit:false});
  assert.equal(b.counts.declined,1);
  assert.equal(b.counts.observed,1);
  assert.equal(b.counts.restored,1);
  assert.throws(()=>new PublicLearner({...factory(),consider:()=>({command:{d:1},host:'undo',proof:{}})}).consider(proposal));
});
test('A chart from another intervention or a mismatched public image cannot commit its plan',()=>{
  const scene={w:1,h:1,rows:[[3]]};
  const w={ticket:{host:'undo',id:'x',scene},returns:0,restored:new Set(),aims:{}};
  assert.equal(keepTicket(w,'reset'),undefined);
  const pending=keepTicket(w,'undo');
  const active={resume:pending,options:{}};
  assert.deepEqual(reinstate(active,{...scene,rows:[[4]]}),{match:false});
  assert.equal(active.aims,undefined);
  assert.equal(active.returns,1);
  assert.equal(reinstate(active,scene),undefined);
});
test('Earlier viable plans are requested before restoration and consumed only after an exact match',()=>{
  const [old,active]=evidence('a');
  const prior=read('docs/unified/evidence/U619c-contacts.json.gz').arms[1];
  assert.deepEqual(old.rows.map(r=>r.hash),prior.rows.map(r=>r.hash));
  assert.deepEqual(active.changes,paired(old,active));
  assert.deepEqual(active.total,score(active.rows));
  assert.deepEqual([old.total.won,active.total.won,active.total.returns,active.total.settled],[3,7,5,4]);
  let done=0;
  for(const r of active.rows){
    for(const [i,t]of r.decisions.entries()){
      if(!t.host)continue;
      const expected=t.before.candidate.proof;
      assert.equal(expected.charged,1);
      assert(expected.steps<=expected.actionsLeft);
      const next=r.decisions[i+1].before.candidate;
      assert.equal(next.command.d,expected.first);
      assert.equal(next.proof.resumed.match,true);
      assert.equal(r.steps[i].action,t.host);
      done++;
    }
  }
  assert.equal(done,5);
  const gain=active.changes.find(t=>t.won>0);
  assert.equal(gain.at,4);
  assert.equal(gain.issued.action,'reset');
  const run=active.rows.find(t=>t.code===gain.code);
  assert.deepEqual(run.proof.reached,[26,38,61,80]);
  assert.equal(run.decisions[3].before.candidate.proof.steps,22);
  assert.equal(run.decisions[25].replyA.outcome.confirmed,true);
  assert(active.changes.every(c=>c.won>=0));
});
test('Removing the stored suffix preserves the outcome. Undo alone is insufficient on this sample',()=>{
  const [,a]=evidence('a'),[undo,reset,rebuild]=evidence('b');
  assert.deepEqual([undo.total.won,reset.total.won,rebuild.total.won],[3,7,7]);
  assert.deepEqual([undo.total.gestures,reset.total.gestures,rebuild.total.gestures],[649,780,738]);
  assert.deepEqual(a.rows.map(r=>r.hash),rebuild.rows.map(r=>r.hash));
});

test('An actual restoration without the retained representation loses the four additional credits',()=>{
  const [forget,unique,active]=evidence('c');
  assert.deepEqual([forget.total.won,unique.total.won,active.total.won],[3,7,7]);
  assert.deepEqual([forget.total.gestures,unique.total.gestures,active.total.gestures],[717,653,738]);
  for(const arm of [forget,unique,active])assert.deepEqual(score(arm.rows),arm.total);
  assert.deepEqual(active.rows.map(t=>t.hash),evidence('a')[1].rows.map(t=>t.hash));
  const gain=active.changes.find(t=>t.won>0);
  const old=forget.rows.find(t=>t.code===gain.code),now=active.rows.find(t=>t.code===gain.code);
  assert.equal(gain.at,5);
  assert.deepEqual(old.steps.slice(0,4),now.steps.slice(0,4));
  assert.equal(old.steps[3].action,'reset');
  assert.equal(now.steps[3].action,'reset');
  assert.equal(now.hash,unique.rows.find(t=>t.code===now.code).hash);
  assert.equal(['a','b','c'].flatMap(evidence).reduce((n,x)=>n+x.total.gestures,0),5642);
});
