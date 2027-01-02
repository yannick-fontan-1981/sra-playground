import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';
import {practice} from '../../src/gsa/knowledge/common/interpret-services.mjs';
import {school,forecast,validate} from '../../src/gsa/knowledge/common/consequence-classes.mjs';
import {bill} from '../../scripts/unified/relational/service-trials.mjs';
import {cohort,samples,applications,apparatus,failures,laws,opening,receive,verdict} from '../../scripts/unified/relational/facility-examples.mjs';
import {bundle,arms,presentations} from '../../scripts/unified/relational/facility-controls.mjs';
import {source,tests} from '../../scripts/unified/relational/facility-transfer.mjs';

const jobs=cohort(),worlds=applications();
function exercise(learner,rule,{task,bench},acquiring=true){
  const q=learner.episode(opening(jobs[task],bench),acquiring);
  const actual=apparatus(bench,rule);
  let stock=Array(bench.width).fill(true);
  const events=[q.step()];
  while(events.at(-1).proposal){
    const response=receive(jobs[task],actual,stock,events.at(-1).proposal);
    stock=response.available;
    events.push(q.step(response));
  }
  const last=events.at(-1);
  assert.throws(()=>q.step());
  assert.equal(last.cost.spent.probes,events.length-1);
  for(const event of events){
    bill(event.cost);
    assert.equal(event.cost.cuts,0);
    assert.equal(event.lesson?.work.cuts.length??0,0);
    assert(event.cost.spent.edges>event.inquiry.spent.edges);
  }
  return {events,answer:verdict(jobs[task],last)};
}
function train(rule,k='live',initial=null){
  const learner=practice(initial,arms[k]);
  const examples=presentations(k).map(t=>exercise(learner,rule,t));
  return {examples,memory:learner.memory};
}
const trace=laws.map(i=>train(i));
const calc=(memory,b)=>{
  const ledger=session();
  return ledger.call(c=>forecast(memory,b,c)).bench;
};
test('the operational classifier and the target law have separate information boundaries',()=>{
  const {manifest}=bundle();
  assert(!manifest.listing.some(([p])=>/example|controls|school|verdict|\.json|native/.test(p)));
  assert(manifest.listing.some(([p])=>p.endsWith('/descriptive-classes.mjs')));
  assert(!samples().some(x=>tests.includes(x.task)));
  for(const {bench}of samples()){
    const message=opening(jobs[0],bench);
    assert.deepEqual(Object.keys(message).sort(),['bench','limits','memory','sample','settings']);
    for(const c of failures())assert.notDeepEqual(bench,c.bench);
    for(const c of worlds)assert.notDeepEqual(bench,c.bench);
  }
  const q=readFileSync('src/gsa/knowledge/common/consequence-classes.mjs','utf8');
  assert(!q.includes('apparatus('));
  assert.throws(()=>validate({support:[{law:'constant',label:3}]}));
});
test('recover each supported relation on an unfamiliar arrangement without a label or named pair',()=>{
  assert.equal(worlds.length,96);
  const typed=new Set();
  for(const [i,{memory}]of trace.entries()){
    assert.equal(memory.support.length,1);
    const form=memory.support[0];
    typed.add(form.law);
    const peer=train(i,'direct'),changed=train(i,'reversed');
    assert.equal(peer.memory.support[0].law,'table');
    for(const {bench}of worlds){
      const actual=apparatus(bench,i);
      assert.deepEqual(calc(memory,bench),actual);
      assert.deepEqual(calc(peer.memory,bench),actual);
      assert.deepEqual(calc(changed.memory,bench),actual);
    }
  }
  assert.deepEqual(typed,new Set(['partition','predicate','constant']));
  assert.equal(laws.filter(i=>train(i,'atomic').memory).length,6);
});
test('revisions can retire a false association before a second transfer',()=>{
  for(const i of laws){
    const inherited=trace[15-i].memory;
    const revised=train(i,'revised',inherited);
    const rigid=train(i,'rigid',inherited);
    assert(revised.examples.some(q=>q.events.some(t=>t.lesson?.contradicted)));
    assert.deepEqual(rigid.memory,inherited);
    for(const {bench}of worlds){
      assert.deepEqual(calc(revised.memory,bench),apparatus(bench,i));
      assert.notDeepEqual(calc(rigid.memory,bench),apparatus(bench,i));
    }
  }
});
test('transfer contains no readings, order or episode memory and resolves the earlier mismatch',()=>{
  const runs={live:{result:trace.map(t=>({model:t.memory}))}};
  const {model}=source(runs,'live',3);
  assert.equal(source(runs,'cold',3).model,null);
  assert(!/claim|questionId|price|receipt|sample|mode|task|outcome|bench|trajectory/.test(JSON.stringify(model)));
  const successes=mode=>{
    const {model,controls}=source(runs,mode,3),p=practice(model,controls);
    return failures().flatMap(({bench})=>jobs.map((_,task)=>
      exercise(p,3,{bench,task},false).answer)).filter(t=>t==='solved').length;
  };
  assert.equal(successes('live'),48);
  assert.equal(successes('withheld'),32);
  assert.equal(successes('cold'),32);
});
test('if a right had already expired or expires anyway, the result cannot reveal its consumption',()=>{
  const m=school();
  const b={...samples()[0].bench,temporary:[0]};
  const t=session().call(c=>m.revise(b,0,[true,false],[false,false],c));
  assert.deepEqual([t.unavailable,t.confounded,t.accepted,t.records],[1,1,0,0]);
  assert.equal(m.model,null);
});
