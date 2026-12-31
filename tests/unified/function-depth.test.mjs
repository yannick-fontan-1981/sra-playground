import test from 'node:test';
import assert from 'node:assert/strict';
import {read,sum} from '../../scripts/unified/harness.mjs';
import {commonPlaces} from '../../scripts/unified/access-baseline.mjs';

const trial=read('docs/unified/evidence/C7f-access.json.gz');
const all=read('docs/unified/evidence/C7g-access.json.gz');
const map=x=>Object.fromEntries(x.arms.map(a=>[a.key,a]));
const index=x=>Object.fromEntries(x.arms.map(a=>[a.key,a.rows[0]]));
const groups=map(all),r=index(trial);
test('All public openings and withdrawals were replayed with complete accounting',()=>{
  assert.equal(sum(trial.arms,t=>t.steps)+sum(all.arms,t=>t.steps),8629);
  for(const a of all.arms){
    assert.deepEqual(a.rows.map(t=>t.code),commonPlaces);
    assert.equal(a.won,41);
  }
  for(const arm of [...trial.arms,...all.arms])for(const t of arm.rows){
    assert.equal(t.replay,t.decisions.length);
    assert(t.maxBranches<=32);
    if(all.arms.includes(arm))assert.equal(t.won,groups.former.rows.find(x=>x.code===t.code).won||0,
      'open scores unchanged in the general comparison');
  }
});
test('A dynamic project recovers an order with no supplied claim, the direct witness agrees',()=>{
  for(const t of [r.dynamic,r.local,r.noProbes]){
    assert.equal(t.replay,283);
    assert.equal(t.hash,r.dynamic.hash);
    assert.equal(t.interpretation,r.dynamic.interpretation);
  }
  assert.deepEqual(all.pairs.find(t=>t.a==='dynamic'&&t.b==='local').changes,[]);
  assert.deepEqual(all.pairs.find(t=>t.a==='dynamic'&&t.b==='local').interpretations,[]);
  const {changes:[first]}=all.pairs.find(t=>t.a==='former'&&t.b==='dynamic');
  assert.equal(first.step,157);
  assert.equal(first.control.prior,first.treatment.prior);
  assert.equal(first.commands,-3);
  for(const key of ['noJoin','noCapacity','withoutBoth','claims'])
    assert.equal(r[key].hash,r.former.hash);
  for(const key of ['noOrder','noExchange','noSupport','noCircuit']){
    assert.equal(r[key].won,0);
    assert.equal(r[key].replay,0);
    assert.equal(r[key].cutoff,'unmet-conditions');
    assert(r[key].last.search>0);
  }
  assert(r.joint.last.search===0&&r.frontier.last.search===0);
  assert.equal(r.only.won,2);
  assert.equal(r.formerOnly.won,2);
});
test('Multiple uses do not authorize an early release. Strict credit remains separate',()=>{
  const [first,second,last]=r.dynamic.plans.filter(t=>t.decomposition);
  assert(first.protocol.schedule[0].shortage===1);
  assert(second.protocol.schedule[0].shortage===0);
  assert.equal(last.i,157);
  assert.deepEqual(last.protocol.schedule.map(t=>t.kind),['prepare','finish','finish','finish']);
  assert.equal(last.protocol.schedule[0].requirements[0].provides.length,2);
  const status=r.dynamic.uses.flatMap(t=>t.measurements.map(x=>[t.i,x.status]));
  assert.deepEqual(status.filter(([,v])=>v==='released').map(([i])=>i),[30,31,56,165,179,192]);
  assert.equal(r.dynamic.hash,r.noTiming.hash);
  assert.equal(r.dynamic.profile.spent.search,14831);
  assert.equal(r.former.profile.spent.search,14915);
});
