import assert from 'node:assert/strict';
import {test} from 'node:test';
import {investigator} from '../../src/gsa/knowledge/common/invent-observations.mjs';
import {attempt} from '../../src/gsa/knowledge/common/service-session.mjs';
import {population,respond,checkInquiry,arms} from '../../scripts/unified/relational/contrast-school.mjs';
import {requests} from '../../scripts/unified/relational/contrast-targets.mjs';
import {quality,expected} from '../../scripts/unified/relational/service-workshop.mjs';
import {rules} from '../../scripts/unified/relational/prior-receipts.mjs';

const rows=population(),targets=requests(),terms=rules('maintain');
function collect(i,name='discover'){
  const {memory,b}=rows[i],[limits,options]=arms[name];
  const t=investigator(memory,limits,options);
  const source=terms[b];
  const seq=[];
  let r=t.next();
  for(;;){
    seq.push({result:r});
    if(!r.proposal)break;
    r=t.next(respond(r.proposal,source,limits));
  }
  checkInquiry(memory,limits,source,seq);
  return {log:seq.map(t=>t.result),end:r,probes:r.cost.spent.probes};
}

test('each observation is generated before receiving it, the second depends on the first',()=>{
  const good=collect(7),no=collect(8),linked=collect(9);
  assert.deepEqual(good.log[0],no.log[0]);
  assert.deepEqual(linked.log[0],no.log[0]);
  assert.deepEqual(linked.log[1],no.log[1]);
  assert.equal(good.probes,1);
  assert.equal(no.probes,2);
  assert.equal(linked.probes,2);
  assert.equal(linked.log[0].proposal.authority.length,0);
  assert.equal(linked.log[1].proposal.authority.length,1);
  assert.equal(linked.log[0].trail.cases.length,7);
  assert.equal(linked.log[0].cost.peak,28);
  assert.notDeepEqual(no.end.memory,linked.end.memory);
  const q=investigator(rows[8].memory,arms.discover[0]);
  assert.throws(()=>q.next('yes'));
  q.next();
  assert.throws(()=>q.next());
  q.next('yes');
  assert.throws(()=>q.next('yes'));
});

test('do not pay for a contrast when the domain prevents it',()=>{
  for(const [i,{memory}]of rows.entries()){
    if(memory.maintain.length===1)assert.equal(collect(i).end.reason,'no-contest');
    else if(memory.maintain.every(t=>t.identity==='initial'))assert.equal(collect(i).probes,0);
    else{
      assert.equal(collect(i,'unit').probes,0);
      assert.equal(collect(i,'small').probes,0);
      assert.equal(collect(i,'unbound').end.reason,'budget');
    }
    const forward=collect(i);
    for(const name of ['reverse','plain']){
      const other=collect(i,name);
      assert.deepEqual(other.end.memory,forward.end.memory);
      assert.deepEqual(other.log.map(t=>t.proposal),forward.log.map(t=>t.proposal));
    }
  }
});

test('check cross-context decisions and separate avoidable abstention from logical ambiguity',()=>{
  const distinct=new Set();
  let needed=0,all=0;
  for(const [i,cluster]of targets.entries()){
    const before=rows[i].memory,after=collect(i).end.memory;
    for(const task of cluster.filter(v=>v.newDomain)){
      all++;
      const options=before.maintain.map(t=>expected(task.sample,task.origins,before.allocate[0],t));
      if(new Set(options.map(v=>v.state)).size>1)needed++;
      assert.equal(quality(attempt(after,task.sample),task.privileged),'solved');
      distinct.add(JSON.stringify(task.sample));
    }
  }
  assert.equal(all,36);
  assert.equal(needed,21);
  assert.equal(distinct.size,12);
});
