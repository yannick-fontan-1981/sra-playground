import assert from 'node:assert/strict';
import test from 'node:test';
import {EffectQuestions,discriminate,explain,questionLimits} from '../../src/gsa/factors/effect-questions.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const sample=Array.from({length:8},(_,i)=>({ref:'r'+i,fields:{actions:[4+i,i%2?1:2],events:['u']},facts:{shifted:i%2===1}}));
const intent=d=>({command:{d},relation:'response',utility:1,forecast:{focus:'shifted',b:{}}});
const query=(a,extra={})=>({fields:{a:[a],...extra},cost:0});
const rule=(name,value)=>({labels:[false,true],tests:[{left:{field:name,op:'last'},value,test:'equal'}]});
const trial=(options={})=>{
  const x=new EffectQuestions(undefined,{generate:true,expand:true,act:true,explore:true,...options});
  x.memory.set('translation',sample.slice());
  return x;
};
const ask=(x,main=intent(2),other=intent(1),left=10,locked=false)=>
  x.consider({},main,[main,other],left,()=>false,c=>c,[],locked);

test('A demand for a public shift can be outside a fixed list, absent or investigated',()=>{
  for(const [options,status] of [[{generate:false},'absent'],[{expand:false},'absent'],[{act:false},'passive'],[{},'changed']]){
    const x=trial(options),{choice,proof}=ask(x);
    assert.equal(proof.status,status);assert.equal(proof.legacy,false);assert.equal(x.stats.mixed,1);
    assert.equal(choice.command.d,status==='changed'?1:2);
    assert.equal(x.stats.absent,Number(status==='absent'));
    assert.equal(x.stats.requested,Number(status!=='absent'));
    const response=x.observe(choice.command,{shifted:true},false,'z');
    assert.equal(response.actual,true);assert.equal(x.stats.observed,1);
  }
});
test('A public question without disagreement is logged but not forced',()=>{
  const m=trial();m.memory.clear();
  assert.equal(ask(m).proof.status,'no-contrast');
  assert.equal(m.stats.unasked,1);assert.equal(m.stats.requested,0);
  assert.throws(()=>ask(m));m.boundary();
  assert.equal(ask(m).choice.command.d,2);
});
test('A conflict between identical descriptions is a representation limit, not a negative answer',()=>{
  assert.equal(explain([...sample,{...sample[0],ref:'x',facts:{shifted:true}}],'shifted').status,'alias');
  assert.equal(explain(sample.slice(0,2),'shifted').status,'sparse');
  assert.equal(explain(sample.map(x=>({...x,ref:'one'})),'shifted').status,'uniform');
  assert.equal(explain(sample,'shifted').status,'fit');
});
test('A second condition is assembled on demand and can be withdrawn',()=>{
  const data=Array.from({length:8},(_,i)=>({ref:'r'+i,fields:{a:[(i&1)+7],b:[((i>>1)&1)+10],unrelated:[i+14]},
    facts:{shifted:!!((i^(i>>1))&1)}}));
  const a=explain(data,'shifted');
  assert.equal(a.status,'fit');assert(a.composed);
  assert.equal(explain(data,'shifted',{single:true}).status,'unexplained');
});
test('A disputed effect is not a useful investigation when one cheap choice works for all rivals',()=>{
  const hypotheses=[rule('a',1),rule('b',1)];
  const common=discriminate(hypotheses,[query(1,{b:[0]}),query(1,{b:[1]})],5);
  assert.equal(common.reason,'dominates');assert.equal(common.selected,1);
  const keep=discriminate(hypotheses,[query(1,{b:[1]}),query(1,{b:[0]})],5);
  assert.equal(keep.selected,0);assert.equal(keep.reason,'common');
  const tests=[query(0,{b:[0]}),query(1,{b:[0]}),query(0,{b:[1]})];
  const proposal=discriminate(hypotheses,tests,5);
  assert.equal(proposal.reason,'contrast');assert.equal(proposal.selected,1);
  assert.equal(proposal.gain,1);
  assert.deepEqual(discriminate([hypotheses[0],...hypotheses],tests,5),proposal);
  assert.equal(discriminate(hypotheses,tests,1).reason,'cost');
  assert.equal(discriminate(hypotheses,[query(1)],5).reason,'unreadable');
  assert.throws(()=>discriminate(hypotheses,Array(questionLimits.actions+1).fill(tests[0]),4));
});
test('Roles issued by a protected plan are still measured. A reset or another actuator cancels attribution',()=>{
  let x=trial(),a=ask(x,intent(2),intent(1),10,true);
  assert.equal(a.proof.locked,true);assert.equal(a.choice.command.d,2);
  assert.equal(x.observe(a.choice.command,{shifted:false},false,'z').matched,true);
  assert.equal(x.stats.measured,1);assert.equal(x.stats.switched,0);
  x=trial();a=ask(x);assert.equal(a.proof.chosen,'1');
  assert.deepEqual(x.observe({d:4},{shifted:true},false,'a'),{issued:false});
  assert.equal(x.stats.changedRead,0);
  x=trial();ask(x);x.boundary();assert.equal(x.observe({d:1},{shifted:true},false,'a'),undefined);
});
test('No credit substitutes for an invisible reading or an unaffordable experiment',()=>{
  const x=trial();const q=ask(x,intent(2),intent(1),1);
  assert.equal(q.proof.status,'veto');
  assert(x.observe(q.choice.command,null,true,'done').credit);
  assert.equal(x.stats.measured,0);assert.equal(x.memory.get('translation').length,sample.length);
  const y=trial();const t=ask(y);
  assert(y.observe(t.choice.command,null,true,'x').credit);assert.equal(y.stats.changedCredit,1);
  assert.equal(y.stats.changedHit,0);
});
test('All new editions are opt-in and can be withdrawn separately',()=>{
  const keys='monitorEffect seekEffect expandEffect actEffect exploreEffect singleEffect'.split(' ');
  for(const [i,name]of ['receivedroles','questionregistry','usualfocus','requestedfocus','measuredfocus','testedfocus','simplefocus'].entries()){
    const options=configuration('factored'+name);
    assert.deepEqual(keys.map(k=>!!options[k]),keys.map((k,j)=>j<i));
  }
});
