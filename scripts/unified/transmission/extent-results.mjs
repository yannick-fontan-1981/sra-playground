// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,contrast,focus} from './extent.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='2b6b942c74b1b26e465f7ccea822ef753fd29a5a';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U870b-'+k+'.json.gz');
const previous='docs/unified/evidence/U868b-general.json.gz';

import {auditResources,general as checkEarlier} from './resource-results.mjs';
// Independent accumulation from the ordered list of marked sites.
// Check the claim *before* each command and its receipt. A credit
// validates the task, not the last individual marks.
export function auditExtent(a){
  assert.equal(a.hash,'5ae3e1737d8b9653d65707894ff79ce93a1ba1e3588c7d590c4bc41adfaa01bc');
  assert.deepEqual(a.cost,[3,3,4,4,5,6]);
  assert.equal(a.proof.state,'WIN');
  assert.deepEqual(a.proof.reached,[3,6,10,14,19,25]);
  let active=new Set(),goal,previous=[],tests=0,marks=0,measured=0;
  for(const [i,{proof,review}]of a.events.entries()){
    const {requirements,readings}=proof.requests.find(t=>t.rel==='registration').information;
    if(!active.size)goal=requirements;
    assert.deepEqual(requirements,goal);
    let n=1;
    const sum=a=>a.reduce((s,v)=>s+v,0);
    while(n<goal.length&&sum(goal.slice(0,n))!==sum(goal.slice(n)))n++;
    assert(n<goal.length);
    const count=()=>goal.map((_,j)=>[...active].filter(k=>
      j<n?k%n===j:n+Math.floor(k/n)===j).length);
    assert.deepEqual(readings,count());
    const {planned:z,search}=proof.acquisition,record=proof.forecasts[0];
    if(!active.size){
      assert.deepEqual(search.trials.map(t=>t.worlds??null),[1,0,0,null]);
      assert(search.trials[3].lower>search.actions.length);
      assert.equal(search.stats.law,'prefix');
    }else {
      assert(!search);
      assert.deepEqual(z.extent,previous);
    }
    assert.deepEqual(z.expected,record.expected.effects);
    assert.deepEqual(z.extent,z.expected.map(t=>t.law));
    if(z.test)tests++;
    assert(z.expected[0].change.includes(z.site));
    for(const p of z.expected[0].change){
      assert(p>=0&&p<n*(goal.length-n)&&!active.has(p));active.add(p);
    }
    assert.deepEqual(z.projected,count());
    assert.deepEqual(record.expected.projected,count());
    const r=review.reads.find(t=>t.relation==='registration');
    if(review.credit){
      assert.equal(record.change,'credit');assert(r.terminal);
      assert.deepEqual(goal,count());
      active.clear();previous=[];continue;
    }
    assert.equal(r.status,'confirmed');
    assert.deepEqual(r.actual.readings,count());
    assert.deepEqual(r.actual.changed,z.expected[0].change);
    previous=z.expected.filter(e=>String(e.change)===String(r.actual.changed)).map(t=>t.law);
    assert.deepEqual(r.revision.afterTest,previous);
    marks+=r.actual.changed.length;measured++;
  }
  assert.equal(active.size,0);assert.equal(tests,7);assert.equal(measured,19);
  assert.equal(marks,44);
  const x=a.events[0];
  assert.deepEqual(x.proof.command,{d:6,p:[35,35]});
  assert.deepEqual(x.proof.acquisition.planned.expected.map(t=>t.change),[[4,7],[1,4],[4],[1,4,7]]);
  assert.deepEqual(x.review.reads.find(t=>t.relation==='registration').revision.afterTest,['prefix']);
}
function targeted({groups}){
  const r=k=>by(groups,k,'THER'),a=r('combined');
  auditExtent(a);
  auditResources(by(groups,'combined','MIND'));
  assert.deepEqual(Object.keys(contrast).map(k=>r(k).won),
    [0,0,0,0,6,2,0,0,6,6,6,0,6,6,6,6,0]);
  for(const c of focus){
    const [both,x,y,z]=['combined','projection','extent','neither'].map(k=>by(groups,k,c).won);
    assert.equal(both-x-y+z,c==='THER'?6:0);
    assert.equal(by(groups,'neither',c).hash,by(groups,'previous',c).hash);
    for(const k of ['flat','reverse','direct','prior','reversed'])
      assert.equal(by(groups,k,c).hash,by(groups,'combined',c).hash);
  }
  assert.equal(r('fixed').hash,r('ordered').hash);
  assert.deepEqual(r('ordered').events[0].proof.command,{d:6,p:[21,49]});
  assert.equal(r('ordered').events.filter(t=>t.proof.acquisition.planned.test).length,10);
  assert.equal(r('fixed').events.filter(t=>t.proof.acquisition.planned.test).length,0);
  assert.equal(r('reversed').events[0].proof.acquisition.search.trials[0].law,'suffix');
  assert.equal(r('opposite').events[0].proof.acquisition.stop,'no-agreement');
  assert.equal(r('reversed').events[0].proof.acquisition.search.stats.law,'prefix');
}
export function general(summary){
  checkEarlier(summary);
  const {groups}=summary;
  auditExtent(by(groups,'active','THER'));
  for(const arm of ['empty','unlinked','passive'])assert.equal(by(groups,arm,'THER').won,0);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
