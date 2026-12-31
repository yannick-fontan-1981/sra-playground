import assert from 'node:assert/strict';
import test from 'node:test';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {episode,readOnly} from '../../../src/gsa/knowledge/atlas/episode.mjs';
import {auditReflection} from '../../../scripts/knowledge/atlas/reflection.mjs';

const book=compileAtlas();
const valid='reasoning.reflection.sound#valid',claim='reasoning.reflection.sound#claimed';
const record=(term,value)=>({term,value});
function quality(){
  return {
    goal:{term:'reasoning.reflection.sound',expected:[1,1]},
    cases:[[[1,2],[1,2]],[[1,2],[1]],[[1],[1,2]],[[1],[1]]].map(([v,c])=>({
      assume:[record(valid,[v]),record(claim,[c])]
    })),
    sensors:[valid,claim].map(term=>({term,access:'available'}))
  };
}

test('joint soundness and completeness are a question about a method, with genuine non-anticipation',()=>{
  const e=episode(book),task=quality(),r=e.investigate(task);
  assert.equal(e.status().observed,0);
  assert.deepEqual(r.labels,[1,0,0,1]);
  assert.deepEqual(r.cost,{branches:13,simulations:4,search:9,actions:0});
  assert.equal(r.next().sensor.term,valid);
  const actual=record(valid,[[1,2]]),reported=record(claim,[[1]]);
  assert.equal(r.next([reported]).reason,'wrong-channel');
  assert.equal(r.next([actual]).sensor.term,claim);
  assert.equal(r.next([actual,reported]).satisfied,false);
  assert.equal(r.next([actual,record(claim,[[2,1]])]).satisfied,true);
  assert.equal(r.next([record(valid,[[0]])]).reason,'unpredicted-reading');
  assert.equal(r.next([record(valid,[[2,1]]),reported]).satisfied,false);
  assert.equal(r.next([{...actual,item:null}]).reason,'wrong-channel');
  assert.equal(e.investigate(task,{horizon:1}).status,'incompatible');
  assert.equal(e.investigate(task,{limit:12}).status,'budget');
  assert.equal(e.investigate(task,{limit:1}).status,'budget');
  assert.equal(e.investigate(task,{withdraw:['reasoning.reflection.sound']}).status,'missing');
  assert.throws(()=>r.labels.push(1));
  assert.throws(()=>r.plan.tree.read=1);
  task.sensors[0].term=claim;
  assert.equal(r.next().sensor.term,valid);
});

test('a real conflict and a missing forecast are never encoded as a negative observation',()=>{
  const e=episode(book),task=quality();
  const [first]=task.cases;
  first.assume.pop();
  assert.equal(e.investigate(task).status,'missing');
  first.assume.push(record(claim,[[1]]),record(claim,[[1,2]]));
  assert.equal(e.investigate(task).status,'conflict');
  const unobserved=quality();
  unobserved.sensors[0].item=5;
  const result=e.investigate(unobserved);
  assert.equal(result.status,'missing');
  assert.equal(result.unavailable[0].term,valid);
  unobserved.sensors[0].access='blocked';
  assert.equal(e.investigate(unobserved).status,'incompatible');
  unobserved.sensors[0].access='unknown';
  assert.equal(e.investigate(unobserved).status,'missing');
  unobserved.cases=[unobserved.cases[0],unobserved.cases[3]];
  assert.deepEqual(e.investigate(unobserved).next(),{status:'found',satisfied:true});
});

test('provenance is local and time-sensitive even after exact restoration',()=>{
  const e=episode(book,{fixed:true}),task=quality();
  const [ticket]=e.revise({add:[record(valid,[[9]])]}).issued;
  assert.equal(e.investigate(task).status,'conflict');
  for (const h of task.cases) h.retract=[ticket];
  const r=e.investigate(task);
  assert.equal(r.status,'found');
  assert.equal(e.ask(valid).answers[0].value[0][0],9);
  e.revise({add:[record('team.open',[1])]});
  assert.equal(r.next().sensor.term,valid);
  const [newTicket]=e.revise({retract:[ticket],add:[record(valid,[[9]])]}).issued;
  assert.equal(r.next().status,'expired');
  assert.throws(()=>e.investigate(task));
  for (const h of task.cases) h.retract=[newTicket];
  const b=e.investigate(task);
  e.predict(valid);
  assert.equal(b.next().status,'expired');
  assert.throws(()=>e.investigate(task));
  e.judge([record(valid,[[9]])]);
  assert.equal(b.next().status,'expired');
  e.reset();
  assert.equal(b.next().status,'expired');
});

test('a question can distinguish versions of a physical model through a derived measurement',()=>{
  const e=episode(book);
  const values={
    'team.origins':[[0,0],[0,1]],'team.heading':[1,0],'team.strides':[1,1],
    'team.targets':[[1,0],[0,1]],'team.open':[1,1],'team.dependencies':[[1]],
    'model.shared':true,'model.stops':true
  };
  e.revise({add:Object.entries(values).map(([term,value])=>({term,value,kind:'assumption'}))});
  const task={
    goal:{term:'team.retention',expected:[1]},
    cases:[[[1,1]],[]].map(value=>({assume:[record('team.holders',value)]})),
    sensors:[0,1].map(item=>({term:'team.projected',item,access:'available'}))
  };
  const r=e.investigate(task);
  assert.equal(r.status,'found');
  assert.equal(r.next().sensor.item,1);
  assert.equal(r.next([{term:'team.projected',item:1,value:[0,1]}]).satisfied,true);
  assert.equal(r.next([{term:'team.projected',item:1,value:[1,1]}]).satisfied,false);
  assert.equal(r.next([{term:'team.projected',item:1,value:[2,1]}]).reason,'unpredicted-reading');
  assert.equal(r.next([{term:'team.projected',item:0,value:[1,0]}]).reason,'wrong-channel');
  assert.equal(e.investigate(task,{strategy:'local'}).status,'missing');
  assert.equal(e.investigate(task,{withdraw:['world.control.shield']}).status,'missing');
  assert.equal(e.investigate(task,{strategy:'scan'}).next().sensor.item,1);
  assert.equal(e.ask('team.holders').answers[0].status,'missing');
});

test('authority, the answer itself, hidden ids, a history and a future cannot be injected',()=>{
  const frame=episode(book);
  const denied=episode(book,{rights:{...readOnly,predict:false}});
  assert.throws(()=>denied.investigate(quality()));
  assert.throws(()=>frame.investigate({...quality(),private:'secret'}));
  for(const k of ['rights.propose','public.fixed','reasoning.reflection.sound','identity','history','future']) {
    const a=quality();
    a.cases[0].assume.push(record(k,true));
    assert.throws(()=>frame.investigate(a));
    const b=quality();
    b.sensors[0].term=k;
    assert.throws(()=>frame.investigate(b));
  }
  const d=quality();
  d.sensors[1].term=valid;
  assert.throws(()=>frame.investigate(d));
  assert.throws(()=>frame.investigate(quality(),{limit:33}));
  const e=episode(book,{fixed:true});
  const {child}=e.branch();
  assert.equal(child.ask('public.fixed').answers[0].value,true);
  assert.throws(()=>child.predict('team.open'));
});

test('all non-authority fixtures can ask a discriminating question under observed rights',async()=>{
  const {byFamily,exceptions,fixed}=await auditReflection();
  assert.deepEqual(Object.values(byFamily).map(r=>[r.forms,r.roles,r.protected,r.other]),
    [[400,885,0,0],[300,694,0,0],[196,538,4,0]]);
  assert.deepEqual(exceptions.map(x=>x.id),[...fixed.tested.map(x=>x.id),fixed.authorityOnly.id]);
  assert.deepEqual(fixed.authorityOnly.permissions,[1,1,0,0]);
  for(const group of Object.values(byFamily)) assert(group.peak<=32);
});
