import assert from 'node:assert/strict';
import test from 'node:test';
import {blocks,leading,summarizeLoss} from '../../scripts/unified/nomination-recovery.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {eligibleForChoice} from '../../src/gsa/factors/relations.mjs';
import {successes} from '../../scripts/unified/admitted-games.mjs';

const plan=read('docs/unified/evidence/U606a-owners.json.gz');
const base='counted-factoredcheckeddenials';
test('The highest frequency is fixed per admission. Equal counts use first occurrence. Host commands have no author',()=>{
  const test=names=>leading(names.map(relation=>({modeling:{question:{relation}}})));
  const first=test([null,'Y','a','y','A']);
  assert.equal(first.owner,'y');assert.equal(first.first,1);assert.equal(first.frequency,2);
  assert.equal(first.eligible,4);assert.equal(first.distinct,2);
  assert.equal(test(['a','b','b']).owner,'b');
  assert.throws(()=>test(['invalid name']));
  assert.throws(()=>test([null]));
});
test('Each exposed admission is challenged once, with one nomination withheld and no forced move',()=>{
  const groups=['development','confirmation'].flatMap(p=>blocks(plan,p,base));
  assert.deepEqual(groups.flatMap(([,list])=>list).sort(),successes);
  for(const [k,list]of groups){
    const config=configuration(k.slice('counted-'.length));
    assert(!config.initialProposal);
    const model=plan.tasks.find(t=>t.code===list[0]);
    assert.equal(config.withholdProposal,model.owner);
    const c={d:1};
    const chosen=[{relation:model.owner,command:c,utility:5},{relation:'other',command:c,utility:1}];
    assert.deepEqual(eligibleForChoice(chosen,config.withholdProposal),chosen.slice(1));
    assert.equal(eligibleForChoice(chosen).length,2);
  }
  assert.equal(plan.decisions,10534);assert.equal(plan.leading,10241);
  assert.equal(plan.owners,27);assert.equal(plan.unique,44);assert.equal(plan.total,60);
  assert.throws(()=>blocks({...plan,tasks:plan.tasks.slice(1)},'development',base));
  assert.throws(()=>blocks(plan,'new',base));
  assert.throws(()=>blocks(plan,'development',base+'withoutnominationa'));
});
test('A recovered score is separate from a changed trajectory or an exposed route',()=>{
  const row={to:5,levels:6,executed:1,exposed:0,first:2,commands:13,previously:12,cpuUs:4,undo:1,reset:0};
  const m=summarizeLoss([row,{...row,to:6,exposed:1},{...row,to:6,first:null}]);
  assert.equal(m.won,17);assert.equal(m.lost,1);assert.equal(m.finished,2);
  assert.equal(m.divergent,2);assert.equal(m.fullReplacement,1);assert.equal(m.exposed,1);
  assert.equal(m.commands,39);
});

test('The development challenge pairs every changed prefix, every action and only approved admissions',()=>{
  const v=read('docs/unified/evidence/U606b-nominations.json.gz');
  assert.equal(v.part,'development');
  const cohort=plan.tasks.filter(x=>x.part===v.part);
  assert.deepEqual(v.records.map(t=>t.code).sort(),cohort.map(t=>t.code).sort());
  assert.deepEqual(v.summary,summarizeLoss(v.records));
  assert.equal(v.summary.won,53);assert.equal(v.summary.finished,6);
  assert.equal(v.summary.levels,270);assert.equal(v.summary.exposed,0);
  assert.equal(v.checks.length,19);
  for(const {proof}of v.checks)assert.match(proof,/^[a-f0-9]{64}$/);
  for(const x of v.records){
    assert(x.first>0&&x.executed>0);
    assert.equal(x.owner,cohort.find(t=>t.code===x.code).owner);
    assert.equal(x.change.old,x.owner);
    assert.notDeepEqual(x.change.prior,x.change.actual);
    assert(!x.recipients.includes(x.owner));
    assert.equal(x.exposed,0);
  }
});
