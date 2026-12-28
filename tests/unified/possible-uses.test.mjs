import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Opportunities,identity,possibleUses} from '../../src/gsa/factors/possible-uses.mjs';
import {supportedPolicy} from '../../scripts/unified/graduate-register.mjs';

const observe=(l,a,b,ref)=>{
  l.interrupt();l.observe('a'+ref,{x:a},false,ref+'0');
  l.observe('u',{y:b},false,ref+'1');
};
const proofFor=(x,y)=>{
  const l=new Opportunities(['x','y']);
  observe(l,x,y,'in');observe(l,!x,!y,'out');
  l.observe('old',{x:!x},false,'now');
  return l;
};
const plans=[
  {id:'u',utility:1},{id:'t',utility:.9}
];
const decide=(l,x,menu=plans,n=2,tried=t=>t.id==='u')=>
  l.compare(menu,n,t=>t.id,tried,()=>({x:x?.value??(x?.bool===false ? .05 : .95)}));

test('an independent policy with an exact decision ablation',()=>{
  const old=configuration('factoredrivalgoals');
  assert.deepEqual(configuration('factoredpossibleuses'),{...old,possibleUses:true});
  assert.deepEqual(configuration('factoredpossibleuseswithoutfutureuses'),old);
  assert.deepEqual(configuration('factoreddeferreduses'),{...old,deferredUses:true});
  assert(supportedPolicy('counted-factoredpossibleuses'));
});
test('all four signs can be investigated before any credit and none is declared desirable',()=>{
  const compiled=possibleUses();
  assert.equal(compiled.length,4);
  for(const x of [true,false])for(const y of [true,false]){
    const l=proofFor(x,y);
    const a=decide(l,{bool:x});
    assert.equal(a.proof.context,x);assert.equal(a.proof.response,y);
    assert.equal(a.proof.otherwise,!y);assert.equal(a.proof.status,'conjecture');
    assert.deepEqual(a.proof.support,[['in0','in1'],['out0','out1']]);
    assert.equal(a.choice.id,'t');assert.equal(a.proof.stage,'prepare');
    assert(l.observe('t',{x},false,'seen',a.proof).realized);
    const follow=decide(l,null,[plans[1],plans[0]],1);
    assert.equal(follow.choice.id,'u');assert(follow.proof.reordered);
    const result=l.observe('u',{y},false,'effect',follow.proof);
    assert.deepEqual(result.due,{source:'seen',same:true,predicted:true,credit:false});
    assert.equal(l.counts.predicted,1);assert.equal(l.counts.credit,0);
  }
});
test('a counterexample revokes a deterministic law, an absent reading is not an opposite',()=>{
  const l=proofFor(true,true);
  const p=decide(l).proof;
  l.observe('t',{x:true},false,'a',p);
  assert.equal(decide(l),undefined); // the ordinary decision already matches
  assert.equal(l.observe('u',{y:false},false,'b').due.predicted,false);
  assert.equal(l.counts.contradicted,1);
  l.observe('old',{x:false},false,'again');
  assert(!decide(l));
  for(const [x,y] of [[null,false],[undefined,false],[false,undefined],[false,0]]){
    const q=new Opportunities(['x','y']);
    observe(q,true,true,'a');observe(q,x,y,'b');
    q.observe('old',{x:false},false,'c');assert(!decide(q));
  }
});
test('missing, costly and no longer licensed operations are never manufactured',()=>{
  const l=proofFor(true,true);
  assert(!decide(l,null,plans,1));
  assert(!decide(l,null,plans,2,()=>false));
  assert(!decide(l,null,plans,2,()=>true));
  assert(!decide(l,null,[{...plans[0],route:['x']},plans[1]]));
  for(const value of [-1,0,.4,.5,1.01,Infinity,NaN])assert(!decide(l,{value}));
  assert(!decide(l,null,[plans[0],{...plans[1],utility:0}]));
  l.observe('t',{x:true},false,'a',decide(l).proof);
  assert(!decide(l,null,[plans[1]]));
  assert(!decide(l,null,[plans[1],{id:'u',utility:0}]));
  const r=l.observe('v',{y:true},false,'b');
  assert(!r.due.same);assert.equal(l.counts.unavailable,1);assert(!l.pending);
  const point=operands=>({command:{p:[1,1]},forecast:{b:{operands}}});
  assert.notEqual(identity(point('a'),()=>'*'),identity(point('b'),()=>'*'));
});
test('interruptions and final screen changes do not forge evidence or leave a command in memory',()=>{
  const a=proofFor(true,true);
  a.observe('t',{x:true},false,'s',decide(a).proof);a.interrupt();
  assert(!a.pending);assert(!a.before);assert.equal(a.counts.interrupted,1);
  const b=proofFor(true,true);
  b.observe('t',{x:true},true,'s',decide(b).proof);
  assert(!b.pending);assert.equal(b.counts.early,1);assert.equal(b.counts.established,0);
  const c=proofFor(true,true);
  c.observe('t',{x:true},false,'s',decide(c).proof);
  const r=c.observe('u',{y:true},true,'end');
  assert.equal(r.due.predicted,null);assert.equal(c.counts.credit,1);
  assert.equal(c.counts.predicted,0);assert(!c.before);assert(!c.pending);
});
