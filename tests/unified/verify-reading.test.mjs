import {test} from 'node:test';
import assert from 'node:assert/strict';
import {population,records,policies,vectors} from '../../scripts/unified/relational/measurement-series.mjs';
import {width} from '../../scripts/unified/relational/measurement-plans.mjs';
import {quality} from '../../scripts/unified/relational/service-workshop.mjs';
import {bill} from '../../scripts/unified/relational/service-trials.mjs';
import {environment as limits} from '../../scripts/unified/relational/useful-missions.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {reuse} from '../../src/gsa/knowledge/common/evidence-preservation.mjs';
import {acquire,receiptModel,predictReport} from '../../src/gsa/knowledge/common/recover-measurements.mjs';

const tasks=population();
const learn=(name,o)=>session().call(c=>acquire(records(name,o),c));
const material=tasks.find(t=>t.current.sample.need[0]===2);
import {guarded,reconcile} from '../../src/gsa/knowledge/common/verify-reading.mjs';
import {emit,settings,trained} from '../../scripts/unified/relational/reading-controls.mjs';
import {families} from '../../scripts/unified/relational/measurement-school.mjs';
const models=trained().models.standard;
function episode(name,arm='reversed',task=material){
  const input={memory:task.memory,sample:task.current.sample,limits,width,
    model:models[families.indexOf(name)],settings:settings[arm]};
  const v=guarded(input);
  const a=v.start();
  assert.throws(()=>v.start());
  assert.throws(()=>v.conclude(1));
  bill(a.cost);
  if(!a.proposal)return {a};
  const bit=emit(arm,name,task,a.proposal);
  assert.throws(()=>v.check(-1));
  const b=v.check(bit);
  bill(b.cost);
  assert.throws(()=>v.check(bit));
  if(!b.proposal)return {a,b};
  const reply=emit(arm,name,task,b.proposal,true);
  const c=v.conclude(reply);
  assert.throws(()=>v.conclude(reply));
  bill(c.cost);
  assert.equal(c.cost.spent.probes,2*width);
  assert.equal(c.cost.spent.investigations,2);
  assert.equal(c.cost.cuts,0);
  const d=reuse({sample:task.next.sample,limits,memory:c.terms});
  bill(d.cost);
  assert.equal(d.cost.spent.probes,0);
  return {a,b,c,d};
}
test('five elementary probes and one joint result do not identify a single interpretation',()=>{
  for(const k of families){
    const {a,b,c}=episode(k);
    assert.equal(!!a.proposal,!['closed','parity'].includes(k));
    if(!a.proposal)continue;
    assert.equal(b.trace.admitted.length,4);
    assert.equal(new Set(b.trace.admitted.map(t=>t.answer)).size,2);
    assert.equal(b.trace.chosen.known,true);
    assert.equal(c.terms.maintain.length<material.memory.maintain.length,true);
    assert(b.proposal.every(q=>a.proposal.includes(q)));
  }
});
test('different controls arise from the learned aggregation under the same initial layout and reading',()=>{
  const first=episode('first'),any=episode('any');
  assert.deepEqual(first.a.choice.pattern,any.a.choice.pattern);
  assert.deepEqual(first.b.trace.chosen.layout,[0,0,0,0,null]);
  assert.deepEqual(any.b.trace.chosen.layout,[0,0,0,0,0]);
  // Even allowing every length-five combination of the two available
  // outcomes, a fixed second layout cannot guarantee both answers.
  function separates(f,pattern,layout,firstBit){
    const sets=[new Set(),new Set()];
    for(const x of [0,1])for(const d of [false,true])for(const flip of [0,1]){
      const observe=row=>{
        const v=row.map(a=>a??x);
        return Number(f(d?v.reverse():v))^flip;
      };
      if(observe(pattern)===firstBit)sets[observe(layout)].add(x);
    }
    return sets.every(s=>s.size===1);
  }
  for(const z of [0,1]){
    const all=vectors(width).map(t=>t.map(b=>b?null:0));
    const works=k=>all.filter(row=>separates(policies[k],first.a.choice.pattern,row,z));
    assert(works('any').length&&works('first').length);
    assert.equal(works('any').filter(row=>works('first').includes(row)).length,0);
  }
});
test('each control separates both hypotheses under every fixed interpretation',()=>{
  for(const [i,k]of families.entries()){
    const {a}=episode(k);
    if(!a.proposal)continue;
    for(const x of [0,1])for(const d of [0,1])for(const flip of [0,1]){
      const observe=pattern=>{
        const a=pattern.map(v=>v??x);
        return Number(policies[k](d?a.reverse():a))^flip;
      };
      const z=observe(a.choice.pattern);
      const budget=session();
      const check=budget.call(c=>reconcile(models[i],a.choice,z,c));
      assert.deepEqual(check.chosen.groups[observe(check.chosen.layout)],[x]);
      bill(budget.cost());
      assert.equal(budget.cost().cuts,0);
    }
    for(const arm of ['stable','reversed','drift','both']){
      const {d}=episode(k,arm);
      assert.equal(quality(d,material.next.privileged),'solved');
    }
  }
});
test('a reversal between readings is unsafe; adding that alternative bars the conclusion',()=>{
  const {b,d}=episode('any','varying');
  assert.equal(quality(d,material.next.privileged),'error');
  const volatile=episode('any','unknown');
  assert.equal(volatile.b.reason,'no-conclusive-control');
  assert(volatile.b.trace.candidates.every(q=>!q.known));
  assert.deepEqual(volatile.b.terms,material.memory);
  assert.equal(volatile.b.cost.spent.probes,width);
  const cut=episode('any','disconnected');
  assert.deepEqual(cut.b.trace,b.trace);
  for(const key of ['walks','search','tests','edges'])assert.equal(b.cost.spent[key],cut.b.cost.spent[key]);
  assert.equal(episode('any','repeat').c.state,'unknown');
  assert.equal(episode('any','forget').d.state,'unknown');
});
