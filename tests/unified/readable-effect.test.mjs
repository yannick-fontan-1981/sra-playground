import test from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {emptyMemory,validateMemory,predict,fitRelation,considerReading}
  from '../../src/gsa/knowledge/common/readable-effect.mjs';
import {apprentice} from '../../src/gsa/knowledge/common/retain-readability.mjs';
import {application} from '../../src/gsa/knowledge/common/apply-readability.mjs';
import {school,disclose,lectures} from '../../scripts/unified/relational/observation-carriers.mjs';
import {targets,schoolroom,train,trainingAudit} from '../../scripts/unified/relational/condition-training.mjs';
import {execute,analyze} from '../../scripts/unified/relational/condition-evaluation.mjs';

function course(seed,mode,change='plain',memory=emptyMemory(),breakCheck=false){
  const teacher=apprentice(memory);
  let induction;
  for(const [i,t]of school(seed,mode,change).entries()){
    if(t.hold&&!induction)induction=teacher.hypothesize();
    const p=teacher.propose(t.info);
    const value=disclose(mode,t.info.offers[p.choice],t.payload,change);
    teacher.receive(breakCheck&&i===60?(value===null?0:null):value);
  }
  return {induction,...teacher.save()};
}
test('No labels, unpaid labels, a single sign or ambiguous prefix cannot be promoted',()=>{
  const rows=Array.from({length:16},(_,i)=>({paid:true,visible:!!(i%2),attributes:[i%2,1,i%2,1]}));
  assert.equal(fitRelation([],account()),undefined);
  assert.equal(fitRelation(rows.map(t=>({...t,paid:false})),account()),undefined);
  assert.equal(fitRelation(rows.filter(t=>t.visible),account()),undefined);
  assert.equal(fitRelation(rows,account()),undefined);
  const sparse=course('alpha','point');
  assert.equal(sparse.induction.candidate,null);
  assert.deepEqual(sparse.memory,emptyMemory());
});
test('Generate both endpoints and strictness from contrast, not from the mode',()=>{
  const x=course('beta','point');
  const y=course('beta','band');
  const law=x.memory.principle;
  assert.deepEqual(law,y.memory.principle);
  assert.equal(law.checks,16);
  assert.equal(law.terms.length,2);
  for(let r=0;r<8;r++)for(let t=0;t<8;t++){
    const v=[r,6,t,2];
    assert.equal(predict(law,v,account()),disclose('stream',v,0)!==null);
  }
  const reversed=course('beta','point','opposite');
  assert.equal(reversed.memory.principle.expected,!law.expected);
  const rows=school('beta','point').flatMap(t=>t.info.offers.map(v=>({
    attributes:[v[2],v[0],v[3],v[1]],visible:disclose('point',v,0)!==null,paid:true
  }))).slice(0,64);
  const induced=fitRelation(rows,account());
  assert.notDeepEqual(induced.terms,law.terms);
  assert(rows.every(t=>predict(induced,t.attributes,account())===t.visible));
});
test('Fresh contradiction blocks admission, retraining can change one child without deleting its sibling',()=>{
  const y=course('beta','band').memory;
  const both=course('beta','point','plain',y).memory;
  const before=structuredClone(both);
  assert.equal(both.principle.checks,32);
  assert.deepEqual(course('beta','point','opposite',both,true).memory,both);
  const revised=course('beta','point','opposite',both).memory;
  assert.equal(revised.principle,null);
  assert.deepEqual(revised.scopes[0],y.scopes[0]);
  assert.deepEqual(before,both);
  const again=course('beta','point','plain',revised).memory;
  assert.deepEqual(again.principle,both.principle);
  assert.equal(again.epochs,4);
});
test('Only short validated expressions cross the boundary, withdrawal leaves forecasts observable',()=>{
  const a=course('beta','point').memory;
  const m=JSON.parse(JSON.stringify(a));
  assert.deepEqual(validateMemory(m),a);
  for(const v of [{...m,log:[]},{...m,version:0},{...m,scopes:[...m.scopes,...m.scopes]},
    {...m,principle:{...m.principle,terms:[[1,4,0]]}},
    {...m,principle:{...m.principle,terms:[[0,0,1]]}},
    {...m,principle:{...m.principle,terms:[[1,2,1]],history:[]}},
    {...m,principle:{...m.principle,correct:17}}])assert.throws(()=>validateMemory(v));
  const choices=[[0,8,8,4],[1,8,4,4]];
  const learned=considerReading(m,'stream',choices,account());
  const paid=considerReading(m,'stream',choices,account(),{withheld:true});
  assert.equal(learned.route,'parent');
  assert.deepEqual(learned.observations,[false,true]);
  assert.equal(learned.choice,1);
  assert.deepEqual(paid,{...learned,choice:0});
  assert.equal(considerReading(m,'stream',choices,account(),{localOnly:true}).route,'open');
});
test('A silence is paid without eliminating a method, and a contradiction can suspend use',()=>{
  const m=course('beta','band').memory;
  const scene=lectures('development-episode',1).find(s=>s.change==='none'&&application(s.g.input,m).ask().reading!==null);
  const a=application(scene.g.input,m,{revise:true});
  let q=a.ask();
  assert.throws(()=>a.receive(null));
  const rules=q.rules;
  for(let i=0;i<4;i++){
    const p=a.choose({mode:'stream',offers:[[0,8,5,4]]});
    assert.equal(p.expected,i?null:true);
    assert.throws(()=>a.choose({mode:'stream',offers:[]}));
    q=a.receive(null);
    assert.deepEqual(q.rules,rules);
  }
  assert.equal(q.reading,null);
  const t=a.apply(scene.g.transfer);
  assert.equal(t.cost.spent.probes,4);
  assert(t.contradiction&&t.interrupted);
  assert(t.receipts.every(t=>!t.visible));
  assert.throws(()=>a.apply(scene.g.transfer));
});
test('Disjoint workers, order, paid withdrawal, scrambled relations and restoration on open development data',async()=>{
  const s='engineering-example',history=await train(s);
  const states=trainingAudit(s,history);
  assert.deepEqual(states.XY,states.YX);
  assert(!JSON.stringify(schoolroom().manifest).includes('apply-readability'));
  const t=targets();
  assert(!JSON.stringify(t.manifest).includes('retain-readability'));
  const scenes=lectures('evaluation-only-open',1);
  const groups=await execute(t,states,scenes);
  const output=analyze(scenes,groups,states);
  assert(output.divergences>0);
  assert.equal(output.by['stream-none'].conditions.XY.visible,0);
  assert.equal(output.by['stream-plain'].conditions.XY.rejections,0);
  groups.XY.result[output.first].trail[0].visible=!groups.XY.result[output.first].trail[0].visible;
  assert.throws(()=>analyze(scenes,groups,states));
});
