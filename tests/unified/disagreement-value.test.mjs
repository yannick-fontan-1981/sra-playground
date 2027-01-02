import assert from 'node:assert/strict';
import {test} from 'node:test';
import {population,respond} from '../../scripts/unified/relational/contrast-school.mjs';
import {cases,renewal} from '../../scripts/unified/relational/conditional-stocks.mjs';
import {rules} from '../../scripts/unified/relational/prior-receipts.mjs';
import {environment,verify} from '../../scripts/unified/relational/useful-missions.mjs';
import {appraisal} from '../../src/gsa/knowledge/common/disagreement-value.mjs';
import {separation} from '../../src/gsa/knowledge/common/relevant-partitions.mjs';
const rows=cases(),people=population();
function run(i,label,o={}){
  const t=rows[i].find(v=>v.label===label),memory=people[i].memory;
  const s=appraisal(memory,t.sample,environment,o);
  const turns=[s.next()];
  while(turns.at(-1).proposal){
    const q=turns.at(-1).proposal;
    turns.push(s.next(respond(q,rules('maintain')[t.b],environment)));
  }
  const result=verify(t,memory,turns.map(result=>({result})),o);
  return {...result,first:turns[0],last:turns.at(-1),t};
}

test('resolve effects of equal contrast volume by the pairs that can change the decision',()=>{
  const value=[true,false,true];
  assert.deepEqual(separation(value,[true,true,false]),{potential:2,relevant:1,gain:2});
  assert.deepEqual(separation(value,[false,true,false]),{potential:2,relevant:2,gain:2});
  const a=run(8,'handoff'),b=run(8,'one-way');
  assert.equal(a.first.proposal.authority.length,1);
  assert.equal(b.first.proposal.authority.length,0);
  assert.equal(a.actual,'solved');
  assert.equal(run(8,'handoff',{unfocused:true}).actual,'unresolved');
  assert.equal(run(8,'handoff',{unfocused:true,max:2}).actual,'solved');
});
test('stop when the guarded contribution cannot matter, even though permission is contested',()=>{
  for(const [label,state] of [['alternative','yes'],['impossible','no']]){
    const v=run(7,label);
    assert.equal(new Set(v.first.trace.permission).size,2);
    assert.equal(v.issued.length,0);
    assert.equal(v.first.reason,'invariant-demand');
    assert.equal(v.first.state,state);
  }
  assert.equal(run(7,'alias').issued.length,1);
  assert.equal(run(8,'alias').issued.length,0);
});
test('the learner can stop with two unresolved laws and must preserve both after a changed demand',()=>{
  const q=run(7,'handoff');
  assert.equal(q.memory.maintain.length,2);
  assert.equal(people[7].memory.maintain.length,3);
  const repeat=linked=>appraisal(q.memory,renewal(q.t,linked).sample,environment,{max:0}).next();
  assert.equal(repeat(true).state,'yes');
  assert.equal(repeat(false).state,'unknown');
  assert.deepEqual(repeat(false).memory,q.memory);
});
test('do not promote a hypothetical receipt to an observation',()=>{
  const t=rows[7].find(t=>t.label==='needed');
  const q=appraisal(people[7].memory,t.sample,environment);
  assert.throws(()=>q.next('yes'));
  const first=q.next();
  assert(first.proposal&&!first.memory);
  assert.throws(()=>q.next());
  first.proposal.authority.length=0;
  assert.equal(q.next('yes').memory.maintain.length,2);
  assert.throws(()=>q.next());
  const incomplete=structuredClone(t.sample);
  incomplete.hold.frames[1][0]=-1;
  assert.equal(appraisal(people[7].memory,incomplete,environment).next().state,'unknown');
});
test('a missing profile or a full enumeration cannot spend the consultation twice',()=>{
  for(const control of [{inherited:true},{enumerate:true}]){
    const t=run(7,'handoff',control);
    assert(t.last.cost.cuts>0);
    assert(t.last.cost.peak<=32);
    assert.equal(t.last.state,'unknown');
    assert.equal(t.issued.length,0);
    assert.deepEqual(t.memory,people[7].memory);
  }
});
